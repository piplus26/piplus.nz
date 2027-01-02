// Home page: the pizza, the topic search and the 5-question check. Nothing here is saved or sent.
{
const $=s=>document.querySelector(s),rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),pick=a=>a[rnd(0,a.length-1)];
const gcd=(a,b)=>b?gcd(b,a%b):a;
const fr=(a,b)=>`<span class="fx"><span>${a}</span><span class="sr">/</span><span>${b}</span></span>`;
const low=(a,b)=>{const g=gcd(a,b);return fr(a/g,b/g)};

// ---- pizza
let n=8,k=3,ci=0,won=false,halfN=0;
const C=[
  ['Make exactly one half.',()=>2*k===n],
  ['Make one half again, with a different number of slices.',()=>2*k===n&&n!==halfN],
  ['Make 75%.',()=>4*k===3*n],
  ['Make 0.2.',()=>5*k===n],
  ['Make two thirds using 12 slices.',()=>n===12&&k===8],
];
const P=(r,a)=>`${(100+r*Math.sin(a)).toFixed(2)} ${(100-r*Math.cos(a)).toFixed(2)}`;
function pizza(){
  const t=2*Math.PI/n;let h='<circle cx="100" cy="100" r="96" class="crust"/>';
  for(let i=0;i<n;i++){
    const a=i*t,m=a+t/2;
    h+=`<g data-i="${i}" class="${i<k?'on':''}"><path d="M100 100L${P(86,a)}A86 86 0 ${n<2?1:0} 1 ${P(86,a+t)}Z"/>${i<k?`<circle cx="${P(62,m).split(' ')[0]}" cy="${P(62,m).split(' ')[1]}" r="${Math.min(8,40/n+3)}"/><circle cx="${P(36,m).split(' ')[0]}" cy="${P(36,m).split(' ')[1]}" r="${Math.min(6,24/n+2)}"/>`:''}</g>`;
  }
  const v=$('#pz');v.innerHTML=h;v.setAttribute('aria-label',`A pizza cut into ${n} equal slices, with ${k} on your plate`);
  const d=k/n,r=+d.toFixed(3),p=+(d*100).toFixed(1),eq=x=>Math.abs(x-d)<1e-9?'=':'≈';
  $('#pz-f').innerHTML=fr(k,n)+(gcd(k,n)>1&&k?` = ${k===n?'1':low(k,n)}`:'');
  $('#pz-d').textContent=`${eq(r)} ${r}`;$('#pz-p').textContent=`${eq(p/100)} ${p}%`;
  $('#pz-n').textContent=n;$('#pz-k').textContent=k;
  $('#n-').disabled=n<=2;$('#n\\+').disabled=n>=12;$('#k-').disabled=k<=0;$('#k\\+').disabled=k>=n;
  if(!won&&ci<C.length&&C[ci][1]()){
    won=true;if(ci===0)halfN=n;
    $('#ch').innerHTML=ci===C.length-1?'<b>Ka pai! You finished all 5 challenges.</b> <a href="junior-maths.html#fractions">Try a fractions lesson</a>':`<b>Yes! ${fr(k,n)} is right.</b> `;
    if(ci<C.length-1){const b=document.createElement('button');b.type='button';b.className='btn';b.textContent='Next challenge';b.onclick=()=>{ci++;won=false;ask();$('#pz-box').focus({preventScroll:true})};$('#ch').append(b)}
  }
}
function ask(){$('#ch').innerHTML=`<b>Challenge ${ci+1} of ${C.length}:</b> ${C[ci][0]}`}
$('#n-').onclick=()=>{n--;k=Math.min(k,n);pizza()};$('#n\\+').onclick=()=>{n++;pizza()};
$('#k-').onclick=()=>{k--;pizza()};$('#k\\+').onclick=()=>{k++;pizza()};
$('#pz').onclick=e=>{const g=e.target.closest('g');if(!g)return;const i=+g.dataset.i;k=i<k?i:i+1;pizza()};
ask();pizza();$('#pz-box').hidden=false;

// ---- search every topic
const inp=$('#q'),res=$('#found');$('.find').hidden=false;
const add=(h,t)=>{const e=document.createElement('li');if(h){const a=document.createElement('a');a.href=h;a.textContent=t;e.append(a)}else e.textContent=t;res.append(e)};
inp.oninput=()=>{
  const q=inp.value.trim().toLowerCase();res.innerHTML='';if(!q){$('#msg').textContent='';return}
  const hit=LESSONS.filter(l=>(l.title+' '+l.about+' '+l.topic).toLowerCase().includes(q)),soon=SOON.filter(s=>s.toLowerCase().includes(q));
  hit.slice(0,8).forEach(l=>add(l.url,`${l.title}: ${l.about}`));soon.slice(0,4).forEach(s=>add('',`${s} (coming soon)`));
  $('#msg').textContent=hit.length?`${hit.length} ${hit.length===1?'lesson':'lessons'} found`:soon.length?'We’re still making that one.':'No lesson on that yet. Try another word, such as “fractions”.';
};

// ---- 5-question check. Wrong choices are the usual mistakes.
const num=x=>x.toLocaleString('en-NZ');
const four=(right,bad)=>{const o=[right];for(const b of bad)if(o.length<4&&!o.includes(b))o.push(b);return o};
const Q=[
  ()=>{let ds=[];while(ds.length<5){const d=rnd(1,9);if(!ds.includes(d))ds.push(d)}
    const p=rnd(2,3),d=ds[4-p],v=d*10**p;
    return{slug:'digit-value',q:`In <b>${num(+ds.join(''))}</b>, what is the <b>${d}</b> worth?`,o:four(num(v),[num(d),num(v*10),num(v/10)]),
      why:`The ${d} is in the ${p===2?'hundreds':'thousands'} place, so it is worth ${d} × ${num(10**p)} = ${num(v)}.`}},
  ()=>{const a=rnd(2,8),b=rnd(3,8),up=Math.random()<.5,c=up?rnd(b,9):rnd(1,b-1),d=rnd(1,9),x=`${a}.${b}`,y=`${a}.${c}${d}`,r=+x>+y?x:y;
    return{slug:'decimals',q:`Which number is bigger, <b>${x}</b> or <b>${y}</b>?`,o:four(r,[r===x?y:x,'They are the same']),
      why:`Write both with two decimal places: ${x}0 and ${y}. ${r===x?x+'0':y} is bigger.`}},
  ()=>{let a,b,c,o;do{a=rnd(2,9);b=rnd(2,6);c=rnd(2,6);o=four(a+b*c,[(a+b)*c,a+b+c,a*b+c])}while(o.length<4);
    return{slug:'bedmas',q:`What is <b>${a} + ${b} × ${c}</b>?`,o,why:`Multiply first: ${b} × ${c} = ${b*c}. Then add: ${a} + ${b*c} = ${a+b*c}.`}},
  ()=>{const[a,b]=pick([[2,4],[2,3],[3,6],[2,5],[3,4],[2,6]]),m=a*b/gcd(a,b),t=m/a+m/b;
    return{slug:'fractions-add-subtract-different',q:`What is ${fr(1,a)} + ${fr(1,b)}?`,o:four(low(t,m),[fr(2,a+b),fr(1,a+b),fr(2,a*b)]),
      why:`Use the same denominator: ${fr(m/a,m)} + ${fr(m/b,m)} = ${fr(t,m)}${gcd(t,m)>1?' = '+low(t,m):''}.`}},
  ()=>{const[m,d]=pick([[2,3],[3,4],[2,5],[3,5],[4,5]]),u=rnd(3,9),A=d*u;
    return{slug:'fractions-of-amounts',q:`What is ${fr(m,d)} of <b>${A}</b>?`,o:four(m*u,[u,A-m*u,A-d,m*u+d,m*u+u]),
      why:`Divide by ${d}: ${A} ÷ ${d} = ${u}. Then times by ${m}: ${u} × ${m} = ${m*u}.`}},
];
const box=$('#check');let qs,i,miss;
const put=h=>{box.innerHTML=h};
function start(){qs=Q.map(f=>f());i=0;miss=[];show()}
function show(){
  const q=qs[i],o=q.o.map((t,j)=>({t,ok:j===0})).sort(()=>Math.random()-.5);
  put(`<p class="step">Question ${i+1} of 5</p><div class="bar"><i style="width:${i*20}%"></i></div><h3 tabindex="-1">${q.q}</h3><div class="ans"></div><div class="fb" role="status"></div>`);
  o.forEach(c=>{const b=document.createElement('button');b.type='button';b.innerHTML=c.t;b.dataset.ok=c.ok?1:'';b.onclick=()=>mark(b);box.querySelector('.ans').append(b)});
  if(i)box.querySelector('h3').focus({preventScroll:true});
}
function mark(b){
  const q=qs[i],ok=!!b.dataset.ok;if(!ok)miss.push(q.slug);
  box.querySelectorAll('.ans button').forEach(x=>{x.disabled=true;if(x.dataset.ok)x.className='ok'});if(!ok)b.className='no';
  const fb=box.querySelector('.fb');fb.innerHTML=`<p><b class="${ok?'ok':'no'}">${ok?'Correct.':'Not quite.'}</b> ${q.why}</p>`;
  const nx=document.createElement('button');nx.type='button';nx.className='btn solid';nx.textContent=i<4?'Next question':'See where to start';nx.onclick=()=>{i++;i<5?show():end()};fb.append(nx);
}
function end(){
  const L=miss.map(s=>LESSONS.find(l=>l.slug===s)).filter(Boolean);
  put(`<h3 tabindex="-1">You got ${5-miss.length} out of 5.</h3><p>${L.length?'Start with '+(L.length>1?'these lessons':'this lesson')+'. Each one shows you how, step by step.':'Ka pai! You’re ready for something harder.'}</p><ul class="next"></ul><button type="button" class="btn" id="again">Try 5 new questions</button>`);
  const go=L.length?L:LESSONS.filter(l=>['fractions-divide','fractions-to-decimals-by-hand'].includes(l.slug));
  go.forEach(l=>{const li=document.createElement('li'),a=document.createElement('a');a.className='btn solid';a.href=l.url;a.textContent=l.about&&/Adding/.test(l.title)?`${l.title} (${l.about.toLowerCase()})`:l.title;li.append(a);box.querySelector('.next').append(li)});
  $('#again').onclick=start;box.querySelector('h3').focus({preventScroll:true});
}
$('#go').onclick=()=>{start();box.querySelector('h3').focus({preventScroll:true})};$('#check-sec').hidden=false;
}
