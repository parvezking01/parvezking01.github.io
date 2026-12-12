"use strict";
const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];

let lang='en';
const t = id => messages[id][['en','ps','fa'].indexOf(lang)];
function theme(light) {
  document.documentElement.classList.toggle('light', light);
  $('#theme').setAttribute('aria-label', t(light ? 'dark' : 'light'));
}
try { theme(localStorage.getItem('pm-theme') === 'light'); } catch {}
$('#theme').onclick = () => {
  const light = !document.documentElement.classList.contains('light');
  theme(light);
  try { localStorage.setItem('pm-theme',light ? 'light' : 'dark'); } catch {}
};
$('#year').textContent = new Date().getFullYear();
function menu(open) {
  $('#menu').setAttribute('aria-expanded',String(open));
  $('#nav').classList.toggle('open',open);
}
$('#menu').onclick = () => menu(!$('#nav').classList.contains('open'));
document.addEventListener('click', e => {if(!e.target.closest('#menu')) menu(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && $('#nav').classList.contains('open')) {menu(false);$('#menu').focus()}
});
const links = $$('nav a');
function activeSection() {
  let current = '#home';
  for(const section of $$('main section[id]')) {
    if(section.getBoundingClientRect().top <= 135) current = '#'+section.id;
  }
  if (Math.ceil(window.innerHeight + window.scrollY) >= document.documentElement.scrollHeight-2) current='#contact';
  for(const link of links) {
    if(link.hash===current) link.setAttribute('aria-current','location');
    else link.removeAttribute('aria-current');
  }
}
window.addEventListener('scroll',activeSection,{passive:true});
activeSection();
$('#copy').onclick = async () => {
  const address = $('.address a');
  try {
    await navigator.clipboard.writeText(address.textContent);
    $('#notice').textContent = t('copied');
  } catch {
    const range = document.createRange();
    range.selectNodeContents(address);
    const sel = window.getSelection();
    sel.removeAllRanges(); sel.addRange(range);
    $('#notice').textContent = t('select');
  }
};
for(const trigger of $$('[data-open]')) {
  trigger.onclick = () => {
    const dialog = document.getElementById(trigger.dataset.open);
    dialog.showModal();
    dialog.scrollTop=0;
    if(dialog.id==='task') $('#entry').focus();
    if(dialog.id==='calc'){$('output').tabIndex=-1;$('output').focus()}
  };
}
for(const dialog of $$('dialog')) {
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.onclick = e => {
    const b = dialog.getBoundingClientRect();
    if(e.target===dialog && (e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)) dialog.close();
  };
}

// Temporary task list. No visitor data leaves the browser.
const tasks = [{key:'sample1'},{key:'sample2'}];
function renderTasks(){
  $('#items').replaceChildren();
  tasks.forEach((value,index)=>{
    const li=document.createElement('li'), name=document.createElement('span'), remove=document.createElement('button');
    const label = typeof value === 'string' ? value : t(value.key);
    name.dir='auto';
    name.textContent=label;
    remove.textContent=t('remove');
    remove.setAttribute('aria-label',t('remove')+' '+label);
    remove.onclick=()=>{
      tasks.splice(index,1);renderTasks();
      const buttons=$$('#items button');
      (buttons[index]||buttons.at(-1)||$('#entry')).focus();
    };
    li.append(name,remove);$('#items').append(li);
  });
  $('#count').textContent = tasks.length ? tasks.length+' '+t(tasks.length===1?'single':'plural') : t('empty');
}
$('#add').onsubmit=e=>{
  e.preventDefault();
  const value=$('#entry').value.trim();
  if(value) {tasks.push(value); renderTasks()}
  $('#entry').value='';$('#entry').focus();
};
renderTasks();

// Four-operation calculator with immediate execution.
let value='0', left=null, op=null, fresh=true;
function reset(){value='0';left=op=null;fresh=true}
function solve() {
  if(op===null || fresh) return;
  const right=Number(value);
  const result = {'+':left+right,'−':left-right,'×':left*right,'÷':left/right}[op];
  value=Number.isFinite(result)?String(Number(result.toPrecision(11))):'Error';
  left=op=null;fresh=true;
}
function key(k){
  if(k==='C') reset();
  else if(/^[0-9.]$/.test(k)){
    if(value==='Error')reset();
    if(fresh)value='0';
    fresh=false;
    if(k==='.' && !value.includes('.'))value+='.';
    else if(k!=='.' && value.length<12)value=(value==='0'?'':value)+k;
  } else if(value!=='Error'){
    if(k==='=')solve();
    else if(['+','−','×','÷'].includes(k)){
      solve();
      if(value!=='Error'){left=Number(value);op=k;fresh=true}
    } else if(k==='±' && !(fresh && op))value=String(-Number(value));
    else if(k==='⌫' && !fresh){value=value.slice(0,-1);if(!value||value==='-')value='0'}
  }
  $('output').textContent=value==='Error'?t('error'):op?left+' '+op+(fresh?'':' '+value):value;
}
for(const button of $$('.pad button'))button.onclick=()=>key(button.textContent);
$('#calc').onkeydown=e=>{
  const input=e.key.replace(/[۰-۹٠-٩]/g,n=>String(n.charCodeAt(0)%16)).replace('٫','.');
  const k=({'/':'÷','*':'×','-':'−','Backspace':'⌫','Delete':'C','c':'C','Enter':'='})[input]||input;
  if(e.key==='Enter' && document.activeElement.matches('button'))return;
  if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&/^[0-9.+×÷−=C⌫]$/.test(k)){e.preventDefault();key(k)}
};

const languageNames = {en:'en',ps:'ps-AF',fa:'fa-AF'};
const cvFiles = {
  en:"assets/Parvez-Mashwani-CV.pdf",
  ps:"assets/Parvez-Mashwani-Pashto.pdf",
  fa:"assets/Parvez-Mashwani-Dari.pdf"
};
function showScreen(screen) {
  for(const img of $$('[data-slide]')) img.hidden = img.dataset.slide!==screen;
  for(const btn of $$('[data-screen]')) btn.setAttribute('aria-pressed',String(btn.dataset.screen===screen));
}
for(const btn of $$('[data-screen]')) btn.onclick=()=>showScreen(btn.dataset.screen);

function changeLanguage(code) {
  lang=Object.hasOwn(languageNames,code)?code:'en';
  document.documentElement.lang=languageNames[lang];
  document.documentElement.dir=lang==='en'?'ltr':'rtl';
  $('#language').value=lang;
  $('meta[name="description"]').setAttribute('content',t('description'));
  for(const node of $$('[data-i]')) node.textContent=t(node.dataset.i);
  for(const attr of ['aria-label','placeholder','alt']) {
    for(const node of $$('[data-'+attr+']')) node.setAttribute(attr,t(node.getAttribute('data-'+attr)));
  }
  $('#notice').textContent='';
  $('#resume').href=cvFiles[lang];
  $('#resume').download='Parvez-Mashwani-'+({en:'CV',ps:'Pashto',fa:'Dari'})[lang]+'.pdf';
  theme(document.documentElement.classList.contains('light'));
  showScreen(lang==='fa'?'fa':'en');
  if(value==='Error') $('output').textContent=t('error');
  renderTasks();
  activeSection();
}
$('#language').onchange=e=>{
  changeLanguage(e.target.value);
  try {localStorage.setItem('pm-lang',lang)} catch {}
  try {
    const url=new URL(location.href);
    url.searchParams.set('lang',lang);
    history.replaceState(null,'',url.href);
  } catch {}
};
let preferred;
try{preferred=localStorage.getItem('pm-lang')}catch{}
const query=new URLSearchParams(location.search);
changeLanguage(query.get('lang')||preferred||'en');
