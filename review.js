import {statuses,exportReview,importReview,markdownReview,parseOwnerPrice,formatOwnerPrice} from './review-core.mjs?v=owner-prices-1';
const catalog=window.CATALOG.map(p=>({...p,cover:window.COVER_ART?.[p.id]})).sort((a,b)=>a.title.localeCompare(b.title)||a.platform.localeCompare(b.platform));
const $=id=>document.getElementById(id), key='michaels-stuff-owner-review-v1';let choices={},prices={};
function report(){return exportReview(catalog,choices,undefined,prices);}
function message(text){$('save-status').textContent=text;}
try{const saved=localStorage.getItem(key);if(saved){const restored=importReview(JSON.parse(saved),catalog);choices=restored.choices;prices=restored.prices;}message('Ready. Choices save on this browser as you go.');}catch{message('Saved progress could not be loaded. Download a JSON backup before leaving this page.');}
function save(){try{localStorage.setItem(key,JSON.stringify(report()));message('Saved in this browser. Click Download List Here to download or print your decisions.');return true;}catch{message('Browser storage is unavailable or full. Download JSON now to keep your choices.');return false;}}
function el(tag,text){const node=document.createElement(tag);if(text!==undefined)node.textContent=text;return node;}
for(const name of [...new Set(catalog.map(p=>p.platform))].sort()){$('platform').add(new Option(name,name));}
function render(){
 updateLists();const currentReport=report();$('counts').textContent=statuses.map(s=>`${s}: ${currentReport.counts[s]}`).join(' · ');
 const query=$('query').value.trim().toLowerCase();const filtered=catalog.filter(p=>(!query||`${p.title} ${p.platform} ${p.id}`.toLowerCase().includes(query))&&(!$('platform').value||p.platform===$('platform').value)&&(!$('decision').value||(choices[p.id]||'Unreviewed')===$('decision').value));
 $('results').textContent=`${filtered.length} matching items · All items are on this page. Downloads include all ${catalog.length} items.`;
 $('review-list').replaceChildren();
 for(const p of filtered){
  const row=el('article');row.className='review-item';const link=el('a');link.href=originalPhoto(p);link.onclick=event=>{event.preventDefault();showPhotos(p);};link.setAttribute('aria-label',`Open source photo for ${p.title}`);const img=el('img');img.src=p.cover?.url||p.image;img.alt=`${p.title} — ${p.cover?'reference cover artwork':'original collection photo'}`;img.addEventListener('error',()=>{img.src=p.image;img.alt=`Original collection photo for ${p.title}`;},{once:true});img.loading='lazy';link.append(img);
  const content=el('div');const photoLink=el('a','View actual collection photo ↗');photoLink.href=originalPhoto(p);photoLink.onclick=event=>{event.preventDefault();showPhotos(p);};content.append(photoLink,el('p',p.cover?'Reference artwork; edition may differ from the actual copy.':'Actual collection photo'));content.append(el('h2',p.title),el('p',`${p.platform} · ${p.region||''} · ${p.year||'Year unknown'} · ${p.category} · ID: ${p.id}`));
  const field=el('fieldset');field.append(el('legend',`Destination for ${p.title} (${p.platform})`));
  for(const status of statuses.slice(1)){const label=el('label');label.className='choice';const radio=el('input');radio.type='radio';radio.name=p.id;radio.value=status;radio.checked=(choices[p.id]||'Unreviewed')===status;radio.addEventListener('change',()=>{choices[p.id]=status;save();updateLists();if($('decision').value){render();}else{$('counts').textContent=statuses.map(s=>`${s}: ${report().counts[s]}`).join(' · ');}});label.append(radio,el('span',status));field.append(label);}
  const undo=el('button','Undo choice');undo.className='undo-choice';undo.onclick=()=>{delete choices[p.id];save();render();};const priceLabel=el('label', 'Your price (USD)');priceLabel.className='owner-price';
  const priceInput=el('input');priceInput.type='text';priceInput.inputMode='decimal';priceInput.placeholder='Leave blank if undecided';priceInput.value=prices[p.id]==null?'':(prices[p.id]/100).toFixed(2);priceInput.setAttribute('aria-label',`Your price in USD for ${p.title} (${p.platform})`);
  const priceError=el('span');priceError.className='price-error';priceError.setAttribute('role','status');
  priceInput.addEventListener('input',()=>{try{const cents=parseOwnerPrice(priceInput.value);priceInput.setCustomValidity('');priceError.textContent='';prices[p.id]=cents;save();updateLists();}catch(error){priceInput.setCustomValidity(error.message);priceError.textContent=`${error.message} Last saved price: ${formatOwnerPrice(prices[p.id])}.`;}});
  const reference=el('p',`Current store price: ${formatOwnerPrice(p.priceCents)}. Your price is optional.`);reference.className='price-reference';
  priceLabel.append(priceInput,priceError);content.append(field,priceLabel,reference,undo);row.append(link,content);$('review-list').append(row);
 }
 if(!filtered.length)$('review-list').append(el('p','No matching items. Try another search or decision filter.'));
}
for(const id of ['query','platform','decision'])$(id).addEventListener('input',()=>{render();});
function download(ext,text,type){const url=URL.createObjectURL(new Blob([text],{type}));const a=el('a');a.href=url;a.download=`michaels-stuff-decisions-${new Date().toISOString().slice(0,10)}.${ext}`;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);}
$('json').onclick=()=>download('json',JSON.stringify(report(),null,2),'application/json');
$('markdown').onclick=()=>{download('md',markdownReview(report()),'text/markdown;charset=utf-8');$('download-status').textContent='Download started. Find michaels-stuff-decisions in Downloads and attach it to your message.';};
$('import').onchange=async event=>{const file=event.target.files[0];if(!file)return;try{if(file.size>5000000)throw Error('Choose a review JSON file smaller than 5 MB.');const result=importReview(JSON.parse(await file.text()),catalog);if(!confirm(`Import ${Object.keys(result.choices).length} selections? These replace matching items' current choices; other choices stay unchanged.`))return;choices={...choices,...result.choices};prices={...prices,...result.prices};const saved=save();if(saved)message(`Imported ${Object.keys(result.choices).length} selections; ${result.skipped} old item IDs skipped. Download JSON for a fresh backup.`);render();}catch(error){message(error.message);}finally{event.target.value='';}};
function printReport(){const data=report(),root=$('print-report');root.replaceChildren(el('h1',"Michael's Stuff — inventory decisions"),el('p',`Exported ${data.exportedAt}. Keep = owner keeps; Sell = owner sells personally; SPG = SavePoint Gaming.`));for(const status of statuses){root.append(el('h2',`${status} (${data.counts[status]})`));const table=el('table'),head=el('thead'),tr=el('tr');for(const text of ['ID','Title','Platform','Region','Owner price (USD)'])tr.append(el('th',text));head.append(tr);table.append(head);const body=el('tbody');for(const item of data.items.filter(i=>i.status===status)){const row=el('tr');for(const text of [item.id,item.title,item.platform,item.region,formatOwnerPrice(item.ownerPriceCents)])row.append(el('td',text));body.append(row);}table.append(body);root.append(table);}}
window.addEventListener('beforeprint',printReport);$('print').onclick=()=>{printReport();window.print();};render();

function updateLists(){
 const data=report(),sorted=catalog.length-data.counts.Unreviewed;
 $('open-lists').textContent='Download List Here';
 $('list-progress').textContent=`${sorted} of ${catalog.length} sorted. ${data.counts.Unreviewed} still need a decision. Downloads include undecided items separately.`;
 const root=$('list-groups');root.replaceChildren();
 for(const status of ['Keep','Sell','SPG','Unreviewed']){const group=el('details');group.open=status!=='Unreviewed';group.append(el('summary',`${status} · ${data.counts[status]} items`));if(!data.counts[status])group.append(el('p','No items here yet.'));for(const item of data.items.filter(i=>i.status===status))group.append(el('p',`${item.title} — ${item.platform} — Your price: ${formatOwnerPrice(item.ownerPriceCents)}`));root.append(group);}
}
$('open-lists').onclick=()=>{updateLists();$('lists-dialog').showModal();};
$('close-lists').onclick=()=>$('lists-dialog').close();

function originalPhoto(p){return `assets/photos/${p.photo.replace('.jpg','.webp')}`;}
function showPhotos(p){
 $('item-photos-title').textContent=`${p.title} — ${p.platform}`;
 const content=$('item-photos-content');content.replaceChildren();
 content.append(el('h3','Original collection photo'),el('p','This is the supplied collection photo. Shared photos may show several items; this listing is for the named item.'));
 const link=el('a');link.href=originalPhoto(p);link.target='_blank';link.rel='noopener';link.setAttribute('aria-label',`Open full-size original photo for ${p.title}`);
 const photo=el('img');photo.className='original-photo';photo.src=originalPhoto(p);photo.alt=`Original collection photo for ${p.title}`;link.append(photo);content.append(link,el('p','Tap the photo to open it full-size.'));
 if(p.cover){content.append(el('h3','Reference cover artwork'),el('p','Edition may differ from the actual copy. Use the original photo above to identify the item.'));const cover=el('img');cover.className='reference-photo';cover.src=p.cover.url;cover.alt=`Reference cover artwork for ${p.title}`;cover.addEventListener('error',()=>{cover.hidden=true;},{once:true});content.append(cover);}
 $('item-photos').showModal();
}
 $('close-item-photos').onclick=()=>$('item-photos').close();
