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
const labels = JSON.parse(fs.readFileSync('integrations/dawn/gift-card-received.en.default.json', 'utf8'));
engine.registerFilter('t', (key, ...args) => {
  let value = key.split('.').reduce((obj, k) => obj?.[k], labels) || key;
  for (const [name, replacement] of args) value = value.replace('{{ ' + name + ' }}', replacement);
  return value;
});
engine.registerFilter('inline_asset_content', () => '<svg aria-hidden="true"></svg>');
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
  assert.equal(doc.activeElement,doc.querySelector('.gift-received__details'));
  assert.equal(dom.window.getSelection().toString(),'ABCD 1234 EFGH 5678');
  assert.equal(doc.querySelector('.gift-received__feedback').textContent,labels.gift_cards.received.copy_error);
  assert.equal(doc.querySelector('.gift-received__details button'),null);
  assert.equal(doc.querySelectorAll('[data-copy]').length,1);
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

test('background video respects reduced motion, manual pause and page visibility', () => {
  const js = source.match(/{% javascript %}([\s\S]*?){% endjavascript %}/)[1];
  let motion, hidden=false, plays=0;
  const dom=new JSDOM(`<gift-card-received><video></video><button class="gift-received__video-toggle" hidden data-play-label="Play" data-pause-label="Pause"></button><button class="gift-received__print"></button></gift-card-received><script>${js}</script>`,{runScripts:'dangerously',beforeParse(w){
    motion=new w.EventTarget();motion.matches=true;w.matchMedia=()=>motion;
    Object.defineProperty(w.document,'hidden',{get:()=>hidden});
    Object.defineProperty(w.HTMLMediaElement.prototype,'paused',{get(){return this._paused!==false;}});
    w.HTMLMediaElement.prototype.play=function(){plays++;this._paused=false;this.dispatchEvent(new w.Event('playing'));return Promise.resolve();};
    w.HTMLMediaElement.prototype.pause=function(){this._paused=true;this.dispatchEvent(new w.Event('pause'));};
  }});
  const doc=dom.window.document, video=doc.querySelector('video'), toggle=doc.querySelector('.gift-received__video-toggle');
  assert.equal(plays,0);assert.equal(toggle.getAttribute('aria-label'),'Play');
  motion.matches=false;motion.dispatchEvent(new dom.window.Event('change'));assert.equal(video.paused,false);
  toggle.click();assert.equal(video.paused,true);
  hidden=true;doc.dispatchEvent(new dom.window.Event('visibilitychange'));hidden=false;doc.dispatchEvent(new dom.window.Event('visibilitychange'));
  assert.equal(video.paused,true,'manual pause survives visibility changes');
  toggle.click();assert.equal(video.paused,false);
  motion.matches=true;motion.dispatchEvent(new dom.window.Event('change'));assert.equal(video.paused,true);
  doc.querySelector('gift-card-received').remove();dom.window.close();
});
