const {test}=require('node:test');
const assert=require('node:assert/strict');
const {Liquid}=require('liquidjs');
const {JSDOM}=require('jsdom');
const engine=new Liquid({root:'snippets',extname:'.liquid'});
test('initializes before streamed product markup and lets a tall column scroll in both directions',async()=>{
 const snippet=await engine.renderFile('product-layout',{section:{id:'test'}});
 let height=1061;
 const dom=new JSDOM(snippet+'<sticky-header></sticky-header><product-info id="MainProduct-test"><div class="product__info-wrapper"><div class="product__column-sticky"></div></div></product-info>',{
  runScripts:'dangerously',pretendToBeVisual:true,beforeParse(w){
   w.innerHeight=907;w.innerWidth=1043;w.scrollY=0;
   w.ResizeObserver=class{observe(){} disconnect(){}};
   w.HTMLElement.prototype.getBoundingClientRect=function(){return this.matches('sticky-header')?{bottom:69}:{height};};
  }
 });
 const w=dom.window,frame=()=>new Promise(resolve=>w.requestAnimationFrame(()=>w.requestAnimationFrame(resolve)));
 await new Promise(resolve=>w.addEventListener('load',resolve,{once:true}));await frame();
 const c=w.document.querySelector('.product__column-sticky');
 assert.equal(c.style.getPropertyValue('--product-sticky-top'),'69px');
 w.scrollY=400;w.dispatchEvent(new w.Event('scroll'));await frame();
 assert.equal(c.style.getPropertyValue('--product-sticky-top'),'-154px');
 w.scrollY=150;w.dispatchEvent(new w.Event('scroll'));await frame();
 assert.equal(c.style.getPropertyValue('--product-sticky-top'),'69px');
 height=838;w.dispatchEvent(new w.Event('resize'));await frame();
 assert.equal(c.style.getPropertyValue('--product-sticky-top'),'69px');
 w.innerWidth=390;w.dispatchEvent(new w.Event('resize'));await frame();
 assert.equal(c.style.getPropertyValue('--product-sticky-top'),'');
 w.document.querySelector('product-layout').remove();dom.window.close();
});
