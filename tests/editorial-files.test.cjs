const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { Liquid } = require('liquidjs');
const { JSDOM } = require('jsdom');
const grid = fs.readFileSync('sections/main-collection-product-grid.liquid', 'utf8');
const loop = grid.slice(grid.indexOf('{% liquid', grid.indexOf('<ul id="product-grid"')), grid.indexOf('</ul>', grid.indexOf('<ul id="product-grid"')))
  .replace(/{% render 'card-product',.*?editorial_image: editorial_image,.*?%}/, '<span data-cover="{{ editorial_image.src }}"></span>');
const engine = new Liquid();
engine.registerFilter('image_url', image => image?.src);
engine.registerFilter('image_tag', src => '<img src="' + src + '">');
engine.registerFilter('video_tag', () => '<video></video>');
engine.registerFilter('inline_asset_content', () => '');
const file = (id, media_type = 'image') => ({id, media_type, preview_image:{src:'/art-' + id}});
async function render(files, settings = {}, offset = 0, total = 13, inspect = false) {
  const products = Array.from({length:total},(_,i)=>({
    id:i+1, title:'Title '+i, url:'/p'+i, images:[{}, {src:'/second-'+i}], featured_image:{src:'/first-'+i},
    featured_media:{id:i+1},metafields:{custom:{editorial_file:{value:files[i]}}}
  }));
  const html = await engine.parseAndRender(loop,{
    section:{settings:{columns_desktop:4,products_per_page:total,enable_editorial:true,editorial_interval:4,editorial_media_path:'custom.editorial_file',editorial_files_only:true,...settings}},
    collection:{id:88,products},paginate:{current_offset:offset}
  });
  const doc = new JSDOM('<ul>'+html+'</ul>').window.document;
  assert.equal(doc.querySelectorAll('.grid__item').length,total);
  if(inspect)return doc;
  return Array.from(doc.querySelectorAll('.catalog-grid__editorial'));
}
test('only a touching card supplies the picture and the accessible product link',async()=>{
  const tiles = await render({1:file(1),4:file(4),5:file(5),8:file(8),9:file(9,'video'),12:file(12)});
  assert.deepEqual(tiles.map(t=>[t.dataset.position,t.dataset.side,t.dataset.product]),[['4','1','5'],['8','0','10']]);
  assert.deepEqual(tiles.map(t=>t.querySelector('img').src),['/art-4','/art-9']);
  assert.deepEqual(tiles.map(t=>t.querySelector('a').href),['/p4','/p9']);
  assert.equal(tiles[1].querySelector('a').getAttribute('aria-label'),'Title 9');
  assert.ok(tiles[1].querySelector(':scope > [data-video-toggle]'));
  assert.equal((await render({})).length,0);
});
test('flip sides before skipping a slot, without reaching into a remote row or reusing an image',async()=>{
  const tiles=await render({4:file(4,'generic_file'),5:file(5),8:file(8),9:file(5),14:file(7),16:file(16)}, {},0,20);
  assert.deepEqual(tiles.map(t=>[t.dataset.position,t.dataset.side,t.querySelector('a').href]),[['4','0','/p5'],['8','1','/p8'],['16','1','/p16']]);
  assert.equal((await render({1:file(1),6:file(6),7:file(7),10:file(10),12:file(12)})).length,0);
});
test('a new results page can start with a linked metaobject, with no previous-page source',async()=>{
  const tiles = await render({1:{photo:{value:file(7)}}},{editorial_media_path:'custom.editorial_file.photo'},48,4);
  assert.equal(tiles.length,1);
  assert.equal(tiles[0].dataset.position,'48');
  assert.equal(tiles[0].querySelector('img').src,'/art-7');
  assert.equal(tiles[0].querySelector('a').href,'/p1');
  assert.equal((await render({4:file(1)},{enable_editorial:false})).length,0);
  assert.equal((await render({5:file(1)},{columns_mobile:'1'})).length,0);
  assert.equal((await render({4:file(1)},{columns_desktop:2}))[0].classList.contains('catalog-grid__editorial--paired'),false);
});
test('inner spacing uses the same steps as outer spacing and defaults to zero',async()=>{
  const settingsOf=source=>JSON.parse(source.split('{% schema %}')[1].split('{% endschema %}')[0]).settings;
  const outer=settingsOf(fs.readFileSync('sections/editorial-push.liquid','utf8')).find(s=>s.id==='outer_spacing');
  const settings=settingsOf(grid);
  assert.equal(settings.find(s=>s.id==='editorial_inset').default,false);
  assert.deepEqual(settings.find(s=>s.id==='editorial_inset_size').options,outer.options.slice(1));
  for(const [enabled,expected] of [[true,'80px'],[false,'0px']]){
    const [tile]=await render({4:file(4)},{editorial_inset:enabled,editorial_inset_size:'80'});
    assert.equal(tile.style.getPropertyValue('--catalog-inset'),expected);
  }
});
test('a merchant focal point on the preview takes precedence over a grid crop',async()=>{
  const photo=file(34);
  photo.preview_image.presentation={focal_point:'50.1% 64%'};
  const [tile]=await render({4:photo});
  assert.ok(tile.classList.contains('file-34'));
  assert.equal(tile.querySelector('a').style.getPropertyValue('--editorial-focus'),'50.1% 64%');
});

test('default behavior retains matching product override, link and image fallback',async()=>{
  const tiles=await render({4:file(4),7:file(7)},{editorial_files_only:false});
  assert.deepEqual(tiles.map(t=>t.querySelector('img').src),['/art-4','/second-8','/second-12']);
  assert.equal(tiles[0].querySelector('a').href,'/p4');
  const schema=JSON.parse(grid.split('{% schema %}')[1].split('{% endschema %}')[0]);
  assert.equal(schema.settings.find(s=>s.id==='editorial_files_only').default,false);
});

test('legacy sources retain video, nested media and fallback for malformed paths and documents',async()=>{
  for (const [field,value,expected] of [
    ['custom.editorial_file', file(2,'video'), '/art-2'],
    ['custom.editorial_file.photo', {photo:{value:file(3,'video')}}, '/art-3'],
    ['custom.editorial_file', file(2,'generic_file'), '/second-4'],
    ...['', 'bad', 'custom.editorial_file.extra.bad'].map(field=>[field,file(4),'/second-4'])
  ]) {
    const [tile]=await render({4:value},{editorial_files_only:false,editorial_media_path:field},0,5);
    assert.equal(tile.querySelector('img').src,expected);
  }
});

const cardsMode = {editorial_card_collections:[{id:24},{id:88}],editorial_card_interval:7};
const covers = doc => Array.from(doc.querySelectorAll('[data-cover]'), el=>el.dataset.cover)
  .flatMap((src,i)=>src?[[i+1,src]]:[]);

test('selected collections lead with their own covers, other collections retain inserts',async()=>{
  const files=Array.from({length:30},(_,i)=>file(i));
  const doc=await render(files,cardsMode,0,30,true);
  assert.equal(doc.querySelectorAll('.catalog-grid__editorial').length,0);
  assert.deepEqual(covers(doc),[[1,'/art-0'],[8,'/art-7'],[15,'/art-14'],[22,'/art-21'],[29,'/art-28']]);
  assert.deepEqual(covers(await render(files,cardsMode,48,14,true)),[[2,'/art-1'],[9,'/art-8']]);
  const other=await render(files,{editorial_card_collections:[{id:24}]},0,14,true);
  assert.deepEqual(covers(other),[]);
  assert.ok(other.querySelector('.catalog-grid__editorial'));
  const off=await render(files,{...cardsMode,enable_editorial:false},0,14,true);
  assert.deepEqual(covers(off),[]);
  assert.equal(off.querySelectorAll('.catalog-grid__editorial').length,0);
});

test('an even cadence moves across columns and preserves the phase between pages',async()=>{
  const files=Array.from({length:40},(_,i)=>file(i));
  const s={...cardsMode,editorial_card_interval:8};
  const indices=async(offset,total)=>covers(await render(files,s,offset,total,true)).map(([i])=>i+offset);
  assert.deepEqual(await indices(0,40),[1,10,19,28,33]);
  assert.deepEqual([...(await indices(0,9)),...(await indices(9,31))],await indices(0,40));
});
test('card mode never borrows another product’s picture and accepts a hosted video poster',async()=>{
  const nested=value=>({photo:{value}});
  const files={0:nested(file(1,'generic_file')),1:nested(file(2)),7:nested(file(8,'video')),13:nested(file(14))};
  const doc=await render(files,{...cardsMode,editorial_media_path:'custom.editorial_file.photo'},0,15,true);
  assert.deepEqual(covers(doc),[[8,'/art-8']]);
});

test('shared gallery orders unique views, honours focal points and counts controls accurately',async()=>{
  const gallery=fs.readFileSync('snippets/product-card-gallery.liquid','utf8').split('{% stylesheet %}')[0];
  const liquid=new Liquid();
  liquid.registerFilter('image_url',photo=>photo.src);
  liquid.registerFilter('image_tag',(src,...args)=>{
    const opts=Object.fromEntries(args);
    return '<img src="'+src+'" style="'+(opts.style||'')+'" loading="'+(opts.loading||'')+'">';
  });
  liquid.registerFilter('inline_asset_content',()=> '');
  liquid.registerFilter('t',key=>key);
  const cover={src:'/wrist',presentation:{focal_point:'50% 75%'}};
  const product={url:'/p',images:[{src:'/front'},cover,{src:'/side'}]};
  async function galleryDoc(opts) {
    const html=await liquid.parseAndRender(gallery,{product,settings:{card_gallery_indicator_style:'steps'},...opts});
    return new JSDOM(html).window.document;
  }
  const doc=await galleryDoc({editorial_image:cover,lazy_load:false});
  const lead=doc.querySelector('a img');
  assert.equal(lead.getAttribute('src'),'/wrist');
  assert.equal(lead.style.objectPosition,'50% 75%');
  assert.equal(lead.getAttribute('loading'),'eager');
  assert.deepEqual([...doc.querySelectorAll('template')].map(t=>t.content.firstElementChild.src),['/front','/side']);
  assert.equal(doc.querySelector('input').max,'3');
  assert.equal(doc.querySelectorAll('[data-gallery-step]').length,3);
  assert.equal((await galleryDoc({})).querySelector('a img').src,'/front');
  const single=await galleryDoc({product:{...product,images:[cover]},editorial_image:cover});
  assert.equal(single.querySelectorAll('template,button,input').length,0);
  const curated=await galleryDoc({product:{...product,metafields:{custom:{card_images:{value:[file(85),file(86)]}}}},editorial_image:cover});
  assert.equal(curated.querySelector('template').content.firstElementChild.src,'/art-85');
});
