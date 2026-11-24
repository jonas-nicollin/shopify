const test=require('node:test');const assert=require('node:assert/strict');const fs=require('node:fs');const path=require('node:path');const {Liquid}=require('liquidjs');const {JSDOM}=require('jsdom');
const source=fs.readFileSync(path.join(__dirname,'../snippets/menu-promotions.liquid'),'utf8');
const engine=new Liquid({root:path.join(__dirname,'../snippets'),extname:'.liquid'});engine.registerFilter('image_url',img=>img.src);engine.registerFilter('image_tag',url=>`<img src="${url}">`);
const markup=source.split('{% stylesheet %}')[0];
const block=(menu_path,title='Feature',image={src:'/photo.jpg'})=>({type:'menu_image',settings:{menu_path,title,image,link:'/collections/example'}});
test('only the requested menu panel receives its optional images, in merchant order',async()=>{
 const html=await engine.parseAndRender(markup,{menu_path:' Shop > Necklaces ',blocks:[block(''),block('shop>necklaces','First'),block('Shop > Bracelets'),block('SHOP > NECKLACES','Second')]});const doc=new JSDOM(html).window.document;
 assert.deepEqual([...doc.querySelectorAll('.menu-promotions__title')].map(e=>e.textContent),['First','Second']);assert.equal(doc.querySelectorAll('a').length,2);
});
test('empty image or unmatched panel produces no layout container and text is escaped',async()=>{
 assert.equal((await engine.parseAndRender(markup,{menu_path:'Necklaces',blocks:[block('Necklaces','Missing',null),block('Bracelets')]})).trim(),'');
 const doc=new JSDOM(await engine.parseAndRender(markup,{menu_path:'',blocks:[block('','<script>bad</script>')]})).window.document;assert.equal(doc.querySelector('script'),null);assert.equal(doc.querySelector('.menu-promotions__title').textContent,'<script>bad</script>');
});
test('drawer width follows the deepest open level and resets when returning',()=>{
 const dom=new JSDOM('<menu-feature-drawer><details open><div class="menu-drawer"><nav class="menu-feature-panel"><div class="menu-promotions"><figure></figure><figure></figure></div><details><div class="menu-feature-panel"><ul></ul><details><div class="menu-feature-panel"><div class="menu-promotions"><figure></figure></div></div></details></div></details></nav></div></details></menu-feature-drawer>',{runScripts:'outside-only',pretendToBeVisual:true});
 dom.window.eval(source.split('{% javascript %}')[1].split('{% endjavascript %}')[0]);const el=dom.window.document.querySelector('menu-feature-drawer'),drawer=el.querySelector('.menu-drawer'),details=drawer.querySelectorAll('details');
 assert.equal(drawer.classList.contains('menu-drawer--media-wide'),true);assert.equal(el.querySelectorAll('[data-menu-panel-active]').length,1);details[0].open=true;el.updateWidth();assert.equal(drawer.classList.contains('menu-drawer--media'),false);details[1].open=true;el.updateWidth();assert.equal(drawer.classList.contains('menu-drawer--media'),true);assert.equal(drawer.classList.contains('menu-drawer--media-wide'),false);details[0].open=false;el.updateWidth();assert.equal(drawer.classList.contains('menu-drawer--media-wide'),true);el.querySelector('details').open=false;el.updateWidth();assert.equal(el.querySelectorAll('[data-menu-panel-active]').length,0);dom.window.close();
});

test('menu image ratio is shared, with per-image natural proportions in adapt mode',async()=>{
 for(const [ratio,expected] of [['3 / 4','0.75'],['16 / 9','1.7777777777777777'],['adapt','1.5']]){
  const html=await engine.parseAndRender(markup,{menu_path:'',image_ratio:ratio,blocks:[block('','Feature',{src:'/photo.jpg',aspect_ratio:1.5})]});
  assert.ok(html.includes('--promotion-ratio:'+expected));
 }
});

test('video-only promotions use a poster and a separate accessible playback control',async()=>{
 engine.registerFilter('video_tag',()=>'<video muted loop playsinline preload="none"><source src="/clip.mp4"></video>');
 const videoBlock=block('','Motion',null);videoBlock.settings.video={preview_image:{src:'/poster.jpg',aspect_ratio:1.5}};
 const doc=new JSDOM(await engine.parseAndRender(markup,{menu_path:'',blocks:[videoBlock]})).window.document;
 assert.equal(doc.querySelector('img').getAttribute('src'),'/poster.jpg');
 assert.equal(doc.querySelector('video'),null);
 assert.ok(doc.querySelector('template').content.querySelector('video'));
 assert.equal(doc.querySelector('button').closest('a'),null);
 assert.equal(doc.querySelectorAll('a').length,1);
});

test('menu videos load only in the visible panel and pause on close, hidden page and reduced motion',async()=>{
 const dom=new JSDOM('<details><div class="menu-feature-panel"><figure class="menu-promotions__card"><span><template data-promotion-video><video></video></template></span><menu-promotion-video><button aria-label="Play video: Motion" hidden><span data-promotion-play></span><span data-promotion-pause hidden></span></button></menu-promotion-video></figure></div></details>',{runScripts:'outside-only',pretendToBeVisual:true});
 const w=dom.window;let observer;const motion=new w.EventTarget();motion.matches=false;w.matchMedia=()=>motion;
 w.IntersectionObserver=class{constructor(cb){this.cb=cb;observer=this;}observe(){}disconnect(){}};
 let pauses=0,plays=0;
 Object.defineProperty(w.HTMLMediaElement.prototype,'paused',{get(){return this._paused!==false;}});
 w.HTMLMediaElement.prototype.play=function(){plays++;this._paused=false;this.dispatchEvent(new w.Event('play'));return Promise.resolve();};
 w.HTMLMediaElement.prototype.pause=function(){pauses++;this._paused=true;this.dispatchEvent(new w.Event('pause'));};
 w.eval(source.split('{% javascript %}')[1].split('{% endjavascript %}')[0]);
 await new Promise(resolve=>w.requestAnimationFrame(resolve));
 const control=w.document.querySelector('menu-promotion-video'),panel=w.document.querySelector('.menu-feature-panel'),details=w.document.querySelector('details');
 observer.cb([{isIntersecting:true}]);assert.equal(w.document.querySelector('video'),null);
 details.open=true;panel.setAttribute('data-menu-panel-active','');control.sync();await Promise.resolve();
 assert.equal(plays,1);assert.equal(control.video.paused,false);assert.equal(control.button.getAttribute('aria-pressed'),'true');
 details.open=false;control.sync();assert.equal(control.video.paused,true);
 details.open=true;panel.removeAttribute('data-menu-panel-active');control.sync();assert.equal(control.video.paused,true);
 panel.setAttribute('data-menu-panel-active','');motion.matches=true;control.sync();assert.equal(control.video.paused,true);
 control.button.click();await Promise.resolve();assert.equal(control.video.paused,false);
 Object.defineProperty(w.document,'hidden',{value:true,configurable:true});control.sync();assert.equal(control.video.paused,true);
 assert.ok(pauses>0);dom.window.close();
});
