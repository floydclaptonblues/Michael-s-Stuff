import test from 'node:test';import assert from 'node:assert/strict';import {exportReview,importReview,markdownReview,parseOwnerPrice,formatOwnerPrice} from '../review-core.mjs';import {readFileSync} from 'node:fs';
const catalog=JSON.parse(readFileSync(new URL('../catalog.json',import.meta.url)));
test('full inventory export keeps IDs and undecided items; restores every decision',()=>{const choices=Object.fromEntries(catalog.slice(0,3).map((p,i)=>[p.id,['Keep','Sell','SPG'][i]]));const data=exportReview(catalog,choices);assert.equal(data.items.length,catalog.length);assert.equal(data.counts.Unreviewed,catalog.length-3);const restored=importReview(JSON.parse(JSON.stringify(data)),catalog);assert.equal(restored.choices[catalog[2].id],'SPG');assert.equal(restored.skipped,0);assert.ok(markdownReview(data).includes(catalog[0].id));});
test('invalid imports fail atomically and unknown IDs are skipped',()=>{const data=exportReview(catalog,{});data.items.push({...data.items[0]});assert.throws(()=>importReview(data,catalog),/duplicate/);data.items.pop();data.items[0].status='Remove';assert.throws(()=>importReview(data,catalog),/invalid/);data.items[0].status='Keep';data.items[0].id='old-item';assert.equal(importReview(data,catalog).skipped,1);assert.throws(()=>importReview({},catalog));});

test('owner prices round-trip exactly, including zero and unset, and appear in Markdown',()=>{
 const [a,b,c]=catalog;const prices={[a.id]:parseOwnerPrice('12.35'),[b.id]:parseOwnerPrice('0'),[c.id]:parseOwnerPrice('')};
 const data=exportReview(catalog,{[a.id]:'Sell'},'2026-12-04T00:00:00Z',prices);
 const restored=importReview(JSON.parse(JSON.stringify(data)),catalog);assert.equal(restored.prices[a.id],1235);assert.equal(restored.prices[b.id],0);assert.equal(restored.prices[c.id],null);assert.ok(markdownReview(data).includes('$12.35'));assert.ok(markdownReview(data).includes('$0.00'));assert.equal(formatOwnerPrice(null),'Not set');
 for(const value of ['-1','1.234','abc','Infinity','1e3'])assert.throws(()=>parseOwnerPrice(value));
 data.items[0].ownerPriceCents=-1;assert.throws(()=>importReview(data,catalog),/invalid price/);
});
test('old backups retain choices without overwriting current custom prices',()=>{
 const old=exportReview(catalog,{[catalog[0].id]:'Keep'});old.version=1;for(const item of old.items)delete item.ownerPriceCents;
 const restored=importReview(old,catalog);assert.equal(restored.choices[catalog[0].id],'Keep');assert.deepEqual(restored.prices,{});
});
