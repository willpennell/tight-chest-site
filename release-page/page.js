/* Shared by the private release pages. Nothing about a release is in this site: it all comes from the
   Google script after the password is checked. */
{
let SETTINGS=null,PLAN=false,SHEET='';
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';'),yes=v=>/^(true|yes)$/i.test(v),url=u=>String(u||'').startsWith('https:')?u:'';
const date=s=>{const m=String(s||'').match(/^(\d{4})-(\d\d)-(\d\d)/);return m?new Date(+m[1],m[2]-1,+m[3]):null};
const gap=(a,b)=>Math.round((Date.UTC(a.getFullYear(),a.getMonth(),a.getDate())-Date.UTC(b.getFullYear(),b.getMonth(),b.getDate()))/864e5),sh=d=>d?d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}):'',lg=d=>d?d.toLocaleDateString('en-GB',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):'';
const st=(done,d)=>done?'done':d&&gap(d,new Date())<0?'over':'todo',by=(a,b)=>(a.d?+a.d:Infinity)===(b.d?+b.d:Infinity)?0:(a.d?+a.d:Infinity)-(b.d?+b.d:Infinity);
const root=document.documentElement.style;
function look(){
 root.setProperty('--bg',SETTINGS.ground);$('art').style.objectPosition=SETTINGS.position;
 const n=parseInt(SETTINGS.ground.slice(1),16),l=.299*(n>>16)+.587*(n>>8&255)+.114*(n&255);
 if(l<128){root.setProperty('--ink','#f6f3f0');root.setProperty('--late','#ffc2b0')}
}
let D=null,owner='';
const parse=R=>{const h=R[0],o={};h.forEach((k,i)=>{const[g,f]=k.split('.');if(!f)return;R.slice(1).forEach((r,j)=>{const v=r[i]??'';((o[g]??=[])[j]??={})[f]=v})});for(const g in o)o[g]=o[g].filter(x=>Object.values(x).some(v=>v!==''));return o};
function render(){
 const r=D.release?.[0]||{},rd=date(r.date),n=rd?gap(rd,new Date()):null,tl=(D.timeline||[]).map(t=>({...t,d:date(t.due),s:st(/^done$/i.test(t.status),date(t.due))})).sort(by);
 const ed='https://docs.google.com/spreadsheets/d/'+SHEET+'/edit';
 $('intro').innerHTML=`<h1>${esc(r.title||'Title to come')}</h1><p>${[r.artist,r.id].filter(Boolean).map(esc).join(', ')}</p>${n===null?`<p>${PLAN?'Release date to be set':'The release plan is coming soon.'}</p>`:`<div class="num">${Math.abs(n)}</div><p>${n>0?(n===1?'day until':'days until'):n===0?'days. Out today,':(n===-1?'day since':'days since')} ${esc(lg(rd))}${/prov/i.test(r.datestatus)?' (provisional)':''}</p>`}<ol>${(D.tracks||[]).map(t=>`<li>${esc(t.title)}${t.length?` <span class="tag">${esc(t.length)}</span>`:''}</li>`).join('')}</ol><div class="row">${url(r.bandcamp)?`<a class="btn main" href="${esc(r.bandcamp)}">Bandcamp</a>`:''}${PLAN?`<a class="btn ${url(r.bandcamp)?'':'main'}" href="${ed}">Update the sheet</a>`:''}</div>`;
 const ne=(D.needs||[]).map(x=>({...x,d:date(x.due),s:st(yes(x.done),date(x.due))})),left=ne.filter(x=>x.s!=='done').length;
 $('nh').textContent=left?`${left} thing${left>1?'s':''} we need from you`:'We have everything we need from you';
 $('needs').innerHTML=ne.map(x=>`<li><i class="box ${x.s}"></i><span><b>${esc(x.item)}</b><br><span class="tag">${esc(x.details)}</span></span><span class="${x.s==='over'?'late':''}">${x.s==='done'?'Got it':sh(x.d)}</span></li>`).join('');
 $('who').innerHTML=[['','Everyone'],['Artist','You'],['Label','Tight Chest']].map(([v,t])=>`<button type="button" data-o="${v}" aria-pressed="${v===owner}">${t}</button>`).join('');
 $('tasks').innerHTML=tl.filter(t=>!owner||t.owner===owner||t.owner==='Both').map(t=>`<li class="${t.s==='done'?'d':''}"><i class="box ${t.s}"></i><span class="${t.s==='over'?'late':''}">${sh(t.d)}</span><span>${esc(t.task)}<br><span class="tag">${esc(t.area)}</span></span></li>`).join('');
 const dj=D.promo||[],pl=dj.filter(x=>yes(x.played)).length,su=dj.filter(x=>/support/i.test(x.reply)).length;
 $('counts').innerHTML=dj.length?[[dj.length,'sent it'],[su,'supporting'],[pl,'played it']].map(x=>`<div><div class="num">${x[0]}</div>${x[1]}</div>`).join(''):'<p>Promos have not gone out yet. DJs and their feedback will show here as they come in.</p>';
 $('djs').innerHTML=[...dj].sort((a,b)=>yes(b.played)-yes(a.played)).map(x=>`<li><span><b>${esc(x.dj)}</b><br><span class="tag">${yes(x.played)?'Played'+(x.where?', '+esc(x.where):''):esc(x.reply||'No reply yet')}</span></span><span>${esc(x.feedback)}</span></li>`).join('');
 $('plan').innerHTML=(D.plan||[]).map(x=>({...x,d:date(x.date)})).sort(by).map(x=>`<li><i class="box ${st(/^done$/i.test(x.status),x.d)}"></i><span>${url(x.link)?`<a style="color:inherit" href="${esc(x.link)}">${esc(x.what)}</a>`:esc(x.what)}<br><span class="tag">${esc(x.channel)}</span></span><span>${sh(x.d)}</span></li>`).join('');
 $('bc').innerHTML=tl.filter(t=>t.area==='Bandcamp').map(t=>`<li><i class="box ${t.s}"></i><span>${esc(t.task)}</span><span>${sh(t.d)}</span></li>`).join('');
 const bi=D.bandcamp?.[0]||{};$('bcd').innerHTML=[['Price',bi.price],['Pre-order track',bi.track],['Description',bi.description],['Credits',bi.credits],['Tags',bi.tags]].filter(y=>y[1]).map(y=>`<div><dt>${y[0]}</dt><dd>${esc(y[1])}</dd></div>`).join('');
 const x=D.radio?.[0]||{},dl=[['Show',x.show],['Goes out',sh(date(x.date))],['Mix due',sh(date(x.mixdue))],['Length',x.length||'To be agreed'],['Format',x.format],['We will chat about',x.points],['Tracklist',x.tracklist]].filter(y=>y[1]);
 $('radio').innerHTML=`<dl>${dl.map(y=>`<div><dt>${y[0]}</dt><dd>${esc(y[1])}</dd></div>`).join('')}</dl>${url(x.recording)?`<a class="btn" href="${esc(x.recording)}">Listen back</a>`:''}`;
 $('main').hidden=!PLAN;chart(tl,rd);
}
function chart(tl,rd){
 const s=$('chart'),W=s.clientWidth||s.parentElement.clientWidth,ts=tl.filter(t=>t.d);
 if(!W||!rd||!ts.length){s.replaceChildren();s.style.height='0';return}
 const ar=[...new Set(ts.map(t=>t.area))],now=new Date(),lo=Math.min(...ts.map(t=>gap(t.d,rd)),-7),hi=Math.max(...ts.map(t=>gap(t.d,rd)),7),L=W<560?88:124,rh=W<560?32:40,top=30,H=top+ar.length*rh+8,X=d=>L+14+(d-lo)/(hi-lo)*(W-L-40),x0=X(0),rays=SETTINGS.lines==='rays',fy=top+ar.length*rh*.62;let g='';
 for(let d=Math.ceil(lo/28)*28;d<=hi;d+=28)if(d)g+=`<text x="${X(d)}" y="16" text-anchor="middle">${d<0?'':'+'}${d/7} wks</text>`;
 g+=`<text x="${x0}" y="16" text-anchor="middle" font-weight="700">Out</text>`;
 const nx=gap(now,rd);if(nx>=lo&&nx<=hi)g+=`<line x1="${X(nx)}" x2="${X(nx)}" y1="24" y2="${H}" stroke="var(--ink)" stroke-dasharray="2 5"/><text x="${X(nx)+5}" y="${H-1}" style="font-size:13px">Today</text>`;
 if(!rays)g+=`<line x1="${x0}" x2="${x0}" y1="22" y2="${H}" stroke="var(--ink)" stroke-width="3"/>`;
 ar.forEach((a,i)=>g+=`<text x="0" y="${top+i*rh+rh/2+5}" font-weight="500">${esc(a)}</text>`);
 ts.forEach((t,i)=>{const x=X(gap(t.d,rd)),y=top+ar.indexOf(t.area)*rh+rh/2,c=t.s==='over'?'var(--late)':'var(--ink)',f=t.s==='done'?c:'var(--bg)',tt=`<title>${esc(t.task)}, ${sh(t.d)}</title>`;
  if(rays){const m=(x+x0)/2,k=((i*37)%9-4)*1.5;g+=`<path d="M${x} ${y}L${m} ${(y+fy)/2+k}L${x0} ${fy}" fill="none" stroke="${c}" stroke-width="1.3"/>`;t.m=`<circle cx="${x}" cy="${y}" r="6.5" fill="${f}" stroke="${c}" stroke-width="1.8">${tt}</circle>`}
  else{const w=W<560?17:26,h=rh*.6;t.m=[2,1,0].map(q=>`<rect x="${x-w/2+q*4}" y="${y-h/2-q*3}" width="${w}" height="${h}" fill="${q?'none':f}" stroke="${c}" stroke-width="1.3" transform="rotate(${q*.7} ${x} ${y})">${tt}</rect>`).join('')}});
 g+=ts.map(t=>t.m).join('');if(rays)g+=`<circle cx="${x0}" cy="${fy}" r="9" fill="var(--ink)"/>`;
 s.setAttribute('viewBox',`0 0 ${W} ${H}`);s.style.height=H+'px';s.innerHTML=g;
}
let lw=0;new ResizeObserver(()=>{const w=$('chart').parentElement.clientWidth;if(w!==lw){lw=w;if(D)render()}}).observe($('chart').parentElement);
document.addEventListener('click',e=>{const b=e.target.closest('button[data-o]');if(b){owner=b.dataset.o;render()}});
const note=t=>$('note').innerHTML=t?`<div class="wrap">${esc(t)}</div>`:'';
const REL=document.body.dataset.release,KEY='tc-'+REL,API=window.TC_SCRIPT_URL||'';
const mem={get(){try{return localStorage.getItem(KEY)||''}catch{return ''}},set(v){try{v?localStorage.setItem(KEY,v):localStorage.removeItem(KEY)}catch{}}};
const SAY={wrong:'That password is not right.',wait:'Too many wrong tries. Please wait 10 minutes and try again.',login:'Please enter the password again.',setup:'This page is not set up yet.',error:'Something went wrong. Please try again.'};
let token=mem.get(),turn=0;
/* Sent as plain text so the browser does not ask Google for extra permission first. */
async function ask(body){
 const r=await fetch(API,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify({release:REL,...body}),credentials:'omit',signal:AbortSignal.timeout(45000)});
 return r.json();
}
function lock(msg){
 turn++;token='';mem.set('');D=null;SETTINGS=null;PLAN=false;SHEET='';document.title='Tight Chest Records';root.removeProperty('--bg');root.removeProperty('--ink');root.removeProperty('--late');
 $('art').removeAttribute('src');for(const i of['intro','needs','who','tasks','counts','djs','plan','bc','bcd','radio','chart','note','fresh'])$(i).replaceChildren();
 $('page').hidden=$('main').hidden=true;$('login').hidden=false;$('say').textContent=msg||'';
}
function show(a){
 if(!a.rows?.[0]?.includes('release.id'))throw Error('feed');
 PLAN=!!a.plan;SHEET=a.sheetId||'';token=a.token;mem.set(token);
 if(a.look){SETTINGS=a.look;look();$('art').src=a.art;document.title=SETTINGS.name+' | Tight Chest'}
 $('login').hidden=true;$('page').hidden=false;$('pw').value='';
 D=parse(a.rows);note('');$('fresh').textContent='Live from the shared sheet, checked '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'});render();
}
async function refresh(){
 const mine=turn;
 try{const a=await ask({token,first:!SETTINGS});if(mine!==turn)return;if(a.ok)show(a);else if(a.why==='login')lock(SAY.login);else throw Error(a.why)}
 catch{if(mine!==turn)return;if(D)note('Could not refresh just now. This is the last version that loaded.');else{$('login').hidden=false;$('say').textContent='The plan did not load. Please reload the page.'}}
}
$('form').addEventListener('submit',async e=>{
 e.preventDefault();const b=$('go');b.disabled=true;b.textContent='Opening...';$('say').textContent='';
 try{const a=await ask({password:$('pw').value,first:true});if(a.ok)show(a);else{$('say').textContent=SAY[a.why]||SAY.error;$('pw').select()}}
 catch{$('say').textContent=SAY.error}
 b.disabled=false;b.textContent='Open';
});
$('out').addEventListener('click',()=>lock());
if(location.protocol==='http:'&&!/^(localhost|127\.0\.0\.1)$/.test(location.hostname))location.replace('https:'+location.href.slice(5));
else if(!API){$('login').hidden=false;$('go').disabled=true;$('say').textContent=SAY.setup}
else if(token)refresh();else $('login').hidden=false;
setInterval(()=>{if(D&&!document.hidden)refresh()},180000);
}
