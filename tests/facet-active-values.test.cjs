const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { Liquid } = require('liquidjs');
const { JSDOM } = require('jsdom');
const engine = new Liquid({ root: path.join(__dirname, '../snippets'), extname: '.liquid' });
engine.registerFilter('t', x => x);
engine.registerFilter('money', x => String(x));
engine.registerFilter('inline_asset_content', () => '');
test('drawer removals keep exact URLs, readable values and accessible filter context', async () => {
  const html = await engine.renderFile('facet-active-values', { filters: [
    { label: 'Length', active_values: [{label: 'Mid-length', url_to_remove: '/collections/example?filter.color=Blue'}] },
    { label: 'Color', active_values: [{label: '<Blue>', url_to_remove: '/collections/example?filter.length=Mid'}] }
  ] });
  const doc = new JSDOM(html).window.document;
  const links = [...doc.querySelectorAll('a')];
  assert.equal(links.length, 2);
  assert.equal(links[0].getAttribute('href'), '/collections/example?filter.color=Blue');
  assert.match(links[0].querySelector('.visually-hidden').textContent, /Length/);
  links.forEach(a => a.querySelector('.visually-hidden').remove());
  assert.equal(links[0].textContent.trim(), 'Mid-length');
  assert.equal(links[1].textContent.trim(), '<Blue>');
  assert.equal(doc.querySelector('blue'), null);
});
test('price range removal includes a zero lower bound and omits an inactive range', async () => {
  const render = async min => new JSDOM(await engine.renderFile('facet-active-values', {filters:[{type:'price_range',label:'Price',min_value:{value:min},max_value:{value:null},range_max:100,url_to_remove:'/collections/example'}]})).window.document;
  assert.equal((await render(null)).querySelectorAll('a').length, 0);
  const doc = await render(0);
  assert.equal(doc.querySelectorAll('a').length, 1);
  assert.match(doc.querySelector('a').textContent, /0 – 100/);
});
