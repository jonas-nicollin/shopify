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
