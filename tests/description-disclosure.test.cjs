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
  const dom = new JSDOM(html, { runScripts: 'dangerously', pretendToBeVisual: true });
  await new Promise(resolve => dom.window.requestAnimationFrame(resolve));
  const doc = dom.window.document, button = doc.querySelector('button');
  assert.equal(doc.querySelector('#Description-1').hidden, true);
  assert.equal(button.textContent, 'Voir plus');
  assert.equal(button.getAttribute('aria-controls'), 'Description-1');
  button.click();
  assert.equal(doc.querySelector('#Description-1').hidden, false);
  assert.equal(button.getAttribute('aria-expanded'), 'true');
  assert.equal(button.textContent, 'Voir moins');
  button.click();
  assert.equal(doc.querySelector('#Description-1').hidden, true);
  assert.equal(doc.querySelector('.description-disclosure__intro').textContent, 'Introduction.');
  dom.window.close();
});
