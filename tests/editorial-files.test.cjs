const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { Liquid } = require('liquidjs');
const { JSDOM } = require('jsdom');
const grid = fs.readFileSync('sections/main-collection-product-grid.liquid', 'utf8');
const loop = grid.slice(grid.indexOf('{% liquid', grid.indexOf('<ul id="product-grid"')), grid.indexOf('</ul>', grid.indexOf('<ul id="product-grid"')))
  .replace(/{% render 'card-product',.*?%}/, 'card');
const engine = new Liquid();
engine.registerFilter('image_url', image => image?.src);
engine.registerFilter('image_tag', src => '<img src="' + src + '">');
engine.registerFilter('video_tag', () => '<video></video>');
engine.registerFilter('inline_asset_content', () => '');
const file = (id, media_type = 'image') => ({id, media_type, preview_image:{src:'/art-' + id}});
async function render(files, settings = {}, offset = 0, total = 13) {
  const products = Array.from({length:total},(_,i)=>({
    id:i+1, title:'Title '+i, url:'/p'+i, images:[{}, {src:'/second-'+i}], featured_image:{src:'/first-'+i},
    metafields:{custom:{editorial_file:{value:files[i]}}}
  }));
  const html = await engine.parseAndRender(loop,{
    section:{settings:{columns_desktop:4,products_per_page:total,enable_editorial:true,editorial_interval:4,editorial_media_path:'custom.editorial_file',editorial_files_only:true,...settings}},
    collection:{products},paginate:{current_offset:offset}
  });
  const doc = new JSDOM('<ul>'+html+'</ul>').window.document;
  assert.equal(doc.querySelectorAll('.grid__item').length,total);
  return Array.from(doc.querySelectorAll('.catalog-grid__editorial'));
}
test('curated mode skips missing, unsupported and duplicate files without linking to unrelated products',async()=>{
  const tiles = await render({1:file(1,'generic_file'),2:file(2),4:file(2),10:file(3,'video')});
  assert.deepEqual(tiles.map(t=>t.dataset.position),['4','8']);
  assert.deepEqual(tiles.map(t=>t.querySelector('img').src),['/art-2','/art-3']);
  assert.ok(tiles.every(t=>!t.querySelector('a')));
  assert.ok(tiles[1].querySelector('[data-video-toggle]'));
  assert.equal((await render({})).length,0);
});
test('curated media follows each filtered page, including a boundary slot and metaobject fields',async()=>{
  const tiles = await render({2:{photo:{value:file(7)}}},{editorial_media_path:'custom.editorial_file.photo'},48,3);
  assert.equal(tiles.length,1);
  assert.equal(tiles[0].dataset.position,'48');
  assert.equal(tiles[0].querySelector('img').src,'/art-7');
  assert.equal((await render({1:file(1)},{enable_editorial:false})).length,0);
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
