const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync('sections/recently-viewed-products.liquid', 'utf8');
const script = source.match(/{% javascript %}([\s\S]*?){% endjavascript %}/)[1];
const key = 'recently-viewed-products-v1';
const record = handle => ({ handle, time: Date.now() - 1000 });
async function setup({ saved = [], current = 'current', editor = false, fail = [], limit = 4, storageBlocked = false } = {}) {
  const calls = [];
  let intersection;
  const dom = new JSDOM(`<section><recently-viewed-products hidden data-section="instance" data-root="/fr/" data-current="${current}" data-editor="${editor}" data-limit="${limit}" style="--recent-desktop:3;--recent-mobile:2"><ul data-recent-grid></ul></recently-viewed-products></section><script>${script}</script>`, {
    url: 'https://shop.test/fr/products/current?preview_theme_id=123', runScripts: 'dangerously',
    beforeParse(w) {
      w.localStorage.setItem(key, typeof saved === 'string' ? saved : JSON.stringify(saved));
      if (storageBlocked) Object.defineProperty(w, 'localStorage', { get() { throw new Error('blocked'); } });
      w.IntersectionObserver = class { constructor(cb) { intersection = cb; } observe() {} disconnect() {} };
      w.fetch = async url => {
        calls.push(url.toString());
        const handle = url.pathname.split('/').pop();
        return { ok: !fail.includes(handle), text: async () => `<template data-recent-card="${handle}"><li data-handle="${handle}"><div id="card-${handle}"><button aria-controls="card-${handle}">Next</button><img src="/image.jpg"><template><img src="/second.jpg"></template></div></li></template>` };
      };
    }
  });
  const element = dom.window.document.querySelector('recently-viewed-products');
  return { dom, element, calls, reveal: async () => { intersection?.([{ isIntersecting: true }]); await new Promise(resolve => setTimeout(resolve, 20)); } };
}
test('records a visit, excludes the current product, defers requests and keeps history order', async () => {
  const ctx = await setup({ saved: [record('beta'), record('current'), record('alpha')] });
  assert.equal(ctx.calls.length, 0);
  assert.deepEqual(JSON.parse(ctx.dom.window.localStorage.getItem(key)).map(r => r.handle), ['current', 'beta', 'alpha']);
  await ctx.reveal();
  assert.deepEqual([...ctx.element.querySelectorAll('li')].map(li => li.dataset.handle), ['beta', 'alpha']);
  assert.equal(ctx.element.hidden, false);
  assert.ok(ctx.calls.every(url => url.includes('/fr/products/') && url.includes('section_id=recently-viewed-products') && url.includes('preview_theme_id=123')));
  assert.equal(ctx.element.querySelector('button').getAttribute('aria-controls'), 'instance-card-beta');
  assert.equal(ctx.element.querySelector('img').sizes, '(min-width: 750px) 33.333333333333336vw, 50vw');
  ctx.dom.window.close();
});
test('skips missing products and fills the remaining place without skipping the next candidate', async () => {
  const ctx = await setup({ saved: ['a','b','c','d','e','f'].map(record), fail: ['a','e'] });
  await ctx.reveal();
  assert.deepEqual([...ctx.element.querySelectorAll('li')].map(li => li.dataset.handle), ['b','c','d','f']);
  ctx.dom.window.close();
});
test('rejects malformed, expired, future and duplicate history entries', async () => {
  const ctx = await setup({ saved: [record('valid'), record('valid'), record('../bad'), {handle:'old',time:1},{handle:'future',time:Date.now()+1e9},null] });
  await ctx.reveal();
  assert.equal(ctx.calls.length, 1);
  assert.equal(ctx.element.querySelector('li').dataset.handle, 'valid');
  ctx.dom.window.close();
});
test('empty or blocked storage causes no request and no empty storefront section', async () => {
  for (const options of [{saved:'broken'}, {storageBlocked:true}]) {
    const ctx = await setup(options);
    await ctx.reveal();
    assert.equal(ctx.calls.length, 0);
    assert.equal(ctx.element.hidden, true);
    ctx.dom.window.close();
  }
});
test('theme editor preview does not record a fake visit', async () => {
  const ctx = await setup({editor:true});
  assert.equal(ctx.dom.window.localStorage.getItem(key), '[]');
  assert.equal(ctx.element.hidden, false);
  ctx.dom.window.close();
});
