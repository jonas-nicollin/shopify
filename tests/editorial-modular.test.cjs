const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');

test('chapter navigation follows section reorder, insertion and removal without duplicate links', async () => {
  const snippet = fs.readFileSync('snippets/chapter-navigation.liquid','utf8');
  const dom = new JSDOM(`<main>${snippet}<section id="a" data-editorial-chapter data-navigation-title="&lt;House&gt;"></section><section id="b" data-editorial-chapter data-navigation-title="Atelier"></section></main>`,{runScripts:'dangerously',pretendToBeVisual:true});
  const doc=dom.window.document, nav=doc.querySelector('chapter-navigation'), main=doc.querySelector('main');
  const reorder = () => doc.dispatchEvent(new dom.window.Event('shopify:section:reorder'));
  const links = () => [...nav.querySelectorAll('a')].map(a=>a.hash);
  reorder(); assert.deepEqual(links(),['#a','#b']);
  assert.equal(nav.querySelector('.chapter-navigation__label').textContent,'<House>');
  main.insertBefore(doc.querySelector('#b'), doc.querySelector('#a')); reorder();
  assert.deepEqual(links(),['#b','#a']);
  doc.querySelector('#a').remove(); doc.dispatchEvent(new dom.window.Event('shopify:section:unload'));
  assert.deepEqual(links(),['#b']);
  doc.querySelector('#b').remove(); reorder(); assert.equal(nav.hidden,true);
  assert.equal(main.classList.contains('editorial-navigation-enabled'),false);
  const added=doc.createElement('section'); added.id='c'; added.dataset.editorialChapter=''; added.dataset.navigationTitle='Duo';
  main.append(added); await new Promise(resolve=>setImmediate(resolve)); assert.deepEqual(links(),['#c']);
  // Shopify can emit unload before removing the section; the DOM observer must catch the final state.
  doc.dispatchEvent(new dom.window.Event('shopify:section:unload')); added.remove();
  await new Promise(resolve=>setImmediate(resolve)); assert.deepEqual(links(),[]);
  nav.remove(); dom.window.close();
});

test('gallery exposes overflow controls, advances by one item, and disables its endpoint', () => {
  const source = fs.readFileSync('sections/editorial-gallery.liquid','utf8');
  const js = source.match(/{% javascript %}([\s\S]*?){% endjavascript %}/)[1];
  const dom = new JSDOM(`<editorial-gallery><div class="editorial-gallery__controls" hidden><span class="editorial-gallery__position"></span><button class="editorial-gallery__previous"></button><button class="editorial-gallery__next"></button></div><div class="editorial-gallery__track" style="gap:20px"><figure class="editorial-gallery__item"></figure><figure class="editorial-gallery__item"></figure><figure class="editorial-gallery__item"></figure></div></editorial-gallery><script>${js}</script>`,{runScripts:'dangerously',beforeParse(w){w.ResizeObserver=class{observe(){} disconnect(){}};w.matchMedia=()=>({matches:true});}});
  const doc=dom.window.document, gallery=doc.querySelector('editorial-gallery'), track=gallery.track;
  Object.defineProperty(track,'scrollWidth',{value:740,configurable:true}); Object.defineProperty(track,'clientWidth',{value:300,configurable:true});
  track.getBoundingClientRect=()=>({left:0,right:300,width:300});
  gallery.items.forEach((item,i)=>item.getBoundingClientRect=()=>({left:i*220-track.scrollLeft,right:i*220+200-track.scrollLeft,width:200}));
  track.scrollBy=({left})=>{track.scrollLeft=Math.max(0,Math.min(440,track.scrollLeft+left));track.dispatchEvent(new dom.window.Event('scroll'));};
  gallery.update(); assert.equal(gallery.controls.hidden,false); assert.equal(gallery.previous.disabled,true);
  gallery.next.click(); assert.equal(track.scrollLeft,220); assert.equal(gallery.position.textContent,'2 / 3');
  gallery.next.click(); assert.equal(gallery.next.disabled,true); assert.equal(gallery.position.textContent,'3 / 3');
  gallery.previous.click(); assert.equal(track.scrollLeft,220);
  Object.defineProperty(track,'scrollWidth',{value:300}); gallery.update(); assert.equal(gallery.controls.hidden,true);
  gallery.remove(); dom.window.close();
});
