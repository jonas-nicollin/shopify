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

test('navigation ends with the last story content, and automatic link names remain unique', () => {
  const source=fs.readFileSync('snippets/chapter-navigation.liquid','utf8');
  const dom=new JSDOM(`<main>${source}<section id="x" data-story-anchor="the-house" data-editorial-chapter data-navigation-title="House"></section><section id="y" data-story-anchor="the-house" data-editorial-chapter data-navigation-title="House"></section><section class="newsletter"></section></main>`,{runScripts:'dangerously',pretendToBeVisual:true});
  const nav=dom.window.document.querySelector('chapter-navigation');
  nav.rebuild();
  const chapters=[...dom.window.document.querySelectorAll('[data-editorial-chapter]')];
  chapters[0].getBoundingClientRect=()=>({top:-400,bottom:100});
  let end=800;
  chapters[1].getBoundingClientRect=()=>({top:100,bottom:end});
  nav.update(); assert.equal(nav.hidden,false);
  assert.deepEqual([...nav.querySelectorAll('a')].map(a=>a.hash),['#the-house','#the-house-2']);
  end=360; nav.update(); assert.equal(nav.hidden,true);
  end=800; nav.update(); assert.equal(nav.hidden,false);
  dom.window.close();
});

test('scrolling text can be paused and becomes static when reduced motion is requested', () => {
  const source=fs.readFileSync('sections/scrolling-text.liquid','utf8');
  const js=source.match(/{% javascript %}([\s\S]*?){% endjavascript %}/)[1];
  let motion;
  const dom=new JSDOM(`<scrolling-text><div class="scrolling-text__window"><div class="scrolling-text__group"><span>Message</span></div><div class="scrolling-text__group" aria-hidden="true"><span>Message</span></div></div><button data-play-label="Play" data-pause-label="Pause"><span></span></button></scrolling-text><script>${js}</script>`,{runScripts:'dangerously',beforeParse(w){motion=new w.EventTarget();motion.matches=false;w.matchMedia=()=>motion;w.ResizeObserver=class{observe(){} disconnect(){}};}});
  const element=dom.window.document.querySelector('scrolling-text'), button=element.querySelector('button');
  assert.equal(element.hasAttribute('data-animated'),true);
  button.click(); assert.equal(element.hasAttribute('data-paused'),true);assert.equal(button.getAttribute('aria-label'),'Play');
  button.click();assert.equal(element.hasAttribute('data-paused'),false);
  motion.matches=true;motion.dispatchEvent(new dom.window.Event('change'));
  assert.equal(element.hasAttribute('data-animated'),false);assert.equal(button.hidden,true);
  motion.matches=false;motion.dispatchEvent(new dom.window.Event('change'));
  assert.equal(element.hasAttribute('data-animated'),true);assert.equal(button.hidden,false);
  // Short messages must still fill a wide viewport with equal loop halves.
  Object.defineProperty(element.window,'clientWidth',{value:1200,configurable:true});
  element.groups[0].firstElementChild.getBoundingClientRect=()=>({width:100});
  element.fillTrack();
  assert.deepEqual(Array.from(element.groups,group=>group.children.length),[13,13]);
  assert.equal(element.groups[0].firstElementChild.hasAttribute('aria-hidden'),false);
  assert.equal(element.querySelectorAll('[aria-hidden="true"]').length,26);
  Object.defineProperty(element.window,'clientWidth',{value:200}); element.fillTrack();
  assert.deepEqual(Array.from(element.groups,group=>group.children.length),[3,3]);
  dom.window.close();
});
