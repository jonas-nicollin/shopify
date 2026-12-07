const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { Liquid } = require('liquidjs');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync('sections/gift-card-received.liquid', 'utf8');
const schema = JSON.parse(source.match(/{% schema %}([\s\S]*?){% endschema %}/)[1]);
const settings = Object.fromEntries(schema.settings.filter(s => s.id).map(s => [s.id, s.default]));
const markup = source.replace(/{% schema %}[\s\S]*?{% endschema %}/, '').replace(/{% stylesheet %}[\s\S]*?{% endstylesheet %}/, '').replace(/{% javascript %}/, '<script>').replace(/{% endjavascript %}/, '</script>');
const engine = new Liquid();
engine.registerFilter('t', key => key);
engine.registerFilter('money_with_currency', n => `CHF ${(n / 100).toFixed(2)}`);
engine.registerFilter('format_code', code => code.match(/.{1,4}/g).join(' '));
const render = extra => engine.parseAndRender(markup, {section: {id:'gift', settings}, settings:{}, shop:{url:'https://example.com', email:'help@example.com', name:'Shop'}, gift_card:{enabled:true, balance:10000, initial_value:10000, code:'ABCD1234EFGH5678', ...extra}});

test('gift message and recipient are escaped, and depleted cards keep useful status without a copy action', async () => {
  const dom = new JSDOM(await render({message:'<img src=x onerror=bad()>\nWith love', recipient:{nickname:'<Friend>',name:'Full Name'}}));
  const doc = dom.window.document;
  assert.equal(doc.querySelector('.gift-received__message img'), null);
  assert.match(doc.querySelector('.gift-received__message').textContent, /<img/);
  assert.ok(doc.querySelector('.gift-received__message br'));
  assert.equal(doc.querySelector('.gift-received__recipient').textContent, 'For <Friend>');
  assert.ok(doc.querySelector('[data-copy]'));
  dom.window.close();
  for (const extra of [{enabled:false}, {expired:true}, {balance:0}]) {
    const page = new JSDOM(await render(extra));
    assert.equal(page.window.document.querySelector('[data-copy]'), null);
    assert.equal(page.window.document.querySelector('[data-qr]'), null);
    assert.ok(page.window.document.querySelector('.gift-received__details [role=status]'));
    page.window.close();
  }
  assert.match(await render({balance:7500}), /CHF 75.00[\s\S]*Original gift.*CHF 100.00/);
});

test('copy removes spacing and a refused clipboard selects the actual code for manual copy', async () => {
  let copied;
  const dom = new JSDOM(await render(), {runScripts:'dangerously', beforeParse(w) { w.navigator.clipboard = {writeText:async text => {copied=text;}}; }});
  const doc = dom.window.document;
  doc.querySelector('[data-copy]').click();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(copied,'ABCD1234EFGH5678');
  assert.equal(doc.querySelector('.gift-received__feedback').textContent,'gift_cards.issued.copy_code_success');
  dom.window.navigator.clipboard.writeText = async () => {throw new Error('denied');};
  doc.querySelector('[data-copy]').click();
  await new Promise(resolve => setImmediate(resolve));
  const field = doc.querySelector('input');
  assert.equal(doc.activeElement,field);
  assert.equal(field.selectionEnd,field.value.length);
  assert.equal(doc.querySelector('.gift-received__feedback').textContent,settings.copy_error);
  dom.window.close();
});

test('matching notification renders buyer and recipient cases without script or unescaped messages', async () => {
  const email = fs.readFileSync('integrations/notifications/gift-card-notification.liquid','utf8');
  for (const recipient of [undefined,{nickname:'Alex'}]) {
    const html = await engine.parseAndRender(email,{shop:{name:'Shop',url:'https://example.com',email:'help@example.com'},gift_card:{recipient,customer:{name:'Sam'},message:'<b>Love</b>',code:'ABCD1234EFGH5678',initial_value:10000,url:'https://example.com/card'}});
    const doc = new JSDOM(html).window.document;
    assert.equal(doc.querySelector('script'),null);
    assert.ok(doc.querySelector('a[href="https://example.com/card"]'));
    assert.match(doc.body.textContent,/<b>Love<\/b>/);
    assert.equal(doc.body.textContent.includes('Sam thought of you.'),Boolean(recipient));
  }
});
