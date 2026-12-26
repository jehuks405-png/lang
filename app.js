{
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='lang-6m';
let st={ja:[],en:[],m:[],lang:'ja',unit:{ja:1,en:1},hk:false,hy:false,hh:false,slow:false,dd:{},day:{},bad:{ja:[],en:[]},sh:0,tw:'d'};
try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');st={...st,...o,unit:{...st.unit,...(o.unit||{})},bad:{...st.bad,...(o.bad||{})}}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
let mt;const msg=t=>{$('msg').textContent=t;$('msg').hidden=false;clearTimeout(mt);mt=setTimeout(()=>$('msg').hidden=true,4600)};
const NM={ja:'일본어',en:'영어'},LT={ja:'J',en:'E'};
const no=(l,n)=>`<span class="no ${l}"><small>${LT[l]}</small>${n}</span>`;
/* 소리: 교재에 넣어 둔 음성을 먼저 틀고, 못 불러오면 기기 음성으로 읽는다 */
const HS=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const au=new Audio();au.preload='auto';au.preservesPitch=au.webkitPreservesPitch=true;
let AX=null,LD={},WT={},NO=0,url='',cbtn=null;
const IXP=fetch('sound.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(J=>{SB=J;const X=J.x;AX=new Map();for(const p in X){let o=0;const a=X[p];for(let i=0;i<a.length;i+=2){const c={p,o,n:a[i+1]};AX.has(a[i])?AX.get(a[i]).push(c):AX.set(a[i],[c]);o+=a[i+1]}}warm()}).catch(()=>{AX=AX||null});
let SB=null;const BW={};
const bun=i=>BW[i]||(BW[i]=fetch(SB.f[i]).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).catch(e=>{delete BW[i];throw e}));
const load=p=>LD[p]?Promise.resolve(LD[p]):WT[p]||(WT[p]=bun(SB.m[p][0]).then(b=>{delete WT[p];return LD[p]=b.slice(SB.m[p][1],SB.m[p][1]+SB.m[p][2])},e=>{delete WT[p];throw e}));
const here=()=>st.lang+st.unit[st.lang];
const warm=()=>{if(!AX||(navigator.connection&&navigator.connection.saveData))return;const h=here(),S=new Set();AX.forEach(a=>a.forEach(c=>{if(c.p.split('-')[0]==h)S.add(c.p)}));[...S].reduce((q,p)=>q.then(()=>here()==h&&load(p)),Promise.resolve()).catch(()=>{})};
const clipOf=(t,l,v)=>{if(!AX)return null;const k=t.trim().replace(/ \/ /g,', ');for(const w of[v,'f','m']){const a=AX.get(HS(l+w+'|'+k));if(a)return a.find(c=>LD[c.p])||a.find(c=>c.p.split('-')[0]==here())||a[0]}return null};
const hush=()=>{NO++;au.pause();if(SS)SS.cancel();if(cbtn)cbtn.classList.remove('on');cbtn=null};
const QUIET=(()=>{const n=800,b=new DataView(new ArrayBuffer(44+n)),w=(o,s)=>[...s].forEach((c,i)=>b.setUint8(o+i,c.charCodeAt(0)));w(0,'RIFF');b.setUint32(4,36+n,true);w(8,'WAVEfmt ');b.setUint32(16,16,true);b.setUint16(20,1,true);b.setUint16(22,1,true);b.setUint32(24,8000,true);b.setUint32(28,8000,true);b.setUint16(32,1,true);b.setUint16(34,8,true);w(36,'data');b.setUint32(40,n,true);for(let i=0;i<n;i++)b.setUint8(44+i,128);return URL.createObjectURL(new Blob([b],{type:'audio/wav'}))})();
const LOST='소리를 못 불러왔어. 인터넷 연결을 확인하고 새로고침해 봐.';
function fire(c,id,t,l){
 if(url)URL.revokeObjectURL(url);url=URL.createObjectURL(new Blob([LD[c.p].slice(c.o,c.o+c.n)],{type:'audio/mpeg'}));
 au.onended=()=>{if(id==NO)hush()};au.src=url;au.defaultPlaybackRate=au.playbackRate=st.slow?.65:1;
 au.play().catch(e=>{if(id!=NO||e.name=='AbortError')return;if(e.name=='NotAllowedError'){hush();msg('소리가 준비됐어. 한 번 더 눌러.')}else tts(t,l,id)})}
async function say(t,l,btn,v){
 const on=btn&&btn.classList.contains('on');hush();if(on)return;const id=NO;if(btn){btn.classList.add('on');cbtn=btn}
 let c=clipOf(t,l,v||'f');if(c&&LD[c.p])return fire(c,id,t,l);
 au.onended=null;au.src=QUIET;au.play().catch(()=>{});
 try{if(!AX){await IXP;c=clipOf(t,l,v||'f')}if(c)await load(c.p)}catch(e){c=null}
 if(id!=NO)return;c?fire(c,id,t,l):tts(t,l,id)}
const SS=window.speechSynthesis;let voices=[];
const lv=()=>{try{voices=SS?SS.getVoices():[]}catch(e){voices=[]}};lv();if(SS&&SS.addEventListener)SS.addEventListener('voiceschanged',lv);
const clean=(t,l)=>t.replace(/〇〇/g,l=='ja'?'キム':'').replace(/[~〜]/g,' ').replace(/\s*\([^)]*\)/g,' ').trim();
function tts(t,l,id){
 lv();const vs=voices.filter(v=>v.lang.replace('_','-').toLowerCase().startsWith(l)),end=m=>{if(id==NO){hush();if(m)msg(m)}};
 if(!SS||!window.SpeechSynthesisUtterance||!vs.length)return end(LOST);
 const u=new SpeechSynthesisUtterance(clean(t,l));u.lang=l=='ja'?'ja-JP':'en-US';u.voice=vs.find(v=>v.lang.replace('_','-')==u.lang)||vs[0];u.rate=st.slow?.6:.92;
 u.onend=()=>end();u.onerror=e=>{if(e.error!='canceled'&&e.error!='interrupted')end(LOST)};SS.speak(u)}
const IC='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 7.5v5h3.2L11 16.6V3.4L6.2 7.5zM13.2 6.6a4.4 4.4 0 010 6.8l1 1.2a6 6 0 000-9.2z"/></svg>';
const play=(t,l,v)=>`<button class="say" data-say="${esc(t)}" data-l="${l}"${v?` data-v="${v}"`:''} aria-label="듣기: ${esc(t.slice(0,40))}">${IC}</button>`;
/* 글자 묶음: 히라가나, 원문, 한글 발음, 뜻 */
const D=(c,t,l)=>t?`<div class="${c}"${l?` lang="${l}"`:''}>${esc(t)}</div>`:'';
const wd=(s,y,h,k,l,lb='')=>(lb?`<span class="lb">${esc(lb)}</span>`:'')+D('yo',y,'ja')+D('sr',s,l)+D('hg',h)+D('ko',k);
const ls=(inner,s,l,c='',v)=>`<div class="ls ${c}"><div class="op1">${inner}</div>${play(s,l,v)}</div>`;
const line=(r,l)=>ls(wd(r[0],r[1],r[4],r[2],l,r[3]),r[0],l);
const rb=t=>esc(t).replace(/\{([^|}]+)\|([^}]*)\}/g,'<ruby lang="ja">$1<rt>$2</rt></ruby>');
const cell=(s,y,h,k,l)=>`<button class="cell" data-say="${esc(s)}" data-l="${l}">${wd(s,y,h,k,l)}</button>`;
/* 그림과 시험 문항: 질문만 보이고 나머지는 눌러야 열린다 */
let PIC={};const pic=id=>id?`<div class="pic" data-pic="${id}" role="img" aria-label="문제 그림. 설명은 도움말에 있어.">${PIC[id]||''}</div>`:'';
const PICP=fetch('pics.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(X=>{PIC=X;document.querySelectorAll('[data-pic]').forEach(e=>e.innerHTML=X[e.dataset.pic]||'')}).catch(()=>msg('그림을 못 불러왔어. 새로고침해 봐.'));
const more=(t,h)=>h?`<details class="mo"><summary>${t}</summary><div>${h}</div></details>`:'';
const exam=(o,l)=>`<article class="xm">${o.n?`<b class="xn">${esc(o.n)}</b>`:''}${o.p&&o.p.length>1?`<div class="p4">${o.p.map(pic).join('')}</div>`:pic((o.p||[])[0])}${o.sc?`<p class="qq">${esc(o.sc)}</p>`:`<div class="ls" style="border:0;padding:0"><p class="qq" lang="${l}">${esc(o.q[0])}</p>${play(o.q[0],l)}</div>`}
${more(o.sc||l=='en'?'도움말':'읽는 법과 뜻',(o.q?D('yo',o.q[1]!=o.q[0]?o.q[1]:'','ja')+D('hg',o.q[3])+D('ko',o.q[2]):'')+(o.h?`<p class="yo">${esc(o.h)}</p>`:''))}${o.a?more('예시 답',ls(wd(o.a[0],o.a[1],o.a[3],o.a[2],l),o.a[0],l)):''}</article>`;
const R={
 lines:(b,l)=>b.x==2?`<div class="xs">${b.r.map((r,i)=>exam({n:i+1,p:[b.p[i]],sc:r[3],a:[r[0],r[1],r[2],r[4]]},l)).join('')}</div>`:b.x==3?`<div class="xs">${b.r.map((r,i)=>{const a=b.a&&b.a[i+1],d=l=='en'?r[3].split(' · ')[1]:(/\((.*)\)/.exec(r[3])||[])[1];return exam({n:i+1,p:b.p?[b.p[i]]:[],q:[r[0],r[1],r[2],r[4]],a:a&&[a[0],a[1],a[2],a[4]],h:d?(l=='en'?d:i<8?'그림: '+d:'말하는 사람: '+d):''},l)}).join('')}</div>`:`<div class="two">${b.r.map(r=>line(r,l)).join('')}</div>`,
 ex:(b,l)=>`<div class="two">${b.r.map(r=>ls(D('sr',r[0],l)+D('ko',r[1])+D('e2',r[2],l)+D('ko',r[3]),r[2],l,'ex')).join('')}</div>`,
 talk:(b,l)=>`<div class="talk">${b.r.map(r=>`<div class="tk ${r[0]=='B'||r[0]=='점원'?'b':''}"><div>${wd(r[1],r[2],r[4],r[3],l,/^[AB]$/.test(r[0])?'':r[0])}</div>${play(r[1],l,r[0]=='B'||r[0]=='점원'?'m':'')}</div>`).join('')}</div>`,
 fix:(b,l)=>`<div class="fx">${b.r.map(r=>`<div><s lang="${l}">${esc(r[0])}</s><b lang="${l}">${esc(r[1])}</b><p>${esc(r[2])}</p></div>`).join('')}</div>`,
 qa:(b,l)=>b.x?`<div class="xs">${b.r.map((r,i)=>exam({n:i+1,p:b.p?[b.p[i]]:[],q:[r[0],r[1],b.m?b.m[i]:r[2],r[6]],a:[r[3],r[4],r[5],r[7]],h:b.m?r[2]:''},l)).join('')}</div>`:b.r.map(r=>`<div class="ans">${ls(wd(r[0],r[1],r[6],r[2],l),r[0],l)}<details><summary>예시 답</summary>${ls(wd(r[3],r[4],r[7],r[5],l),r[3],l)}</details></div>`).join(''),
 ans:(b,l)=>`<div class="ans"><div class="hd"><span>${b.h||'예시 답'}</span>${play(b.a,l)}</div>${D('sr',b.a,l)}${D('yo',b.y,'ja')}${D('hg',b.g)}${D('ko',b.m)}</div>`,
 quiz:(b,l)=>`<ol class="qz">${b.q.map((q,i)=>`<li><button aria-expanded="false" data-ans>${esc(q)}</button><div class="ls" hidden><div>${b.a[i]?wd(b.a[i][0],b.a[i][1],b.a[i][2],'',l):''}</div>${b.a[i]?play(b.a[i][0],l):''}</div></li>`).join('')}</ol>`,
 answers:b=>`<ol class="qz"><li><button aria-expanded="false" data-ans>발음과 뜻</button><div hidden style="padding:0 0 14px 22px">${esc(b.a.map(x=>x[0]).join(' / '))}</div></li></ol>`,
 reveal:(b,l)=>b.h?'':`<details><summary>${esc(b.t)}</summary>${R.lines(b,l)}</details>`,
 pair:(b,l)=>`<div class="pair">${b.r.map(r=>`<div>${cell(r[0],r[1],r[6],r[2],l)}${cell(r[3],r[4],r[7],r[5],l)}</div>`).join('')}</div>`,
 kana:b=>`<div class="kana ${b.r[0].length==3?'k3':''}">${b.r.map(r=>r.map(c=>{if(!c)return'<span></span>';const i=c.indexOf(' '),k=c.slice(0,i);return`<button data-say="${k}" data-l="ja"><span lang="ja">${k}</span><small>${esc(c.slice(i+1).replace('받침 ',''))}</small></button>`}).join('')).join('')}</div>`,
 grid:b=>`<div class="grid">${b.r.map(r=>`<button class="cell" data-say="${esc(r[1])}" data-l="ja"><b>${esc(r[0])}</b>${D('sr',r[1],'ja')}${D('hg',r[2])}</button>`).join('')}</div>`,
 table:b=>`<div class="scroll" style="margin-top:10px"><table class="w"><thead><tr>${b.h.map(h=>`<th>${rb(h)}</th>`).join('')}</tr></thead><tbody>${b.r.map(r=>`<tr>${r.map((c,i)=>`<td${/[ぁ-んァ-ヶ]/.test(c)?' lang="ja"':''}>${i?rb(c):`<b>${rb(c)}</b>`}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`,
 p:b=>`<p>${rb(b.t)}</p>`,
 tip:b=>`<div class="tip"><b>하나 더</b>${rb(b.t)}</div>`,
 defs:b=>`<dl>${b.r.map(r=>`<dt lang="ja">${rb(r[0])}</dt><dd>${rb(r[1])}</dd>`).join('')}</dl>`,
 check:b=>b.i.map((t,i)=>ck(b.id+'-'+i,t)).join('')
};
const ck=(id,t,c='')=>`<button class="ck ${c}" data-ck="${id}" aria-pressed="${st.m.includes(id)}">${esc(t)}</button>`;
const tabs=(el,items,cur,fn)=>{el.innerHTML=items.map(([v,t])=>`<button class="tab" data-v="${v}" aria-pressed="${v==cur}">${t}</button>`).join('');el.onclick=e=>{const b=e.target.closest('[data-v]');if(b)fn(b.dataset.v)}};
/* 일정 */
const DAY=864e5,now=new Date(),td=Date.UTC(now.getFullYear(),now.getMonth(),now.getDate());let T0,wk;
const setT=()=>{T0=Date.UTC(2026,11,21)+(st.sh||0)*7*DAY;wk=Math.floor((td-T0)/DAY/7)+1};setT();
const md=(t,k)=>{const d=new Date(t);return k?`${d.getUTCMonth()+1}월 ${d.getUTCDate()}일`:(d.getUTCMonth()+1)+'.'+d.getUTCDate()};
const span=i=>md(T0+i*28*DAY)+' – '+md(T0+(i*28+27)*DAY);
const MON=[['문자와 첫 문장','시간 감각','가나 92자를 3분 안에 읽고 자기소개 4문항에 각 10초로 답해','어제 한 일을 1분 동안 과거형으로 말해'],
['동사와 형용사','묘사와 비교','하루 일과를 동사 8개로 말해','사람과 장소를 각각 1분 동안 묘사해'],
['て형과 상황 회화','의견과 설득','그림 질문 4개에 각 6초 안에 답해','의견, 이유, 예시를 1분 30초로 말해'],
['의무·계획·경험','상황 대처','해야 할 일과 해 본 일을 30초 동안 이어 말해','부탁, 환불, 약속 변경을 대본 없이 해내'],
['이어 말하기','길고 정확하게','비교와 이유를 넣어 40초 동안 말해','후회와 추측을 넣은 이야기를 2분 동안 말해'],
['SJPT 실전','실전','24과 모의고사 2회를 빈 답 없이 끝내','24과 모의 인터뷰에서 질문마다 1분 이상 말해']];
const SJ=[['1부','자기소개',4,0,10],['2부','그림 보고 답하기',4,3,6],['3부','대화 완성',5,2,15],['4부','일상 화제 설명',5,15,25],['5부','의견 제시',4,30,50],['6부','상황 대응',3,30,40],['7부','그림 네 장 이어 말하기',1,30,90]];
let B={ja:[],en:[]},F={};
const wd8=i=>md(T0+i*7*DAY);
function drawNow(){
 const w=Math.min(Math.max(wk,1),24),d=Math.round((T0-td)/DAY),fl=wk<1?'D-'+d:wk>24?'예비':w+'주';
 $('nowt').textContent=wk<1?'첫 주에 할 것':wk>24?'예비 2주':'이번 주에 할 것';
 $('nowl').textContent=wk<1?`${md(T0,1)} 월요일에 시작해. ${d}일 남았어.`:wk>26?'26주가 끝났어. 막혔던 과만 다시 열어 봐.':wk>24?'밀린 과를 끝내고 모의고사와 모의 인터뷰를 다시 해.':'둘 다 일요일까지 끝내면 돼.';
 $('dday').innerHTML=[...fl].map((c,i)=>`<span class="f" style="animation-delay:${i*90}ms">${c}</span>`).join('');
 $('dep').innerHTML=['ja','en'].map((l,i)=>`<button data-go="${l}-${w}" aria-label="${NM[l]} ${w}과 열기">${no(l,w)}<span class="f" style="animation-delay:${280+i*160}ms">${esc(B[l][w-1].t)}</span><span class="opn">열기</span></button>`).join('');
 const a=st.ja.length,b=st.en.length;
 $('pg').innerHTML=`<span>48과 중 ${a+b}과 끝냄</span><div><i style="width:${a/48*100}%;background:#ff6a5f"></i><i style="width:${b/48*100}%;background:#62b4f6"></i></div>`;
 $('belt').innerHTML=`<span>${md(T0)} 출발</span><span>${md(T0+181*DAY)} 도착</span>`;
 $('shf').innerHTML=`<span>시작일 ${md(T0,1)}</span><button class="tab" data-sh="1">한 주 미루기</button>${st.sh?'<button class="tab" data-sh="-1">한 주 당기기</button>':''}`;
 drawHow()}
function drawMap(){
 const cur=Math.max(wk,1);
 $('map').innerHTML=[0,3].map(s=>`<div>${[0,1,2].map(k=>{const i=s+k,m=MON[i];return`<div class="mh"><span>${m[0]}</span><h3>${i+1}개월<small>${span(i)}</small></h3><span>${m[1]}</span></div>${[1,2,3,4].map(q=>{const n=i*4+q,f=l=>`<span class="n ${l} ${st[l].includes(n)?'d':''} ${n==cur?'w':''}"><b>${n}</b></span>`;return`<div class="st"><button class="ja" data-go="ja-${n}" aria-label="일본어 ${n}과">${`<span class="x l">${esc(B.ja[n-1].t)}</span>`}${f('ja')}</button><span class="wk">${wd8(n-1)}</span><button class="en" data-go="en-${n}" aria-label="영어 ${n}과">${f('en')}<span class="x">${esc(B.en[n-1].t)}</span></button></div>`}).join('')}<div class="tr"><h4>${i+1}개월 점검</h4>${ck('m'+i+'j',m[2],'ja')}${ck('m'+i+'e',m[3],'en')}</div>`}).join('')}${s?`<p class="lead" style="text-align:center;margin:0 auto">${md(T0+168*DAY)}부터 ${md(T0+181*DAY)}까지 예비 2주야. 밀린 과를 끝내고 모의고사를 다시 봐.</p>`:''}</div>`).join('')}
/* 공부법: 오늘 순서 */
const cu=l=>{for(let n=1;n<=24;n++)if(!st[l].includes(n))return n;return 24};
const cd=(l,n)=>{const u=B[l][n-1];if(!u||!u.s.some(s=>s.d))return 0;const d=st.dd[l+'-'+n]||[];for(let k=1;k<8;k++)if(!d.includes(k))return k;return 7};
const TW={d:['주간 근무',[[10,'j','출근길','어제 칸의 일본어 문장을 듣고 작게 따라 해.'],[10,'e','출근길','어제 칸의 영어 문장을 듣고 작게 따라 해.'],[30,'j','퇴근 후','일본어 새 칸 하나.',1],[20,'e','퇴근 후','영어 새 칸 하나.',1]]],
n:['야간 근무',[[15,'j','출근 전','어제 칸의 일본어 문장을 뜻만 보고 말해. 새 칸은 열지 마.'],[10,'e','출근 전','어제 칸의 영어 문장도 똑같이 해.'],[5,'j','출근 전','시험에서 틀렸던 것만 다시 풀어.',2]]],
o:['쉬는 날',[[60,'j','오전','일본어 새 칸 두 개. 하나 끝내고 10분 쉬어.',1],[40,'e','오후','영어 새 칸 두 개.',1],[10,'j','저녁','지난주에 한 과로 단어 시험을 봐.',3],[10,'e','저녁','지난주 녹음을 듣고 막힌 문장 세 개를 다시 말해.']]]};
function drawHow(){
 if(!B.ja[0])return;tabs($('tw'),Object.entries(TW).map(([k,v])=>[k,v[0]]),st.tw,v=>{st.tw=v;save();drawHow()});
 const R0=TW[st.tw][1],sum=k=>R0.reduce((a,r)=>a+(r[1]==k?r[0]:0),0),bt={1:l=>{const n=cu(l),d=cd(l,n);return`<button class="btn" data-go="${l}-${n}"${d?` data-d="${d}"`:''}>${n}과${d?' '+d+'일':''} 열기</button>`},2:()=>'<button class="btn" data-bad>틀렸던 것</button>',3:()=>'<button class="btn" data-jump="test">시험</button>'};
 $('td').innerHTML=R0.map(r=>{const l=r[1]=='j'?'ja':'en';return`<li class="${l}"><b>${r[0]}<small>분</small></b><div><h4>${r[2]}</h4><p>${r[3]}</p></div>${r[4]?bt[r[4]](l):''}</li>`}).join('');
 $('ts').textContent=`모두 ${sum('j')+sum('e')}분. 일본어 ${sum('j')}분, 영어 ${sum('e')}분이야.`}
/* 교재 */
const TODO=['','예문을 듣고 세 번씩 따라 해. 규칙은 그다음에 읽어.','단어를 듣고 따라 한 다음, 뜻만 보고 말해 봐.','원문을 가려 놨어. 뜻만 보고 말한 다음 칸을 눌러서 확인해.','두 역할을 번갈아 맡아 소리 내어 읽어.','예시 답을 읽고 네 얘기로 바꿔서 적어 봐.','시간을 재면서 네 답을 녹음해.','문제를 풀고, 틀린 문장은 다시 말해.'];
const secs=t=>{let m;if(m=/답 (\d+)초/.exec(t)||/각 (\d+)초/.exec(t))return+m[1];if(m=/(\d+)분(?: (\d+)초)?/.exec(t))return m[1]*60+(+m[2]||0);if(m=/(\d+)초/.exec(t))return+m[1];return 60};
const tt=s=>(s>=60?Math.floor(s/60)+'분':'')+(s%60?(s>=60?' ':'')+s%60+'초':'');
const sec=(s,l,timer)=>`<div class="sec"><h4>${esc(s.t)}${timer?`<button class="btn" data-tm="${secs(s.t)}">${tt(secs(s.t))} 재기</button>`:''}</h4>${s.b.map(b=>R[b.k](b,l)).join('')}</div>`;
const key=()=>st.lang+'-'+st.unit[st.lang];
function drawBook(scroll){
 const l=st.lang,n=st.unit[l],u=B[l][n-1],ds=u.s.some(s=>s.d),k=key(),dd=st.dd[k]||[],day=st.day[k]||1,dn=st[l].includes(n);
 $('book').className='band '+l;
 $('bl').innerHTML=['ja','en'].map(x=>`<button class="${x}" data-v="${x}" aria-pressed="${x==l}">${NM[x]}</button>`).join('');
 $('bl').onclick=e=>{const b=e.target.closest('[data-v]');if(b)sw(b.dataset.v)};
 $('rail').innerHTML=B[l].map(x=>`<button data-go="${l}-${x.n}" class="${st[l].includes(x.n)?'d':''}" aria-current="${x.n==n}" aria-label="${NM[l]} ${x.n}과 ${esc(x.t)}"><b>${x.n}</b></button>`).join('');
 const rc=$('rail').children[n-1];$('rail').scrollLeft=rc.offsetLeft-$('rail').offsetLeft-$('rail').clientWidth/2+29;
 const pv=B[l][n-2],nx=B[l][n],tg=[['hk','뜻'],...(l=='ja'?[['hh','한글 발음'],...(n>4?[['hy','히라가나']]:[])]:[])];
 let body;
 if(!ds)body=u.s.map(s=>sec(s,l,/말하기 과제/.test(s.t))).join('');
 else{
  const g=d=>u.s.filter(s=>s.d==d),none=t=>`<div class="sec"><p>${t}</p><button class="btn" data-jump="test" style="margin-top:14px">단어 시험 보기</button></div>`;
  if(day==3)body='<div class="hs">'+u.s.filter(s=>(s.d==1||s.d==3)&&s.b.some(b=>b.k=='lines')&&!/요음|외래어|요일/.test(s.t)).map(s=>sec({t:s.t,b:s.b.filter(b=>b.k=='lines')},l)).join('')+'</div>';
  else if(day==6)body=g(5).filter(s=>/과제/.test(s.t)).map(s=>sec(s,l,1)).join('');
  else body=g(day).map(s=>sec(s,l)).join('');
  if(!body)body=none('이 과에는 따로 없는 칸이야. 단어 시험으로 지금까지 배운 걸 확인해.')}
 $('unit').className=l+(st.hk?' hk':'')+(st.hy?' hy':'')+(st.hh?' hh':'');
 $('unit').innerHTML=`<div class="plate" style="--pc:${l=='ja'?'#d8261f':'#0062ad'}"><div class="tt">${no(l,n).replace('class="no ','style="--c:var(--pc)" class="no ')}<h3>${rb(u.t)}</h3></div><div class="bt"><button ${pv?`data-go="${l}-${n-1}"`:'disabled'}>${pv?`${n-1}과<br>${esc(pv.t)}`:''}</button><button ${nx?`data-go="${l}-${n+1}"`:'disabled'}>${nx?`${n+1}과<br>${esc(nx.t)}`:''}</button></div></div>
 <div class="sheet">${ds?`<div class="days">${[1,2,3,4,5,6,7].map(d=>`<button data-day="${d}" class="${dd.includes(d)?'d':''}" aria-pressed="${d==day}"><i>${d}</i>${d}일</button>`).join('')}</div><p class="todo">${TODO[day]}</p>`:''}
 <div class="row view"><span>보이기</span>${tg.map(([a,t])=>`<button class="tab" data-tg="${a}" aria-pressed="${!st[a]}">${t}</button>`).join('')}<button class="tab" data-tg="slow" aria-pressed="${st.slow}">천천히 듣기</button></div>${body}
 <div class="fin">${ds?`<button class="btn" id="dd">${dd.includes(day)?(day<7?day+1+'일째로 가기':'이 과 끝냄'):day+'일째 끝냈어'}</button>`:''}<button class="btn g" id="dn" aria-pressed="${dn}">${dn?'끝낸 과 표시 지우기':'이 과 통째로 끝냈어'}</button></div></div>`;
 if($('dd'))$('dd').onclick=()=>{const s=new Set(dd);s.add(day);st.dd[k]=[...s];if(s.size==7&&!st[l].includes(n))st[l]=[...st[l],n];if(day<7)st.day[k]=day+1;save();drawBook(true);drawMap();drawNow();if(s.size==7&&day==7)msg(NM[l]+' '+n+'과를 끝냈어.')};
 $('dn').onclick=()=>{st[l]=dn?st[l].filter(x=>x!=n):[...st[l],n];save();drawBook();drawMap();drawNow()};
 clearInterval(tt2);warm();
 if(scroll)$('unit').scrollIntoView()}
let tt2;
const sw=v=>{const h=v+'-'+st.unit[v];try{history.replaceState(null,'','#'+h)}catch(e){}go(h,false)};
function go(h,scroll=true){const m=/^(ja|en)-(\d+)$/.exec(h);if(!m||!B[m[1]][m[2]-1])return false;st.lang=m[1];st.unit[m[1]]=+m[2];save();drawBook(scroll);drawTest();return true}
/* 시험 */
let T={mode:'pick',range:'one',kr:'h',q:[],i:0,bad:[]};
const WORD=/^(단어|인사|표현|읽기 단어|더 알아 둘|외워 둘|구동사)/,SENT=/^(예문|패턴|상황별 문장|이어 주는 말|토론 문장|더 알아 둘 표현|\d+문항|\d회)/;
function pool(l,ns,re){const o=[],sen=re==SENT;for(const n of ns)for(const s of B[l][n-1].s)if(re.test(s.t))for(const b of s.b){if(b.k=='lines')b.r.forEach(r=>o.push([r[0],r[1],r[2],r[4]]));if(b.k=='ex')b.r.forEach(r=>o.push(sen?[r[2],'',r[3]]:[r[0],'',r[1]]));if(b.k=='qa'&&sen)b.r.forEach(r=>o.push([r[3],r[4],r[5],r[7]]));if(b.k=='pair'&&!sen)b.r.forEach(r=>o.push([r[0],r[1],r[2],r[6]],[r[3],r[4],r[5],r[7]]))}return o}
const shuf=a=>{a=[...a];for(let i=a.length;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const upto=k=>Array.from({length:k},(_,i)=>i+1);
const ns=()=>{const n=st.unit[st.lang];return T.range=='one'?[n]:upto(T.range=='upto'?n:24)};
const trs=()=>{const l=st.lang,n=st.unit[l],nb=st.bad[l].length;
 if(T.mode=='kana')tabs($('tr'),[['h','히라가나'],['d','탁음·요음'],['k','가타카나'],['a','전부']],T.kr,v=>{T.kr=v;drawTest()});
 else tabs($('tr'),[['one',n+'과만'],...(n>1?[['upto','1~'+n+'과']]:[]),['all','전체'],...(nb?[['bad','틀렸던 것 '+nb]]:[])],T.range,v=>{T.range=v;drawTest()});};
function drawTest(){
 const l=st.lang,n=st.unit[l];if(n<2&&T.range=='upto')T.range='one';$('test').className='band '+l;
 tabs($('tl'),[['ja','일본어'],['en','영어']],l,sw);
 if(l!='ja'&&T.mode=='kana')T.mode='pick';const nb=st.bad[l].length;if(T.range=='bad'&&!nb)T.range='one';
 trs();
 tabs($('tm'),[...(l=='ja'?[['kana','가나']]:[]),['pick','뜻 고르기'],['ear','듣고 고르기'],['rev','단어 고르기'],['speak','한국어 보고 말하기']],T.mode,v=>{T.mode=v;drawTest()});
 startTest()}
const kana=r=>{const o=[];for(const n of{h:[1],d:[2],k:[3],a:[1,2,3]}[r])for(const s of B.ja[n-1].s)for(const b of s.b)if(b.k=='kana')b.r.forEach(x=>x.forEach(c=>{if(c){const i=c.indexOf(' ');o.push([c.slice(0,i),'',c.slice(i+1),''])}}));return o};
const note=(q,ok)=>{if(T.mode=='kana')return;const b=st.bad[st.lang],i=b.findIndex(x=>x[0]==q[0]);if(ok){if(T.range=='bad'&&i>=0)b.splice(i,1)}else if(i<0){b.push(q);if(b.length>300)b.shift()}save();if(T.range!='bad'||b.length)trs()};
function startTest(list){
 const l=st.lang;
 if(T.mode=='kana'){T.all=T.wide=kana(T.kr);T.q=list||shuf(T.all).slice(0,10);T.i=0;T.bad=[];drawQ();return}
 if(T.range=='bad'){if(!list&&!st.bad[l].length){T.range='one';drawTest();return}T.wide=pool(l,upto(24),WORD);T.ws=pool(l,upto(24),SENT);T.q=list||shuf(st.bad[l]).slice(0,10);T.i=0;T.bad=[];drawQ();return}
 T.all=pool(l,ns(),WORD);T.wide=T.all.length>=12?T.all:pool(l,upto(24),WORD);let src=T.all;
 if(T.mode=='speak'){const p=pool(l,ns(),SENT);if(p.length)src=p}
 if(!list&&!src.length&&T.range!='all'){T.range=T.range=='one'&&st.unit[l]>1?'upto':'all';drawTest();return}
 T.q=list||shuf(src).slice(0,10);T.i=0;T.bad=[];drawQ()}
function drawQ(){
 const l=st.lang,el=$('tq'),stub=(a,b)=>`<div class="stub"><span>${a}</span><strong>${b}</strong></div>`;
 if(T.i>=T.q.length){const s=T.q.length-T.bad.length;el.innerHTML=`<div class="tic"><div><p class="big">${T.bad.length?'틀린 것만 모았어':'다 맞혔어'}</p>${T.bad.length?'<p>소리 내어 한 번 읽고 다시 풀어.</p>'+T.bad.map(r=>line([r[0],r[1],r[2],'',r[3]],l)).join(''):''+`<p>${T.mode=='kana'?'다음 줄로 넘어가도 돼.':T.range=='bad'?'맞힌 건 틀렸던 것에서 뺐어.':'다음 과로 가도 돼.'}</p>`+''}<div class="fin" style="justify-content:flex-start;margin-top:20px">${T.bad.length?'<button class="btn" id="re">틀린 것만 다시</button>':''}<button class="btn ${T.bad.length?'g':''}" id="nx">새로 10문제</button></div></div>${stub('맞힌 문제',s+'/'+T.q.length)}</div>`;if($('re'))$('re').onclick=()=>startTest(shuf(T.bad));$('nx').onclick=()=>startTest();return}
 const q=T.q[T.i],kn=T.mode=='kana',ear=T.mode=='ear',W=T.range=='bad'&&!kn&&q[0].length>(l=='ja'?9:22)?T.ws:T.wide,sb=stub('문제',`${T.i+1}/${T.q.length}`);
 if(T.mode=='speak'){
  el.innerHTML=`<div class="tic"><div><p class="big">${esc(q[2])}</p><p>${NM[l]}로 소리 내어 말한 다음 답을 열어.</p><div id="af" style="margin-top:18px"><button class="btn" id="sh">답 보기</button></div></div>${sb}</div>`;
  $('sh').onclick=()=>{$('af').innerHTML=ls(wd(q[0],q[1],q[3],'',l),q[0],l)+'<div class="row" style="margin-top:14px"><button class="btn" id="y">말했어</button><button class="btn g" id="n">못 했어</button></div>';$('y').onclick=()=>{note(q,1);T.i++;drawQ()};$('n').onclick=()=>{note(q,0);T.bad.push(q);T.i++;drawQ()}};return}
 const rev=T.mode=='rev',a=rev?0:2,op=shuf([q[a],...[...new Set(shuf(W).filter(x=>x[2]!=q[2]).map(x=>x[a]))].filter(x=>x!=q[a]).slice(0,3)]);
 el.innerHTML=`<div class="tic"><div>${rev?`<p class="big">${esc(q[2])}</p>`:ear?`<div class="ls" style="border:0;padding:0"><p class="big">소리를 듣고 뜻을 골라</p>${play(q[0],l).replace(/aria-label="[^"]*"/,'aria-label="문제 듣기"')}</div>`:`<div class="ls" style="border:0;padding:0"><p class="big"${kn?' style="font-size:64px;line-height:1.1"':''} lang="${l}">${esc(q[0])}</p>${kn?'':play(q[0],l)}</div>`}<div class="op">${op.map(o=>`<button${rev?` lang="${l}"`:''}>${esc(o)}</button>`).join('')}</div><div id="af" aria-live="polite"></div></div>${sb}</div>`;
 const bs=[...el.querySelectorAll('.op button')];bs.forEach((b,i)=>b.onclick=()=>{const ok=op[i]==q[a];bs.forEach((x,k)=>{x.disabled=true;if(op[k]==q[a])x.className='r'});note(q,ok);if(!ok){b.className='w';T.bad.push(q)}if(kn)say(q[0],l);
  $('af').innerHTML=`<div class="fin" style="margin-top:18px;align-items:center"><div><b>${ok?'맞았어.':'아까워.'}</b>${wd(q[0],q[1]!=q[0]?q[1]:'',q[3],q[2],l)}</div><button class="btn" id="nq">다음</button></div>`;$('nq').onclick=()=>{T.i++;drawQ();if(ear&&T.i<T.q.length)$('tq').querySelector('.say').click()};$('nq').focus({preventScroll:true})})}
/* 말하기 */
let S={k:'ja',i:0},tmr;
const TK=Array.from({length:60},(_,i)=>`<rect x="${i%5?99:97.5}" y="13" width="${i%5?2:5}" height="${i%5?7:15}" fill="#15171a" transform="rotate(${i*6} 100 100)"/>`).join('');
function drawSpeak(k){
 clearInterval(tmr);if(k!==undefined)S={k,i:0};
 const isS=/^s\d$/.test(S.k),l=S.k=='en'?'en':'ja',P=isS?F.sjpt[S.k[1]]:null;$('speak').className='band '+l;
 tabs($('sl'),[['ja','일본어 질문'],['en','영어 질문'],...F.sjpt.map((s,i)=>['s'+i,'SJPT '+s.t])],S.k,v=>drawSpeak(v));
 const list=isS?P.items:F[S.k=='en'?'speaken':'speakja'];
 if(!S.o)S.o=isS?list.map((_,i)=>i):shuf(list.map((_,i)=>i));
 const q=list[S.o[S.i%list.length]],t=isS?SJ[1+ +S.k[1]]:null,prep=t?t[3]:5,ans=t?t[4]:S.k=='en'?60:30;
 const Q=isS?[q.q,q.qr,q.qh,q.qk]:S.k=='ja'?[q[0],q[1],q[3],q[2]]:[q[0],'','',q[1]];
 $('sq').innerHTML=`<div class="sp"><div class="clk"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="97" fill="#fff" stroke="#15171a" stroke-width="6"/>${TK}<circle id="arc" cx="100" cy="100" r="60" fill="none" stroke="var(--c)" stroke-width="16" pathLength="60" stroke-dasharray="${Math.min(prep,60)} 60" transform="rotate(-90 100 100)"/><g id="hand"><rect x="97" y="26" width="6" height="90" fill="#15171a"/><circle cx="100" cy="100" r="9" fill="#15171a"/></g></svg><strong id="sec">${prep}</strong><p id="ph" aria-live="polite">준비 ${prep}초, 답 ${ans}초</p></div>
 <div>${isS?`<p>${esc(P.lead)}</p>`:''}${exam(isS?{p:S.k=='s5'?[1,2,3,4].map(x=>`s5_${S.o[S.i%list.length]}_${x}`):/s[014]/.test(S.k)?[S.k+'_'+S.o[S.i%list.length]]:[],...(S.k=='s4'?{sc:q.sc||q.qk}:S.k=='s5'?{sc:'그림 네 장을 보고 이야기를 만들어 말해.',h:q.sc||q.qk}:{q:[q.q,q.qr,q.qk,q.qh],h:q.sc}),a:[q.a,q.ar,q.ak,q.ah]}:{q:[Q[0],Q[1],Q[3],Q[2]]},l)}
 <div class="row" style="margin-top:20px;align-items:center"><button class="btn" id="go">시작</button><button class="btn g" id="nx2">다른 질문</button><span>${S.i%list.length+1}/${list.length}</span></div></div></div>`;
 $('nx2').onclick=()=>{hush();S.i++;drawSpeak()};
 const go=$('go'),run=()=>{if($('go')!=go)return;clearInterval(tmr);let ph=0,s0=Date.now();$('ph').textContent='준비해';
  const f=()=>{let e=(Date.now()-s0)/1e3,tot=ph?ans:prep;if(e>=tot){if(!ph){ph=1;s0=Date.now();e=0;tot=ans;$('ph').textContent='지금 말해';$('arc').setAttribute('stroke-dasharray',Math.min(ans,60)+' 60')}else{clearInterval(tmr);$('ph').textContent='끝. 마지막 문장까지 말했어?';e=tot}}
   $('sec').textContent=Math.ceil(tot-e);$('hand').setAttribute('transform',`rotate(${e*6} 100 100)`)};f();tmr=setInterval(f,100)};
 go.onclick=()=>{clearInterval(tmr);go.textContent='처음부터';$('sec').textContent=prep;$('hand').removeAttribute('transform');$('arc').setAttribute('stroke-dasharray',Math.min(prep,60)+' 60');
  const v=$('sq').querySelector('.xm>.ls .say');if(!v)return run();hush();$('ph').textContent='질문을 들어';say(v.dataset.say,v.dataset.l,v);const id=NO,t0=Date.now();
  tmr=setInterval(()=>{if(NO!=id||Date.now()-t0>15e3)run()},100)}}
/* 회화 */
let V={g:'travel',i:0};
function drawTalk(){const L=F[V.g];tabs($('vg'),[['travel','여행할 때'],['short','짧게 받아칠 때'],['self','혼잣말']],V.g,v=>{V={g:v,i:0};drawTalk()});tabs($('vt'),L.map((t,i)=>[i,t.t]),V.i,v=>{V.i=+v;drawTalk()});
 $('vv').innerHTML=(V.g=='self'?'<p class="lead" style="grid-column:1/-1;margin-bottom:8px">그 상황이 되면 작게 말해 봐. 일본어는 반말이라 남에게 쓰면 안 돼.</p>':'')+L[V.i].r.map(r=>`<article><h4>${esc(r[1])}${r[0]=='직원'?'<span class="hear">듣는 말</span>':''}</h4>${ls(D('yo',r[3]!=r[2]?r[3]:'','ja')+D('sr',r[2],'ja')+D('hg',r[5]),r[2],'ja','ja',r[0]=='직원'?'m':'')}${ls(D('sr',r[4],'en'),r[4],'en','en',r[0]=='직원'?'m':'')}</article>`).join('')}
/* 찾아보기 */
let Q='pat',PL='ja',GR=0;
const FORM=['ます형','て형','た형','ない형','ば형 (~하면)','가능형 (~할 수 있다)','의지형 (~하자)'],FA=['긍정','부정','과거','과거 부정','이어 줄 때','명사 앞'];
/* 入れる는 いれる로도 읽혀서, 소리는 히라가나 쪽을 쓴다 */
const sy=(s,y)=>y=='はいれる'?y:s;
const vrow=(v,L)=>`<details><summary>${D('sr',v[0],'ja')}${D('hg',v[2])}${D('ko',v[4])}</summary><div class="vf">${v[5].map((f,i)=>`<button class="cell" data-say="${esc(sy(f[0],f[1]))}" data-l="ja"><b>${L[i]}</b>${D('yo',f[1]!=f[0]?f[1]:'','ja')}${D('sr',f[0],'ja')}${D('hg',f[2])}</button>`).join('')}</div></details>`;
const hd=t=>`<h3 style="margin-top:28px">${t}</h3>`,ld=t=>`<p class="lead" style="margin-top:16px">${t}</p>`;
const sub=(items,cur,a)=>`<div class="row" style="margin-top:14px">${items.map(([v,t])=>`<button class="tab" data-${a}="${v}" aria-pressed="${v==cur}">${t}</button>`).join('')}</div>`;
function drawRef(){
 tabs($('rt'),[['pat','문형'],['kanji','한자 200'],['verbs','동사 60'],['adj','형용사 24'],['kana','요음·외래어'],['num','분·세는 말'],['pv','구동사 40'],['irr','불규칙 동사'],['pron','발음']],Q,v=>{Q=v;$('find').value='';drawRef()});
 let o='';
 if(Q=='pat')o=sub([['ja','일본어'],['en','영어']],PL,'pl')+`<div class="two ${PL}">${F.pat.filter(p=>p[0]==PL).map(p=>`<div class="ls"><div><div class="sr" lang="${PL}">${rb(p[2])}</div>${D('ko',p[3].replace(/\{([^|]+)\|[^}]*\}/g,'$1'))}${p[4]?D('yo',p[4],'en'):''}</div><button class="hit" data-go="${p[0]}-${p[1]}">${p[1]}과</button></div>`).join('')}</div>`;
 if(Q=='kanji')o=ld('읽는 법은 소리로 읽기, 뜻으로 읽기 순서야. 옆의 단어를 통째로 외우는 게 빨라.')+sub(F.kanji.map((g,i)=>[i,g.t]),GR,'gr')+`<div class="kj">${F.kanji[GR].r.map(k=>`<button class="cell" data-say="${k[2]}" data-l="ja"><span lang="ja">${k[0]}</span><span><p><span lang="ja">${k[1]}</span><br><span class="hg" style="font-size:14px">${k[5]}</span></p>${D('sr',k[2],'ja')}<p><span class="hg" style="font-size:14px">${k[6]}</span> ${esc(k[4])}</p></span></button>`).join('')}</div>`;
 if(Q=='verbs')o=ld('동사를 누르면 일곱 가지 모양이 나와.')+[1,2,3].map(g=>hd(g+'그룹')+`<div class="vb">${F.verbs.filter(v=>v[3]==g).map(v=>vrow(v,FORM)).join('')}</div>`).join('');
 if(Q=='adj')o=hd('い형용사')+`<div class="vb">${F.adj.filter(v=>v[3]==1).map(v=>vrow(v,FA)).join('')}</div>`+hd('な형용사')+`<div class="vb">${F.adj.filter(v=>v[3]==2).map(v=>vrow(v,FA)).join('')}</div>`;
 if(Q=='kana')o=hd('요음')+R.kana({r:F.yoon})+hd('외래어에만 쓰는 가타카나')+R.lines({r:F.gairai.map(r=>[r[2],r[0]+' '+r[1],r[3],'',r[4]])},'ja');
 if(Q=='num')o=hd('분 읽기')+R.grid({r:F.fun})+hd('단위별 세는 말')+R.table(F.count);
 if(Q=='pv')o='<div class="en">'+R.ex({r:F.pv},'en')+'</div>';
 if(Q=='irr')o=ld('동사를 누르면 세 모양을 이어서 읽어 줘.')+`<table class="w en" style="margin-top:8px"><thead><tr><th>원형</th><th>과거</th><th>과거분사</th><th>뜻</th></tr></thead><tbody>${F.irr.map(r=>`<tr lang="en"><td style="padding-block:0"><button class="hit" style="font-size:16px" data-say="${r.slice(0,3).join(', ').replace(' / ',', ')}" data-l="en">${r[0]}</button></td><td>${r[1]}</td><td>${r[2]}</td><td>${esc(r[3])}</td></tr>`).join('')}</tbody></table>`;
 if(Q=='pron')o=hd('일본어')+F.pronja.map(p=>`<div class="pr"><h4>${rb(p[0])}</h4><p>${rb(p[1])}</p><div class="row">${p[2].map(w=>`<button class="cell" data-say="${esc(w[0])}" data-l="ja">${wd(w[0],w[1]!=w[0]?w[1]:'',w[3],w[2],'ja')}</button>`).join('')}</div></div>`).join('')+hd('영어')+F.pronen.map(p=>`<div class="pr en"><h4>${esc(p[0])}</h4><p>${esc(p[1])}</p><div class="row">${p[2].map(w=>`<span class="duo">${w.map(x=>`<button class="cell" style="min-height:48px" data-say="${esc(x.toLowerCase())}" data-l="en" lang="en">${esc(x)}</button>`).join('')}</span>`).join('')}</div></div>`).join('');
 $('rv').innerHTML=o;$('rv').className='ja'}
/* 전체 찾기 */
let IX;const nrm=s=>String(s||'').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\s\-ー・、。,.?？!！~〜’'()\/]/g,'');
function index(){const X=[],seen=new Set(),add=(l,s,y,h,k,w,g)=>{const id=s+k;if(seen.has(id))return;seen.add(id);X.push({l,s,y:y==s?'':y||'',h:h||'',k:k||'',w,g,t:[s,y,h,k].map(nrm).join('|')})};
 for(const l of['ja','en'])for(const u of B[l])for(const s of u.s)for(const b of s.b){const w=NM[l]+' '+u.n+'과',g=l+'-'+u.n;
  if(b.k=='lines'||b.k=='reveal')b.r.forEach(r=>add(l,r[0],r[1],r[4],r[2],w,g));if(b.k=='talk')b.r.forEach(r=>add(l,r[1],r[2],r[4],r[3],w,g));
  if(b.k=='ex')b.r.forEach(r=>{add(l,r[0],'','',r[1],w,g);add(l,r[2],'','',r[3],w,g)});if(b.k=='pair')b.r.forEach(r=>{add(l,r[0],r[1],r[6],r[2],w,g);add(l,r[3],r[4],r[7],r[5],w,g)});
  if(b.k=='qa')b.r.forEach(r=>{add(l,r[0],r[1],r[6],r[2],w,g);add(l,r[3],r[4],r[7],r[5],w,g)});if(b.k=='quiz')b.q.forEach((q,i)=>b.a[i]&&add(l,b.a[i][0],b.a[i][1],b.a[i][2],q,w,g))}
 for(const k of['travel','short','self'])F[k].forEach(t=>t.r.forEach(r=>{add('ja',r[2],r[3],r[5],r[1],'회화: '+t.t);add('en',r[4],'','',r[1],'회화: '+t.t)}));
 F.kanji.forEach(t=>t.r.forEach(r=>{add('ja',r[2],r[3],r[6],r[4],'한자 '+r[0])}));F.verbs.concat(F.adj).forEach(v=>{add('ja',v[0],v[1],v[2],v[4],'활용표');v[5].forEach(f=>add('ja',f[0],f[1],f[2],v[4],'활용표'))});
 F.pv.forEach(r=>{add('en',r[0],'','',r[1],'구동사');add('en',r[2],'','',r[3],'구동사')});F.irr.forEach(r=>add('en',r.slice(0,3).join(', '),'','',r[3],'불규칙 동사'));
 F.speakja.forEach(r=>add('ja',r[0],r[1],r[3],r[2],'말하기 질문'));F.speaken.forEach(r=>add('en',r[0],'','',r[1],'말하기 질문'));return X}
function find(v){const q=nrm(v);if(!q){drawRef();return}IX=IX||index();
 const hit=IX.filter(x=>x.t.includes(q)).sort((a,b)=>(b.t.split('|').includes(q)-a.t.split('|').includes(q))||a.s.length-b.s.length);
 $('rt').querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed',false));$('rv').className='';
 $('rv').innerHTML=hit.length?ld(hit.length>40?`${hit.length}개 중 40개만 보여. 더 길게 적으면 줄어들어.`:hit.length+'개를 찾았어.')+`<div class="two">${hit.slice(0,40).map(x=>`<div class="ls ${x.l}"><div>${wd(x.s,x.y,x.h,x.k,x.l)}${x.g?`<button class="hit" data-go="${x.g}">${x.w} 열기</button>`:`<span class="yo">${esc(x.w)}</span>`}</div>${play(sy(x.s,x.y),x.l)}</div>`).join('')}</div>`:ld('교재에 없는 말이야. 더 짧게 적거나 다른 말로 찾아 봐.')}
let fi;$('find').addEventListener('input',e=>{clearTimeout(fi);fi=setTimeout(()=>find(e.target.value),140)});
/* 누르기 */
document.addEventListener('click',e=>{
 const t=e.target,b=t.closest('[data-say]');if(b){say(b.dataset.say,b.dataset.l,b.classList.contains('say')?b:null,b.dataset.v);return}
 const g=t.closest('[data-go]');if(g){const h=g.dataset.go;if(g.dataset.d){st.day[h]=+g.dataset.d;save()}if(location.hash=='#'+h)go(h);else location.hash=h;return}
 const c=t.closest('[data-ck]');if(c){const id=c.dataset.ck,on=st.m.includes(id);st.m=on?st.m.filter(x=>x!=id):[...st.m,id];save();c.setAttribute('aria-pressed',!on);return}
 const d=t.closest('[data-day]');if(d){st.day[key()]=+d.dataset.day;save();drawBook();return}
 const w=t.closest('[data-sh]');if(w){st.sh=Math.max(0,(st.sh||0)+ +w.dataset.sh);save();setT();drawNow();drawMap();return}
 if(t.closest('[data-bad]')){const l=st.bad.ja.length||!st.bad.en.length?'ja':'en';if(!st.bad[l].length){msg('아직 틀린 게 없어. 시험을 먼저 봐.');$('test').scrollIntoView();return}st.lang=l;save();T.mode='pick';T.range='bad';drawBook();drawTest();$('test').scrollIntoView();return}
 const j=t.closest('[data-jump]');if(j){$(j.dataset.jump).scrollIntoView();return}
 const pl=t.closest('[data-pl]');if(pl){PL=pl.dataset.pl;drawRef();return}
 const gr=t.closest('[data-gr]');if(gr){GR=+gr.dataset.gr;drawRef();return}
 const m=t.closest('[data-tm]');if(m){clearInterval(tt2);const s=+m.dataset.tm,e2=Date.now()+s*1e3;const f=()=>{const x=Math.ceil((e2-Date.now())/1e3);if(x<=0){clearInterval(tt2);m.textContent='끝. 다시 재기'}else m.textContent=x+'초 남음'};f();tt2=setInterval(f,200);return}
 const a=t.closest('[data-ans]');if(a){const x=a.getAttribute('aria-expanded')!='true';a.setAttribute('aria-expanded',x);a.nextElementSibling.hidden=!x;return}
 const k=t.closest('[data-tg]');if(k){const n=k.dataset.tg;st[n]=!st[n];save();if(n=='slow')au.playbackRate=st.slow?.65:1;k.setAttribute('aria-pressed',n=='slow'?st[n]:!st[n]);for(const x of['hk','hy','hh'])$('unit').classList.toggle(x,st[x]);document.querySelectorAll('#unit .sh').forEach(x=>x.classList.remove('sh'));return}
 const h=t.closest('.hs .op1');if(h){h.classList.toggle('sh');return}
 const y=t.closest('.hk .ko,.hy .yo,.hh .hg');if(y)y.classList.toggle('sh')});
addEventListener('hashchange',()=>go(location.hash.slice(1)));
const links=[...document.querySelectorAll('nav a')];
const spy=()=>{let cur=links[0];for(const a of links)if($(a.hash.slice(1)).getBoundingClientRect().top<140)cur=a;if(cur!==spy.c){spy.c=cur;links.forEach(a=>a.setAttribute('aria-current',a==cur));const p=cur.parentNode;p.scrollLeft=cur.offsetLeft-p.offsetLeft-p.clientWidth/2+cur.offsetWidth/2}};
addEventListener('scroll',spy,{passive:true});
$('sjt').innerHTML=SJ.map(r=>`<tr><td><b>${r[0]}</b></td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3]?r[3]+'초':'없음'}</td><td>${r[4]}초</td></tr>`).join('');
$('nowl').textContent='교재를 불러오는 중이야.';
fetch('book.json').then(r=>{if(!r.ok)throw 0;return r.json()}).then(X=>{
 for(const u of X)if(u.lang)B[u.lang][u.n-1]=u;else F[u.ref]=u.v;
 drawNow();drawMap();drawSpeak('ja');drawTalk();drawRef();
 if(!go(location.hash.slice(1))){drawBook();drawTest();const s=location.hash&&$(location.hash.slice(1));if(s&&s.tagName=='SECTION')s.scrollIntoView()}
 spy();const v=$('find').value;if(v)find(v)
}).catch(()=>{$('nowl').textContent='교재를 불러오지 못했어. 새로고침해 봐.'});
/* 앱: 오프라인 저장 */
if('serviceWorker' in navigator&&window.caches)(async()=>{
 const bt=$('off'),tx=$('offt');await IXP;if(!SB)return;
 const has=async()=>{const c=await caches.open('lang6m-sound');const k=new Set((await c.keys()).map(q=>q.url.split('/').pop()));return SB.f.filter(f=>k.has(f)).length};
 const draw=async()=>{const n=await has(),all=n==SB.f.length;bt.hidden=all;tx.textContent=all?'소리까지 다 받았어. 인터넷 없이도 돼.':n?`소리 ${SB.f.length}묶음 중 ${n}묶음을 받았어.`:'소리를 미리 받으면 인터넷 없이도 들려. 약 30MB라 와이파이에서 받아.'};
 try{await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready}catch(e){return}
 $('offb').hidden=false;await draw();
 bt.onclick=async()=>{bt.disabled=true;try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist();const c=await caches.open('lang6m-sound');
  for(let i=0;i<SB.f.length;i++){tx.textContent=`받는 중이야. ${i}/${SB.f.length}`;if(await c.match(SB.f[i]))continue;const r=await fetch(SB.f[i],{cache:'reload'});if(!r.ok)throw 0;if(!await c.match(SB.f[i]))await c.put(SB.f[i],r)}
  for(const k of await c.keys())if(!SB.f.includes(k.url.split('/').pop()))c.delete(k);await draw()}
  catch(e){tx.textContent='받다가 끊겼어. 다시 누르면 이어서 받아.'}bt.disabled=false}
})();
}
