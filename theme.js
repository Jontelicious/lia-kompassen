(()=>{
 const defaultTheme=document.body.hasAttribute('data-demo')?'purple':'system';
 let choice=defaultTheme;
 try{choice=localStorage.getItem(storageKey('theme'))||defaultTheme}catch{}
 const media=matchMedia('(prefers-color-scheme: dark)'),select=document.querySelector('#theme-select');
 if(!['system','light','dark','purple','lavender-light'].includes(choice))choice=defaultTheme;
 function apply(){
  document.documentElement.dataset.theme=choice==='system'?(media.matches?'dark':'light'):choice;
  select.value=choice;
 }
 select.addEventListener('change',()=>{
  choice=select.value;
  try{localStorage.setItem(storageKey('theme'),choice)}catch{}
  apply();
 });
 media.addEventListener('change',apply);
 apply();
})();
