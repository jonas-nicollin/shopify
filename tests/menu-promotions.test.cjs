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
