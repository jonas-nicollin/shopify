const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const {JSDOM}=require('jsdom');
const script=fs.readFileSync('snippets/product-media-viewer.liquid','utf8').match(/{% javascript %}([\s\S]*?){% endjavascript %}/)[1];
function setup(mobile=false){
 const dom=new JSDOM(`<product-modal open><product-media-viewer><div data-gallery-viewport>${[1,2,3].map(id=>`<div data-gallery-slide data-media-id="${id}"><button class="product-media-viewer__image"><template data-gallery-image><img src="${id}.jpg"></template></button></div>`).join('')}</div><div>${[1,2,3].map(id=>`<button data-gallery-target="${id}"><template><img src="thumb${id}.jpg"></template></button>`).join('')}</div></product-media-viewer></product-modal>`,{runScripts:'outside-only'});
 const w=dom.window;w.matchMedia=q=>({matches:mobile&&q.includes('749')});
 w.HTMLElement.prototype.setPointerCapture=()=>{};
 w.HTMLElement.prototype.scrollTo=function(args){this.lastScroll=args;};
 w.HTMLElement.prototype.getBoundingClientRect=()=>({left:0,top:0,width:390,height:844});
 let closed=0;w.document.querySelector('product-modal').hide=()=>closed++;
 w.eval(script);const viewer=w.document.querySelector('product-media-viewer');
 const pointer=(type,x,y,id=1)=>{const event=new w.Event(type,{bubbles:true});Object.assign(event,{clientX:x,clientY:y,pointerId:id,pointerType:'touch',buttons:1});viewer.querySelector(`[data-media-id="${viewer.active}"] button`).dispatchEvent(event);};
 return {dom,w,viewer,pointer,closed:()=>closed};
}
test('images only load when opened, selection tracks thumbnails and keyboard',()=>{
 const {dom,w,viewer}=setup();assert.equal(viewer.querySelectorAll('img').length,0);
 viewer.open('2');assert.equal(viewer.active,'2');assert.equal(viewer.querySelector('[data-gallery-target="2"]').getAttribute('aria-pressed'),'true');
 viewer.dispatchEvent(new w.KeyboardEvent('keydown',{key:'ArrowRight',bubbles:true}));assert.equal(viewer.active,'3');
 viewer.querySelector('[data-gallery-target="1"]').click();assert.equal(viewer.active,'1');dom.window.close();
});
test('desktop click zoom resets between images and on close',()=>{
 const {dom,viewer}=setup();viewer.open('1');const b=viewer.querySelector('[data-media-id="1"] button');b.click();assert.equal(viewer.zoom,2.5);assert.equal(b.getAttribute('aria-pressed'),'true');
 viewer.select('2',false);assert.equal(viewer.zoom,1);viewer.close();assert.equal(viewer.active,null);dom.window.close();
});
test('image candidates follow fitted size and zoom instead of full viewport width',()=>{
 const {dom,viewer}=setup();viewer.open('1');const b=viewer.querySelector('[data-media-id="1"] button'),image=b.querySelector('img');
 image.setAttribute('width','1200');image.setAttribute('height','1800');
 b.getBoundingClientRect=()=>({width:1440,height:900,left:0,top:0});
 viewer.setZoom(b,1);assert.equal(image.sizes,'600px');
 viewer.setZoom(b,2.5);assert.equal(image.sizes,'1500px');dom.window.close();
});
test('mobile starts enlarged, swipe changes image without accidental dismissal, tap closes',()=>{
 const {dom,viewer,pointer,closed}=setup(true);viewer.open('1');assert.equal(viewer.zoom,1.75);
 pointer('pointerdown',300,400);pointer('pointermove',180,402);pointer('pointerup',160,402);
 assert.equal(viewer.active,'2');viewer.querySelector('[data-media-id="2"] button').click();assert.equal(closed(),0);
 pointer('pointerdown',200,400);pointer('pointerup',200,400);viewer.querySelector('[data-media-id="2"] button').click();assert.equal(closed(),1);dom.window.close();
});
test('pinch zoom supports continuing pan after lifting one finger',()=>{
 const {dom,viewer,pointer}=setup(true);viewer.open('1');pointer('pointerdown',100,400,1);pointer('pointerdown',200,400,2);pointer('pointermove',300,400,2);assert.equal(viewer.zoom,3.5);
 pointer('pointerup',300,400,2);assert.equal(viewer.pointers.size,1);assert.ok(viewer.start);pointer('pointermove',130,410,1);assert.equal(viewer.panX,30);dom.window.close();
});
