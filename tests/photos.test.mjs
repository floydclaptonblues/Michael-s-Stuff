import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
import * as review from '../review-core.mjs';
test('owner cards use original fallbacks and open original photos without changing saved choices',async()=>{
 const products=JSON.parse(await readFile(new URL('../catalog.json',import.meta.url),'utf8'));
 const covers=JSON.parse(await readFile(new URL('../cover-art.json',import.meta.url),'utf8'));
 class Element{constructor(tag){this.tag=tag;this.children=[];this.value='';this.events={};}append(...nodes){this.children.push(...nodes);}replaceChildren(...nodes){this.children=nodes;}add(node){this.append(node);}setAttribute(){}addEventListener(name,fn){this.events[name]=fn;}showModal(){this.open=true;}close(){this.open=false;}}
 const nodes=new Map(),storage=new Map(),get=id=>{if(!nodes.has(id))nodes.set(id,new Element('div'));return nodes.get(id);};
 const context={...review,window:{CATALOG:products,COVER_ART:covers,addEventListener(){}},document:{getElementById:get,createElement:t=>new Element(t)},localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},Option:Element};
 vm.runInNewContext((await readFile(new URL('../review.js',import.meta.url),'utf8')).replace(/^import .*?;\s*/,''),context);
 const sorted=[...products].sort((a,b)=>a.title.localeCompare(b.title)||a.platform.localeCompare(b.platform));
 assert.equal(get('review-list').children.length,524);
 assert.equal(products.filter(p=>p.category==='Games'&&!covers[p.id]).length,57);
 for(const [i,p] of sorted.entries()){
  const link=get('review-list').children[i].children[0],img=link.children[0];
  assert.equal(img.src,covers[p.id]?.url||p.image);
  link.onclick({preventDefault(){}});
  assert.equal(get('item-photos').open,true);
  const original=get('item-photos-content').children[2].children[0];
  assert.equal(original.src,`assets/photos/${p.photo.replace('.jpg','.webp')}`);
  get('close-item-photos').onclick();assert.equal(get('item-photos').open,false);
 }
 assert.equal(storage.size,0);
});
