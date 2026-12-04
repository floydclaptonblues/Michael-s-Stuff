export const statuses = ['Unreviewed', 'Keep', 'Sell', 'SPG'];
export function exportReview(catalog, choices, now = new Date().toISOString(), prices = {}) {
  const items = catalog.map(({id,title,platform,region,category,year,photo}) => ({id,title,platform,region,category,year,photo,status:statuses.includes(choices[id]) ? choices[id] : 'Unreviewed',ownerPriceCents:prices[id]??null}));
  return {schema:'michaels-stuff-review',version:2,currency:'USD',exportedAt:now,legend:{Keep:'Owner keeps',Sell:'Owner sells personally',SPG:'SavePoint Gaming',Unreviewed:'No decision yet'},counts:Object.fromEntries(statuses.map(s=>[s,items.filter(i=>i.status===s).length])),items};
}
export function importReview(data, catalog) {
  if(data?.schema!=='michaels-stuff-review'||![1,2].includes(data.version)||!Array.isArray(data.items)) throw Error('Choose a JSON file exported by this review page.');
  const ids=new Set(catalog.map(i=>i.id)), seen=new Set(), choices={},prices={};let skipped=0;
  for(const item of data.items){
    if(!item||typeof item.id!=='string'||!statuses.includes(item.status)||seen.has(item.id)) throw Error('The file contains invalid or duplicate selections. Nothing was imported.');
    if(data.version===2 && item.ownerPriceCents!==null && (!Number.isSafeInteger(item.ownerPriceCents)||item.ownerPriceCents<0)) throw Error('The file contains an invalid price. Nothing was imported.');
    seen.add(item.id);if(ids.has(item.id)){choices[item.id]=item.status;if(data.version===2)prices[item.id]=item.ownerPriceCents;}else skipped++;
  }
  return {choices,prices,skipped};
}
const cell = value => String(value??'').replace(/\|/g,'\\|').replace(/[\r\n]+/g,' ').replace(/</g,'&lt;').replace(/>/g,'&gt;');
export function markdownReview(data){
  return `# Michael's Stuff — inventory decisions\n\nExported: ${data.exportedAt}\n\nKeep = owner keeps. Sell = owner sells personally. SPG = SavePoint Gaming.\n\n`+statuses.map(status=>`## ${status} (${data.counts[status]})\n\n| Item ID | Title | Console / platform | Region | Owner price (USD) |\n| --- | --- | --- | --- | --- |\n`+data.items.filter(i=>i.status===status).map(i=>`| ${[i.id,i.title,i.platform,i.region,formatOwnerPrice(i.ownerPriceCents)].map(cell).join(' | ')} |`).join('\n')).join('\n\n')+'\n';
}

export function parseOwnerPrice(text){
 const value=String(text).trim();if(value==='')return null;
 if(!/^\d+(?:\.\d{1,2})?$/.test(value))throw Error('Use a positive dollar amount with up to two decimal places, or leave blank.');
 const [whole,fraction='']=value.split('.');const cents=Number(whole)*100+Number(fraction.padEnd(2,'0'));
 if(!Number.isSafeInteger(cents))throw Error('That price is too large.');return cents;
}
export function formatOwnerPrice(cents){return cents==null?'Not set':`$${(cents/100).toFixed(2)}`;}
