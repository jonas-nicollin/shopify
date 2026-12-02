const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { Liquid } = require('liquidjs');
const { JSDOM } = require('jsdom');
const engine = new Liquid({ root: path.join(__dirname, '../snippets'), extname: '.liquid' });
engine.registerTag('stylesheet', { parse(token, tokens) { while(tokens.length && tokens.shift().name !== 'endstylesheet') {} }, render() { return ''; } });
engine.registerTag('javascript', { parse(token, tokens) { while(tokens.length && tokens.shift().name !== 'endjavascript') {} }, render() { return ''; } });
const link = (title, handle, links=[]) => ({ title, url: '/collections/'+handle, links });
const menu = { links: [link('Necklaces','necklaces',[link('Grape','grape'),link('Lungo Grape','lungo-grape')]),link('Bracelets','bracelets')] };
const context = { menu, routes: {root_url:'/'}, shop:{name:'Example'}, current_collection:{handle:'lungo-grape'} };
test('collection identity selects one row and one active sibling', async () => {
  const html = await engine.renderFile('collection-context',{...context,mode:'navigation'});
  const doc = new JSDOM(html).window.document;
  assert.equal(doc.querySelectorAll('nav').length,1);
  assert.equal(doc.querySelector('h2').textContent,'Necklaces');
  assert.equal(doc.querySelectorAll('[aria-current=page]').length,1);
  assert.equal(doc.querySelector('[aria-current=page]').textContent,'Lungo Grape');
});
test('root View all and missing collections do not invent relationships',async()=>{
  const html=await engine.renderFile('collection-context',{...context,mode:'navigation',current_collection:{handle:'necklaces'}});
  assert.equal(new JSDOM(html).window.document.querySelector('[aria-current=page]').textContent,'Shop all');
  assert.equal((await engine.renderFile('collection-context',{...context,mode:'navigation',current_collection:{handle:'unknown'}})).trim(),'');
});
const product={ title:'Lungo <Pearl>',collections:[{handle:'necklaces',all_products_count:70},{handle:'grape',all_products_count:29},{handle:'lungo-grape',all_products_count:4}] };
test('optional section campaigns leave canonical product breadcrumbs intact',async()=>{
  const canonical={links:[link('Necklaces','necklaces',[link('Grape','grape')])]};
  const promotional={links:[link('Necklaces','necklaces',[link('New in','new-in-necklaces'),link('Grape','grape')])]};
  const data={...context,menu:promotional,settings:{catalog_navigation_menu:canonical},mode:'navigation',current_collection:{handle:'necklaces'}};
  const render=async d=>new JSDOM(await engine.renderFile('collection-context',d)).window.document;
  assert.deepEqual([...(await render(data)).querySelectorAll('nav a')].map(e=>e.textContent),['Shop all','Grape']);
  assert.deepEqual([...(await render({...data,prefer_menu:true})).querySelectorAll('nav a')].map(e=>e.textContent),['Shop all','New in','Grape']);
  assert.deepEqual([...(await render({...data,prefer_menu:true,menu:null})).querySelectorAll('nav a')].map(e=>e.textContent),['Shop all','Grape']);
  const doc=await render({...data,prefer_menu:true,mode:'breadcrumbs',context_product:{title:'Example necklace',url:'/products/example',collections:[{handle:'grape'},{handle:'new-in-necklaces'}]}});
  assert.deepEqual([...doc.querySelectorAll('li')].map(e=>e.textContent),['Example','Necklaces','Grape','Example necklace']);
});
test('membership uses the common parent until an explicit primary collection selects a branch',async()=>{
  const data={...context,current_collection:null,context_product:{...product,url:'/products/example'},mode:'breadcrumbs'};
  const render=async d=>new JSDOM(await engine.renderFile('collection-context',d)).window.document;
  let doc=await render(data);
  assert.deepEqual([...doc.querySelectorAll('li')].map(e=>e.textContent),['Example','Necklaces','Lungo <Pearl>']);
  doc=await render({...data,current_collection:{handle:'grape'}});
  assert.deepEqual([...doc.querySelectorAll('li')].map(e=>e.textContent),['Example','Necklaces','Lungo <Pearl>']);
  doc=await render({...data,context_product:{...product,url:'/products/example',metafields:{custom:{breadcrumb_collection:{value:{handle:'lungo-grape'}}}}}});
  assert.equal(doc.querySelectorAll('li')[2].textContent,'Lungo Grape');
  assert.equal(doc.querySelectorAll('pearl').length,0);
});
test('three-level menus remain one row and have complete breadcrumbs',async()=>{
  const nested={links:[link('Necklaces','necklaces',[link('New In','new-in'),link('One of a kind','unique'),link('Main collection','main',[link('Grape','grape'),link('Lungo Grape','lungo-grape')])])]};
  const html=await engine.renderFile('collection-context',{...context,menu:nested,mode:'navigation',current_collection:{handle:'grape'}});
  const doc=new JSDOM(html).window.document;
  assert.equal(doc.querySelectorAll('nav').length,1);
  assert.equal(doc.querySelector('h2').textContent,'Necklaces');
  assert.equal(doc.querySelector('[aria-current=page]').textContent,'Grape');
  assert.deepEqual([...doc.querySelectorAll('nav a')].map(a=>a.textContent),['Shop all','New In','One of a kind','Grape','Lungo Grape']);
  const crumb=new JSDOM(await engine.renderFile('collection-context',{...context,menu:nested,mode:'breadcrumbs',current_collection:{handle:'grape'},context_product:product})).window.document;
  assert.deepEqual([...crumb.querySelectorAll('li')].map(e=>e.textContent),['Example','Necklaces','Main collection','Lungo <Pearl>']);
});
test('editorial field supports direct image/video, metaobject and safe fallback',async()=>{
  const source=fs.readFileSync(path.join(__dirname,'../sections/main-collection-product-grid.liquid'),'utf8');
  const block=source.match(/{% liquid\s+assign media = product.images\[1\][\s\S]*?%}/)[0];
  const evaluate=async(field,value)=>engine.parseAndRender(block+'{{ media.id }}',{section:{settings:{editorial_media_path:field,editorial_interval:16}},position:16,product:{images:[{id:'first'},{id:'fallback'}],metafields:{custom:{source:{value}}}}});
  assert.equal((await evaluate('custom.source',{id:'image',media_type:'image'})).trim(),'image');
  assert.equal((await evaluate('custom.source',{id:'video',media_type:'video'})).trim(),'video');
  assert.equal((await evaluate('custom.source.media',{media:{value:{id:'nested',media_type:'video'}}})).trim(),'nested');
  for(const field of ['', 'bad', 'custom.source.extra.bad'])assert.equal((await evaluate(field,{id:'bad',media_type:'image'})).trim(),'fallback');
  assert.equal((await evaluate('custom.source',{id:'file',media_type:'generic_file'})).trim(),'fallback');
});

test('single root keeps its heading without a redundant View all navigation',async()=>{
  const doc=new JSDOM(await engine.renderFile('collection-context',{...context,mode:'navigation',current_collection:{handle:'bracelets'}})).window.document;
  assert.equal(doc.querySelector('h2').textContent,'Bracelets');
  assert.equal(doc.querySelector('nav'),null);
});
test('currency code is not repeated when its symbol is identical',async()=>{
  for (const [iso_code,symbol,expected] of [['CHF','CHF','CHF'],['USD','$','USD $'],['EUR','€','EUR €'],['GBP','£','GBP £'],['CHF',' CHF ','CHF']]) {
    assert.equal((await engine.renderFile('currency-label',{currency:{iso_code,symbol}})).trim(),expected);
  }
});

test('shared menu self-link supplies Shop all only once; campaigns stay at root',async()=>{
  const shared={links:[link('New in','holiday'),link('Necklaces','necklaces',[link('Shop all','necklaces'),link('Grape','grape')])]};
  const data={...context,settings:{catalog_navigation_menu:shared},mode:'navigation',heading_mode:'collection',current_collection:{handle:'necklaces',title:'Necklaces'}};
  const doc=new JSDOM(await engine.renderFile('collection-context',data)).window.document;
  assert.equal(doc.querySelectorAll('a[href="/collections/necklaces"]').length,1);
  assert.equal(doc.querySelectorAll('[aria-current=page]').length,1);
  assert.equal(doc.querySelector('h1').textContent,'Necklaces');
  const campaign=new JSDOM(await engine.renderFile('collection-context',{...data,current_collection:{handle:'holiday',title:'Holiday Collection'}})).window.document;
  assert.equal(campaign.querySelector('h1').textContent,'Holiday Collection');
  assert.equal(campaign.querySelector('nav'),null);
  const unmatched=new JSDOM(await engine.renderFile('collection-context',{...data,current_collection:{handle:'unlisted',title:'Seasonal selection'}})).window.document;
  assert.equal(unmatched.querySelector('h1').textContent,'Seasonal selection');
});

test('generic tree supports an independent category, no Model, and one-of-a-kind membership',async()=>{
  const tree={links:[link('Furniture','furniture',[link('Shop all','furniture'),link('Unique pieces','unique'),link('Chairs','chairs',[link('Dining','dining')])]),link('Lighting','lighting')]};
  const render=async(handles,primary)=>new JSDOM(await engine.renderFile('collection-context',{menu:tree,mode:'breadcrumbs',shop:{name:'Workshop',url:'https://example.com'},routes:{root_url:'/en/'},current_collection:{handle:'campaign'},context_product:{title:'Design </script> chair',url:'/products/chair',collections:handles.map(handle=>({handle})),metafields:{custom:{breadcrumb_collection:{value:primary?{handle:primary}:null}}}}})).window.document;
  let doc=await render(['furniture','unique']);
  assert.deepEqual([...doc.querySelectorAll('li')].map(e=>e.textContent),['Workshop','Furniture','Unique pieces','Design </script> chair']);
  const structured=JSON.parse(doc.querySelector('script[type="application/ld+json"]').textContent);
  assert.deepEqual(structured.itemListElement.map(x=>x.name),[...doc.querySelectorAll('li')].map(e=>e.textContent));
  assert.deepEqual(structured.itemListElement.map(x=>x.position),[1,2,3,4]);
  assert.equal(structured.itemListElement[0].item,'https://example.com/en/');
  assert.equal(structured.itemListElement[3].item,'https://example.com/products/chair');
  assert.equal(doc.querySelectorAll('script').length,1);
  doc=await render(['furniture','chairs','dining']);
  assert.deepEqual([...doc.querySelectorAll('li')].map(e=>e.textContent).slice(0,-1),['Workshop','Furniture','Chairs','Dining']);
  doc=await render(['unique','dining']);
  assert.deepEqual([...doc.querySelectorAll('li')].map(e=>e.textContent).slice(0,-1),['Workshop','Furniture']);
  doc=await render(['unique','lighting']);
  assert.deepEqual([...doc.querySelectorAll('li')].map(e=>e.textContent).slice(0,-1),['Workshop']);
  doc=await render(['unique','dining'],'dining');
  assert.deepEqual([...doc.querySelectorAll('li')].map(e=>e.textContent).slice(0,-1),['Workshop','Furniture','Chairs','Dining']);
  doc=await render(['unique'],'dining');
  assert.equal(doc.querySelectorAll('li')[2].textContent,'Unique pieces');
});

test('automatic collection heading keeps ancestry and exactly one current H1 without a banner',async()=>{
 const shared={links:[link('New in','holiday'),link('Necklaces','necklaces',[link('Shop all','necklaces'),link('Bubble','bubble')])]};
 for(const [handle,title,parent] of [['bubble','Bubble','Necklaces'],['necklaces','Necklaces',null],['holiday','Holiday Collection',null],['unlisted','Other selection',null]]){
  const doc=new JSDOM(await engine.renderFile('collection-context',{menu:shared,mode:'navigation',heading_mode:'automatic',current_collection:{handle,title,description:'<p>Useful description.</p>'},show_description:true})).window.document;
  assert.equal(doc.querySelectorAll('h1').length,1);assert.equal(doc.querySelector('h1').textContent,title);
  assert.equal(doc.querySelectorAll('.collection-context__description').length,0);
  assert.equal(doc.querySelector('.collection-context--introduction'),null);
  if(parent) assert.equal(doc.querySelector('nav h1 a[aria-current=page]').textContent,title);
  if(parent){assert.equal(doc.querySelector('p.collection-context__title').textContent,parent);assert.equal(doc.querySelector('[aria-current="page"]').textContent,title);}
 }
});

test('all header adapters match multiple comma-separated labels and preserve the first item',async()=>{
 for(const name of ['header-drawer','header-mega-menu','header-dropdown-menu']){
  const diff=fs.readFileSync(path.join(__dirname,'../integrations/dawn/v14-'+name+'.patch'),'utf8');
  const added=diff.split('\n').filter(line=>line.startsWith('+')&&!line.startsWith('+++')).map(line=>line.slice(1)).join('\n');
  const block=added.match(/\{%- liquid[\s\S]*?<li[^\n]+>/)[0];
  const template='{% for link in links %}'+block+'{{link.title}}</li>{% endfor %}';
  for(const [labels,expected] of [['About',['About']],[' New In, About, , Stockists ',['About','Stockists']],['Abo',[]],['',[]]]){
   const html=await engine.parseAndRender(template,{links:['New In','Necklaces','About','Contact','Stockists'].map(title=>({title})),section:{settings:{menu_group_start:labels}}});
   assert.deepEqual([...new JSDOM(html).window.document.querySelectorAll('.header__menu-group-start')].map(e=>e.textContent),expected,name);
  }
 }
});


test('navigation heading handles grouped links, hidden parents, duplicate links and banner ownership',async()=>{
 const grouped={links:[link('Furniture','furniture',[link('Chairs','chairs',[link('Dining','dining'),link('Dining','dining')])])]};
 const render=async(handle,heading_mode='automatic')=>new JSDOM(await engine.renderFile('collection-context',{menu:grouped,mode:'navigation',heading_mode,current_collection:{handle,title:handle==='chairs'?'Chairs':'Dining',description:'<p>Hidden without banner</p>'},show_description:true})).window.document;
 const leaf=await render('dining');
 assert.equal(leaf.querySelectorAll('h1').length,1);
 assert.equal(leaf.querySelector('nav h1').textContent,'Dining');
 const parent=await render('chairs');
 assert.equal(parent.querySelectorAll('h1').length,1);
 assert.equal(parent.querySelector('.collection-context--heading h1').textContent,'Chairs');
 const banner=await render('dining','category_label');
 assert.equal(banner.querySelectorAll('h1').length,0);
 assert.equal(banner.querySelector('.collection-context__description'),null);
});
