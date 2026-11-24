const test = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const { Liquid } = require('liquidjs');
const { JSDOM } = require('jsdom');
const engine = new Liquid({root:path.join(__dirname,'../snippets'),extname:'.liquid'});
engine.registerTag('stylesheet',{parse(token,tokens){while(tokens.length&&tokens.shift().name!=='endstylesheet'){}},render(){return '';}});
engine.registerTag('javascript',{parse(token,tokens){while(tokens.length&&tokens.shift().name!=='endjavascript'){}},render(){return '';}});
engine.registerFilter('image_url',image=>image.url);
engine.registerFilter('image_tag',url=>`<img src="${url}">`);
const current_collection={title:'Bubble & pearl',handle:'bubble',description:'<p>Collection description.</p>'};
const banner_settings={show_collection_description:true,show_collection_image:true,media_height:'medium',enable_overlay:true,text_color:'light',banner_color_scheme:'scheme-1',content_position:'bottom-center',text_alignment:'center'};
const render=async data=>new JSDOM(await engine.renderFile('collection-banner',{current_collection,banner_settings,...data})).window.document;
test('banner without image keeps a visible collection H1 and description',async()=>{
 const doc=await render({});assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(doc.querySelector('h1').textContent,'Bubble & pearl');assert.equal(doc.querySelector('.collection-banner--overlay'),null);assert.equal(doc.querySelector('img'),null);assert.match(doc.querySelector('.collection-banner__description').textContent,/Collection description/);
});
test('collection-owned image uses Editorial push layout and ignores a template-wide image override',async()=>{
 let doc=await render({current_collection:{...current_collection,image:{url:'collection.jpg'}}});
 assert.ok(doc.querySelector('.collection-banner--overlay.color-scheme-1'));assert.equal(doc.querySelector('img').getAttribute('src'),'collection.jpg');
 doc=await render({current_collection:{...current_collection,image:{url:'collection.jpg'}},banner_settings:{...banner_settings,image:{url:'override.jpg'},enable_overlay:false,show_collection_description:false}});
 assert.equal(doc.querySelector('img').getAttribute('src'),'collection.jpg');assert.equal(doc.querySelector('.collection-banner--overlay'),null);assert.equal(doc.querySelector('.collection-banner__description'),null);
 doc=await render({current_collection:{...current_collection,image:{url:'collection.jpg'}},banner_settings:{...banner_settings,show_collection_image:false}});assert.equal(doc.querySelector('img'),null);
});
test('category landmark and banner preserve one H1 and the active family without changing breadcrumbs',async()=>{
 const menu={links:[{title:'Necklaces',url:'/collections/necklaces',links:[{title:'Bubble',url:'/collections/bubble',links:[]}]}]};
 const context=await engine.renderFile('collection-context',{menu,current_collection,mode:'navigation',heading_mode:'category_label'});
 const banner=await engine.renderFile('collection-banner',{current_collection,banner_settings});const doc=new JSDOM(context+banner).window.document;
 assert.equal(doc.querySelector('.collection-context__title').textContent,'Necklaces');assert.equal(doc.querySelector('.collection-context__title').tagName,'P');assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(doc.querySelector('[aria-current="page"]').textContent,'Bubble');
});

test('media height matches Editorial push and text can grow without clipping',async()=>{
 for(const [height,desktop,mobile] of [['small','50vh','40vh'],['medium','66vh','50vh'],['large','calc(100vh - var(--total-header-height, 0px))','75vh'],['full','100vh','75vh'],['3 / 4','0px','0px']]){
  const doc=await render({current_collection:{...current_collection,image:{url:'image.jpg'}},banner_settings:{...banner_settings,media_height:height}});
  const style=doc.querySelector('.collection-banner').style;
  assert.equal(style.getPropertyValue('--collection-banner-height'),desktop);
  assert.equal(style.getPropertyValue('--collection-banner-mobile-height'),mobile);
 }
});
