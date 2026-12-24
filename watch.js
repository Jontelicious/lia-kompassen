const watchTab=9;
const watchStatuses=['För granskning','Bevakas','Stängd'];
const watchHash=/^#bevakning(?:-(0|[1-9]\d*))?$/;
const watchTitle=entry=>[entry.employer,displayTitle(entry.title)].filter(Boolean).join(' · ');

function deadlineList(today){
 const upcoming=db.watches.map((entry,index)=>({entry,index}))
  .filter(({entry})=>entry.status!=='Stängd'&&isVerificationDate(entry.deadline)&&entry.deadline>=today)
  .sort((a,b)=>a.entry.deadline.localeCompare(b.entry.deadline));
 if(!upcoming.length)return '<p class="panel-empty">Inga kommande frister med giltigt datum.</p>';
 return '<ul class="deadlines">'+upcoming.map(({entry,index})=>`<li>
  ${dateTag(entry.deadline)} <a href="#bevakning-${index}">${esc(watchTitle(entry))}</a>
 </li>`).join('')+'</ul>';
}

function watchView(){
 const cards=db.watches.map((entry,index)=>{
  const source=httpsUrl(entry.source);
  return `<article class="card" id="bevakning-${index}" tabindex="-1">
   ${badge(entry.status)}<h3>${esc(watchTitle(entry))}</h3>
   ${entry.city?`<p>${esc(entry.city)}</p>`:''}
   ${isVerificationDate(entry.deadline)?`<p>Sista ansökningsdag · ${dateTag(entry.deadline)}</p>`:''}
   ${entry.detail?`<p class="record-detail">${esc(entry.detail)}</p>`:''}
   ${source?`<p><a href="${esc(source)}" target="_blank" rel="noopener noreferrer">Öppna annonsen</a></p>`:''}
   ${entry.next?`<p><b>Nästa steg</b><br>${esc(entry.next)}</p>`:''}
   <button data-edit="watches:${index}">Redigera</button>
  </article>`;
 });
 return head('Bevakade LIA-platser','Lägg in intressanta annonser manuellt. Dina ansökningsfrister visas också i kalendern.')+
  '<button class="primary" data-add="watches">+ Lägg till annons</button>'+
  (cards.length?`<div class="grid">${cards.join('')}</div>`:'<div class="empty">Inga annonser ännu.</div>');
}

function openWatchFromHash(){
 const match=location.hash.match(watchHash);
 if(!match)return;
 tab=watchTab;
 showView();
 if(match[1]!==undefined)document.getElementById('bevakning-'+match[1])?.focus();
}
window.addEventListener('hashchange',openWatchFromHash);
document.addEventListener('click',event=>{
 if(event.target.closest('button[data-tab]')&&watchHash.test(location.hash)){
  history.replaceState(null,'',location.pathname+location.search);
 }
});
