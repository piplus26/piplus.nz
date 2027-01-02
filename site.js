// Menu, topic boxes, "done" ticks, topic search and the numeracy countdown. Every page still works without it.
document.documentElement.classList.add('js');
addEventListener('DOMContentLoaded',()=>{
const $=(s,r=document)=>[...r.querySelectorAll(s)];

// ---- phone menu
const nav=document.querySelector('nav.primary'),mb=document.querySelector('.menu-btn');
if(nav&&mb){
  const set=o=>{nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o)};
  mb.onclick=()=>set(!nav.classList.contains('open'));
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){set(false);mb.focus()}});
}

// ---- a link such as junior-maths.html#fractions opens that box
function openHash(){
  const d=location.hash.length>1&&document.getElementById(location.hash.slice(1));
  if(d&&d.tagName==='DETAILS'){d.open=true;d.scrollIntoView()}
}
openHash();addEventListener('hashchange',openHash);

// ---- ticks: kept only in this browser
const KEY='piplus-done';
let done;try{done=new Set(JSON.parse(localStorage.getItem(KEY)||'[]'))}catch{done=new Set()}
function count(){
  $('[data-slugs]').forEach(e=>{
    const s=e.dataset.slugs.split(' '),n=s.filter(x=>done.has(x)).length,o=e.querySelector('.n');
    o.dataset.all=o.dataset.all||o.textContent;
    o.textContent=n===0?o.dataset.all:n===s.length?`All ${n} done. Ka pai!`:`${n} of ${s.length} done`;
  });
}
$('.lesson[data-slug]').forEach(l=>{
  const k=l.dataset.slug,b=document.createElement('button'),name=l.querySelector('b').textContent+', '+l.querySelector('a>span:not(.glyph)').textContent;
  b.type='button';b.className='tick';
  const show=()=>{const on=done.has(k);b.setAttribute('aria-pressed',on);b.innerHTML='';b.append(on?'Done':'Tick when done');const s=document.createElement('span');s.className='sr';s.textContent=': '+name;b.append(s)};
  b.onclick=()=>{done.has(k)?done.delete(k):done.add(k);try{localStorage.setItem(KEY,JSON.stringify([...done]))}catch{}show();count()};
  show();l.append(b);
});
count();

// ---- search on a topic page
const f=document.querySelector('.find');
if(f&&document.querySelector('.topic')){
  f.hidden=false;
  const inp=f.querySelector('input'),msg=f.querySelector('.msg');
  const was=$('.topic').map(t=>t.open);
  inp.oninput=()=>{
    const q=inp.value.trim().toLowerCase();let hits=0;
    $('.topic').forEach((t,i)=>{
      const all=t.querySelector('h2').textContent.toLowerCase().includes(q);let n=0;
      $('.lesson',t).forEach(l=>{const ok=!q||all||l.querySelector('a').textContent.toLowerCase().includes(q);l.hidden=!ok;n+=ok});
      t.hidden=!n;t.open=q?n>0:was[i];hits+=n;
    });
    const soon=q?$('.soon li').filter(l=>l.textContent.toLowerCase().includes(q)).map(l=>l.textContent):[];
    msg.textContent=!q?'':hits?`${hits} ${hits===1?'lesson':'lessons'} found`:soon.length?`Coming soon: ${soon.join(', ')}`:'No lesson on that yet. Try another word, such as “fractions”.';
  };
}

// ---- countdown to the numeracy assessment. Dates are from NZQA's 2027 assessment specification for 32406.
const EXAMS=[['2027-05-10','2027-05-21'],['2027-09-06','2027-09-17']];
$('.count').forEach(c=>{
  const day=s=>{const[y,m,d]=s.split('-');return new Date(y,m-1,d)},now=new Date();now.setHours(0,0,0,0);
  const x=EXAMS.find(e=>day(e[1])>=now);if(!x)return;
  const n=Math.round((day(x[0])-now)/864e5),fmt=d=>day(d).toLocaleDateString('en-NZ',{day:'numeric',month:'long'});
  const b=document.createElement('b');b.textContent=n>0?`${n} ${n===1?'day':'days'} to go`:'On now';
  c.textContent='';c.append(b,` until the next numeracy assessments: ${fmt(x[0])} to ${fmt(x[1])}. Your school picks the day.`);
  if(n<=0)c.lastChild.textContent=`: numeracy assessments run until ${fmt(x[1])}. Your school picks the day.`;
  c.hidden=false;
});
});
