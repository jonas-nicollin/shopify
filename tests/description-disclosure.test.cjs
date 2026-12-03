const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Liquid } = require('liquidjs');
const { JSDOM } = require('jsdom');
const engine = new Liquid({ root: 'snippets', extname: '.liquid' });

test('full server-rendered copy remains readable without JavaScript; enhanced controls toggle it', async () => {
  const html = await engine.renderFile('description-disclosure', {
    intro: '<p>Introduction.</p>', content: '<p>Materials and origin.</p>',
    id: 'Description-1', more_label: 'Voir plus', less_label: 'Voir moins'
  });
  const fallback = new JSDOM(html);
  assert.equal(fallback.window.document.querySelector('#Description-1').hidden, false);
  assert.equal(fallback.window.document.querySelector('button').hidden, true);
  fallback.window.close();
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true, beforeParse(w) { Object.defineProperty(w.HTMLElement.prototype,'scrollHeight',{get(){return this.classList.contains('description-disclosure__inner')?160:0;}}); } });
  await new Promise(resolve => dom.window.requestAnimationFrame(resolve));
  const doc = dom.window.document, button = doc.querySelector('button');
  assert.equal(doc.querySelector('description-disclosure').dataset.expanded, 'false');
  assert.equal(doc.querySelector('#Description-1').hidden, false);
  assert.equal(button.textContent, 'Voir plus');
  assert.equal(button.getAttribute('aria-controls'), 'Description-1');
  button.click();
  assert.equal(doc.querySelector('#Description-1').hidden, false);
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  assert.equal(button.textContent, 'Voir moins');
  button.click();
  assert.equal(doc.querySelector('description-disclosure').dataset.expanded, 'false');
  assert.equal(doc.querySelector('#Description-1').hidden, false);
  assert.equal(doc.querySelector('.description-disclosure__intro').textContent, 'Introduction.');
  dom.window.close();
});

test('a short standalone description does not show a redundant disclosure control', async () => {
  const html = await engine.renderFile('description-disclosure', {intro:'<p>Short copy.</p>',id:'Short'});
  const dom = new JSDOM(html, {runScripts:'dangerously',pretendToBeVisual:true});
  await new Promise(resolve=>dom.window.requestAnimationFrame(resolve));
  assert.equal(dom.window.document.querySelector('button').hidden,true);
  dom.window.close();
});

test('template additions respect collection scope and never appear on gift cards', async () => {
  const base={section:{id:'main'},block:{id:'description',settings:{additional_text:'<p>Shared origin.</p>',additional_collections:[{id:1}]}},product:{description:'<p>Product copy.</p>',collections:[{id:1}]}};
  assert.match(await engine.renderFile('product-description',base),/Shared origin/);
  assert.doesNotMatch(await engine.renderFile('product-description',{...base,product:{...base.product,collections:[{id:2}]}}),/Shared origin/);
  assert.doesNotMatch(await engine.renderFile('product-description',{...base,product:{...base.product,'gift_card?':true}}),/Shared origin/);
});
