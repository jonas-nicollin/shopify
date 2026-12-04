const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Liquid } = require('liquidjs');
const { JSDOM } = require('jsdom');
const engine = new Liquid({ root: 'snippets', extname: '.liquid' });
engine.registerFilter('t', key => key === 'products.product.sold_out' ? 'Sold out' : key);
const product = (edition = {}, extra = {}) => ({
  metafields: { custom: { edition: { value: edition } } },
  selected_or_first_available_variant: { id: 11, available: false },
  collections: [{ id: 2 }], ...extra
});
const render = (p, settings = {}) => engine.renderFile('product-restock-alert', {
  product: p, block: { settings }, section: { id: 'main' }
});
const eligible = html => /data-eligible="true"/.test(html);

test('sold-out labels escape custom text and retain the localized fallback', async () => {
  assert.equal((await engine.renderFile('product-sold-out-label', { product: product() })).trim(), 'Sold out');
  assert.equal((await engine.renderFile('product-sold-out-label', { product: product({ sold_out_label: { value: '   ' } }) })).trim(), 'Sold out');
  assert.equal((await engine.renderFile('product-sold-out-label', { product: product({ sold_out_label: { value: '<Taken>' } }) })).trim(), '&lt;Taken&gt;');
});

test('unique, disabled, gift and excluded products cannot expose an alert trigger', async () => {
  for (const [p, settings] of [
    [product({ system: { handle: 'one-of-a-kind' }, restock_alerts: { value: true } }), {}],
    [product({ restock_alerts: { value: false } }), {}],
    [product({}, { 'gift_card?': true }), {}],
    [product(), { show_restock_alerts: false }],
    [product(), { restock_collections: [{ id: 2 }], restock_excluded_collections: [{ id: 2 }] }],
    [product(), { restock_collections: [{ id: 3 }] }],
    [product({}, { metafields: { custom: { sub_collection: { value: 'One of a kind' } } } }), {}]
  ]) {
    const html = await render(p, settings);
    assert.equal(eligible(html), false);
    assert.doesNotMatch(html, /<button id="BIS_trigger"/);
  }
  assert.equal(eligible(await render(product(), { restock_collections: [{ id: 2 }] })), true);
  assert.equal(eligible(await render(product({ restock_alerts: { value: true } }))), true);
});

test('variant changes update the permitted trigger and unsubscribe on removal', async () => {
  let listener, unsubscribed = false;
  const dom = new JSDOM(await render(product()), { runScripts: 'dangerously', beforeParse(w) {
    w.PUB_SUB_EVENTS = { variantChange: 'variant' };
    w.subscribe = (name, fn) => { assert.equal(name, 'variant'); listener = fn; return () => { unsubscribed = true; }; };
  }});
  const module = dom.window.document.querySelector('product-restock-alert');
  const button = module.querySelector('button');
  assert.equal(button.hidden, false);
  listener({ data: { sectionId: 'other', variant: { id: 12, available: true } } });
  assert.equal(button.hidden, false);
  listener({ data: { sectionId: 'main', variant: { id: 12, available: true } } });
  assert.equal(button.hidden, true);
  listener({ data: { sectionId: 'main', variant: { id: 13, available: false } } });
  assert.equal(button.hidden, false);
  assert.equal(button.dataset.variantId, '13');
  listener({ data: { sectionId: 'main', variant: null } });
  assert.equal(button.hidden, true);
  module.remove(); assert.equal(unsubscribed, true); dom.window.close();
});
