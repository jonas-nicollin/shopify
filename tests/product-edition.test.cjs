const { test } = require('node:test');
const assert = require('node:assert/strict');
const { Liquid } = require('liquidjs');
const engine = new Liquid({ root: 'snippets', extname: '.liquid' });
engine.registerFilter('metafield_tag', field => field?.html || '');

test('Edition replaces template copy without duplicating it; gifts suppress shared copy', async () => {
  const context = {
    product: { description: '<p>Product details</p>', metafields: { custom: { edition: { value: {
      additional_text: { html: '<p>Unique edition text</p>' }
    } } } } },
    block: { id: 'description', settings: { additional_text: '<p>Template fallback</p>' } },
    section: { id: 'main' }
  };
  let html = await engine.renderFile('product-description', context);
  assert.match(html, /Unique edition text/);
  assert.doesNotMatch(html, /Template fallback/);
  context.product['gift_card?'] = true;
  html = await engine.renderFile('product-description', context);
  assert.match(html, /Product details/);
  assert.doesNotMatch(html, /Unique edition text|Template fallback/);
});

test('Unclassified products retain the collection-scoped template fallback', async () => {
  const context = {
    product: { description: '<p>Product details</p>', collections: [{ id: 2 }] },
    block: { id: 'description', settings: {
      additional_text: '<p>Template fallback</p>', additional_collections: [{ id: 1 }]
    } }, section: { id: 'main' }
  };
  assert.doesNotMatch(await engine.renderFile('product-description', context), /Template fallback/);
  context.product.collections = [{ id: 1 }];
  assert.match(await engine.renderFile('product-description', context), /Template fallback/);
});
