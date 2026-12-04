// Skapar sudokupussel till sudokuböckerna och kontrollerar dem.
//   node tools/sudgen.js            -> skriver src/sud-data.js
// Varje pussel får exakt en lösning (räknas med en fullständig sökning). Pussel med flagga
// singles:true ska dessutom gå att lösa med bara "enda möjliga" och "enda platsen" (inga gissningar),
// så att ett barn kan lösa dem steg för steg.
const fs = require('fs'), path = require('path');
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const shuffle=(r,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const popc=m=>{let c=0;while(m){m&=m-1;c++}return c};

/* ---------- Modell ---------- */
function model(P){
  const n=P.n,N=n*n,units=[];
  for(let r=0;r<n;r++)units.push([...Array(n)].map((_,c)=>r*n+c));
  for(let c=0;c<n;c++)units.push([...Array(n)].map((_,r)=>r*n+c));
  if(P.box){const [br,bc]=P.box;for(let y=0;y<n;y+=br)for(let x=0;x<n;x+=bc){const u=[];for(let i=0;i<br;i++)for(let j=0;j<bc;j++)u.push((y+i)*n+x+j);units.push(u)}}
  if(P.regions){const g={};P.regions.forEach((k,i)=>(g[k]=g[k]||[]).push(i));Object.values(g).forEach(u=>units.push(u))}
  if(P.diag){units.push([...Array(n)].map((_,i)=>i*n+i));units.push([...Array(n)].map((_,i)=>i*n+n-1-i))}
  const cellUnits=[...Array(N)].map(()=>[]);units.forEach((u,k)=>u.forEach(i=>cellUnits[i].push(k)));
  const full=(1<<n)-1,dom=Array(N).fill(full);
  if(P.parity)P.parity.forEach((e,i)=>{let m=0;for(let v=0;v<n;v++)if(((v+1)%2===0)===(e==='1'))m|=1<<v;dom[i]=m});
  const cageOf=Array(N).fill(-1);(P.cages||[]).forEach((cg,k)=>cg.cells.forEach(i=>cageOf[i]=k));
  const ineqOf=[...Array(N)].map(()=>[]);(P.ineq||[]).forEach(([a,b])=>{ineqOf[a].push([a,b]);ineqOf[b].push([a,b])});
  return {n,N,units,cellUnits,dom,cageOf,ineqOf,cages:P.cages||[],distinctCage:!!P.box||!!P.regions};
}
function cageOk(M,g,k){const cg=M.cages[k],vals=cg.cells.map(i=>g[i]),fil=vals.filter(v=>v>=0).map(v=>v+1),done=fil.length===vals.length;
  if(cg.distinct){const s=new Set(fil);if(s.size<fil.length)return false}
  if(cg.op==='+'){const s=fil.reduce((a,b)=>a+b,0);if(done)return s===cg.t;const rest=vals.length-fil.length;return s+rest<=cg.t&&s+rest*M.n>=cg.t}
  if(cg.op==='×'){const p=fil.reduce((a,b)=>a*b,1);if(done)return p===cg.t;return cg.t%p===0}
  if(!done)return true;const [a,b]=fil;
  if(cg.op==='−')return Math.abs(a-b)===cg.t;if(cg.op==='÷')return Math.max(a,b)===cg.t*Math.min(a,b);return true}
function ok(M,g,i,v){for(const k of M.cellUnits[i])for(const j of M.units[k])if(j!==i&&g[j]===v)return false;
  if(!(M.dom[i]>>v&1))return false;
  if(M.cageOf[i]>=0){g[i]=v;const r=cageOk(M,g,M.cageOf[i]);g[i]=-1;if(!r)return false}
  for(const [a,b] of M.ineqOf[i]){const va=a===i?v:g[a],vb=b===i?v:g[b];if(va>=0&&vb>=0&&!(va<vb))return false}
  return true}
function cands(M,g,i){let m=0;for(let v=0;v<M.n;v++)if(ok(M,g,i,v))m|=1<<v;return m}
/* räknar lösningar upp till lim; r = slump för slumpad värdeordning (ger en slumpad full lösning) */
function solve(M,g0,lim=2,r=null){const g=g0.slice();let cnt=0,first=null;
  const go=()=>{let bi=-1,bm=0,bc=99;for(let i=0;i<M.N;i++)if(g[i]<0){const m=cands(M,g,i),c=popc(m);if(c===0)return;if(c<bc){bc=c;bi=i;bm=m;if(c===1)break}}
    if(bi<0){cnt++;if(!first)first=g.slice();return}
    let vs=[];for(let v=0;v<M.n;v++)if(bm>>v&1)vs.push(v);if(r)vs=shuffle(r,vs);
    for(const v of vs){g[bi]=v;go();g[bi]=-1;if(cnt>=lim)return}};
  go();return {cnt,first}}
/* bara enkla steg: en ruta med ett enda möjligt värde, eller ett värde med en enda plats i en enhet */
function singles(M,g0){const g=g0.slice();let prog=true;
  while(prog){prog=false;
    for(let i=0;i<M.N;i++)if(g[i]<0){const m=cands(M,g,i);if(popc(m)===1){g[i]=31-Math.clz32(m);prog=true}}
    if(prog)continue;
    for(const u of M.units)for(let v=0;v<M.n;v++){if(u.some(i=>g[i]===v))continue;const pl=u.filter(i=>g[i]<0&&(cands(M,g,i)>>v&1));if(pl.length===1){g[pl[0]]=v;prog=true}}}
  return g.every(v=>v>=0)}

/* ---------- Byggare ---------- */
function lineCells(n,line){const t=line[0],k=+line.slice(1);if(t==='r')return [...Array(n)].map((_,c)=>k*n+c);if(t==='c')return [...Array(n)].map((_,r)=>r*n+k);if(t==='d')return [...Array(n)].map((_,i)=>i*n+i);if(t==='a')return [...Array(n)].map((_,i)=>i*n+n-1-i)}
function randCages(r,n,N,sizes,shape){/* slumpar en uppdelning i sammanhängande grupper */
  for(let t=0;t<500;t++){const own=Array(N).fill(-1),cages=[];let fail=false;
    for(const s of shuffle(r,[...Array(N).keys()])){if(own[s]>=0)continue;const want=sizes[Math.floor(r()*sizes.length)];const cg=[s];own[s]=cages.length;
      while(cg.length<want){const fr=[];cg.forEach(i=>{const y=Math.floor(i/n),x=i%n;[[y-1,x],[y+1,x],[y,x-1],[y,x+1]].forEach(([a,b])=>{if(a>=0&&b>=0&&a<n&&b<n&&own[a*n+b]<0)fr.push(a*n+b)})});if(!fr.length)break;const c=fr[Math.floor(r()*fr.length)];own[c]=cages.length;cg.push(c)}
      if(shape&&!shape(cg)){fail=true;break}cages.push(cg)}
    if(!fail)return cages}
  throw new Error('cages')}
function randRegions(r,n){/* n sammanhängande områden med n rutor var (pusselsudoku) */
  for(let t=0;t<20000;t++){const own=Array(n*n).fill(-1);const seeds=shuffle(r,[...Array(n*n).keys()]).slice(0,n);seeds.forEach((s,k)=>own[s]=k);const size=Array(n).fill(1);let stuck=0;
    while(own.includes(-1)&&stuck<400){const k=Math.floor(r()*n);if(size[k]>=n){stuck++;continue}const fr=[];own.forEach((o,i)=>{if(o!==k)return;const y=Math.floor(i/n),x=i%n;[[y-1,x],[y+1,x],[y,x-1],[y,x+1]].forEach(([a,b])=>{if(a>=0&&b>=0&&a<n&&b<n&&own[a*n+b]<0)fr.push(a*n+b)})});if(!fr.length){stuck++;continue}own[fr[Math.floor(r()*fr.length)]]=k;size[k]++}
    if(own.includes(-1))continue;
    /* inget område får vara en hel rad eller kolumn (då blir det tråkigt) */
    const regs=[...Array(n)].map((_,k)=>own.map((o,i)=>o===k?i:-1).filter(i=>i>=0));if(regs.some(c=>new Set(c.map(i=>Math.floor(i/n))).size===1||new Set(c.map(i=>i%n)).size===1))continue;
    return own}
  throw new Error('regions')}

function make(spec){
  const {n}=spec,N=n*n;
  for(let seed=spec.seed||1;seed<(spec.seed||1)+4000;seed++){const r=rng(seed*7919+n);
    const P={n,box:spec.box||null,diag:!!spec.diag};
    if(spec.jigsaw)P.regions=randRegions(r,n);
    const M0=model(P);
    /* fyll i orden först (rader, kolumner, diagonal) och slumpa resten */
    const pre=Array(N).fill(-1);let bad=false;
    (spec.words||[]).forEach(([line,seq])=>{lineCells(n,line).forEach((i,k)=>{if(pre[i]>=0&&pre[i]!==seq[k])bad=true;pre[i]=seq[k]})});
    if(bad)throw new Error('ordkrock '+spec.key);
    const full=solve(M0,pre,1,r).first;if(!full)continue;
    if(spec.parity)P.parity=full.map(v=>(v+1)%2===0?'1':'0');
    if(spec.cages){const cg=randCages(r,n,N,spec.cages.sizes,c=>{if(spec.cages.distinct&&new Set(c.map(i=>full[i])).size<c.length)return false;return true});
      P.cages=cg.map(cells=>{const vals=cells.map(i=>full[i]+1);let ops=spec.cages.ops,op;
        if(cells.length===1)return {cells,op:'=',t:vals[0]};
        const pick=o=>{if(o==='+')return {op:'+',t:vals.reduce((a,b)=>a+b,0)};if(o==='×'){const t=vals.reduce((a,b)=>a*b,1);return t<=(spec.cages.maxProd||40)?{op:'×',t}:null}
          if(cells.length!==2)return null;const [a,b]=vals;if(o==='−')return a!==b?{op:'−',t:Math.abs(a-b)}:null;if(o==='÷')return Math.max(a,b)%Math.min(a,b)===0&&a!==b?{op:'÷',t:Math.max(a,b)/Math.min(a,b)}:null};
        for(const o of shuffle(r,ops)){const x=pick(o);if(x){op=x;break}}if(!op)op={op:'+',t:vals.reduce((a,b)=>a+b,0)};
        return {cells,...op,distinct:!!spec.cages.distinct}});
      if(spec.cages.single===false&&P.cages.some(c=>c.cells.length===1))continue
      if(spec.cages.maxSingles!==undefined&&P.cages.filter(c=>c.cells.length===1).length>spec.cages.maxSingles)continue;
      if(spec.cages.require&&!spec.cages.require.every(o=>P.cages.some(c=>c.op===o)))continue}
    if(spec.ineq){const pairs=[];for(let i=0;i<N;i++){const y=Math.floor(i/n),x=i%n;if(x<n-1)pairs.push([i,i+1]);if(y<n-1)pairs.push([i,i+n])}
      P.ineq=shuffle(r,pairs).slice(0,spec.ineq).map(([a,b])=>full[a]<full[b]?[a,b]:[b,a])}
    if(spec.cages&&P.cages.some(c=>c.op==='='))P.cages.forEach(c=>{if(c.op==='=')c.op='+'});
    const M=model(P);
    /* ta bort ledtrådar i slumpad ordning (ordens rader först) så länge lösningen är entydig */
    const g=full.slice();const wl=new Set((spec.words||[]).flatMap(([line])=>lineCells(n,line)));
    const order=[...shuffle(r,[...wl]),...shuffle(r,[...Array(N).keys()].filter(i=>!wl.has(i)))];
    let holes=0;const target=spec.holes;
    for(const i of order){if(holes>=target)break;const v=g[i];g[i]=-1;const s=solve(M,g,2);if(s.cnt===1&&(!spec.singles||singles(M,g))){holes++}else g[i]=v}
    if(holes<target)continue;
    const lineGiv=[...wl].filter(i=>g[i]>=0).length;if(spec.maxLineGivens!==undefined&&lineGiv>spec.maxLineGivens)continue;
    /* minst en ledtråd i varje rad (annars ser det konstigt ut) – utom räknerutor där inga siffror ska stå */
    if(!spec.noGivens&&spec.rowGiven!==false&&!spec.words)if([...Array(n)].some((_,y)=>[...Array(n)].every((_,x)=>g[y*n+x]<0)))continue;
    if(spec.noGivens&&g.some(v=>v>=0))continue;
    const chk=solve(M,g,2);if(chk.cnt!==1||chk.first.join()!==full.join())throw new Error('kontroll '+spec.key);
    return {key:spec.key,n,box:P.box,diag:P.diag||undefined,regions:P.regions,parity:P.parity&&P.parity.join(''),cages:P.cages&&P.cages.map(c=>[c.op,c.t,c.cells]),ineq:P.ineq,
      sol:full.map(v=>v.toString(36)).join(''),giv:g.map(v=>v>=0?'1':'0').join(''),seed,holes}}
  throw new Error('hittade inget pussel för '+spec.key)}

/* ---------- Pusslen ---------- */
const W=(s)=>[...s];/* ord -> bokstäver; symbol i = ordets bokstav i */
const seq=n=>[...Array(n).keys()];
const S=[];
const add=(key,o)=>S.push({key,...o});
// Matte 3 tassar: Sudokuskogen
add('m14_skog',{n:4,box:[2,2],holes:9,singles:true,seed:3});
add('m14_tarning',{n:4,box:[2,2],holes:7,singles:true,seed:11});
add('m14_plus',{n:4,box:[2,2],holes:7,singles:true,seed:21});
add('m14_ord',{n:4,box:[2,2],holes:8,singles:true,seed:31});
add('m14_udda',{n:4,box:[2,2],holes:11,parity:true,singles:true,seed:41});
add('m14_diag',{n:4,box:[2,2],diag:true,holes:10,singles:true,seed:51});
add('m14_summa',{n:4,box:[2,2],holes:12,cages:{sizes:[2],ops:['+'],distinct:true,single:false},singles:true,seed:61});
add('m14_sex1',{n:6,box:[2,3],holes:12,singles:true,seed:71});
add('m14_sexplus',{n:6,box:[2,3],holes:15,singles:true,seed:81});
add('m14_sex2',{n:6,box:[2,3],holes:18,singles:true,seed:91});
add('m14_sex3',{n:6,box:[2,3],holes:21,singles:true,seed:101});
// Matte 4 tassar: Sudokuberget
add('m15_sex',{n:6,box:[2,3],holes:19,singles:true,seed:201});
add('m15_udda',{n:6,box:[2,3],holes:25,parity:true,singles:true,seed:211});
add('m15_gange',{n:6,box:[2,3],holes:19,singles:true,seed:221});
add('m15_summa4',{n:4,box:[2,2],holes:16,noGivens:true,cages:{sizes:[2,2,3],ops:['+'],distinct:true,single:false},seed:231});
add('m15_storre',{n:4,holes:12,ineq:9,rowGiven:false,seed:241});
add('m15_diag',{n:6,box:[2,3],diag:true,holes:22,singles:true,seed:251});
add('m15_summa6',{n:6,box:[2,3],holes:28,cages:{sizes:[2,2,3],ops:['+'],distinct:true,single:false},seed:261});
add('m15_pussel',{n:5,jigsaw:true,holes:15,singles:true,seed:271});
add('m15_nio1',{n:9,box:[3,3],holes:32,singles:true,seed:281});
add('m15_nio2',{n:9,box:[3,3],holes:40,singles:true,seed:291});
// Matte 5 tassar: Sudokumästaren
add('m16_nio1',{n:9,box:[3,3],holes:44,singles:true,seed:301});
add('m16_ken_plus',{n:4,holes:16,noGivens:true,cages:{sizes:[1,2,2,3],ops:['+'],maxSingles:2},seed:311});
add('m16_ken_mix',{n:4,holes:16,noGivens:true,cages:{sizes:[1,2,2,3],ops:['+','−','×'],maxProd:24,require:['+','−','×'],maxSingles:3},seed:321});
add('m16_storre5',{n:5,holes:21,ineq:14,rowGiven:false,seed:331});
add('m16_pussel6',{n:6,jigsaw:true,holes:22,singles:true,seed:341});
add('m16_diag9',{n:9,box:[3,3],diag:true,holes:42,singles:true,seed:351});
add('m16_summa6',{n:6,box:[2,3],holes:31,rowGiven:false,cages:{sizes:[2,3,3],ops:['+'],distinct:true,single:false},seed:361});
add('m16_ken5',{n:5,holes:25,noGivens:true,cages:{sizes:[1,2,2,2,3],ops:['÷','−','×','+'],maxProd:60,require:['÷','−','×','+'],maxSingles:3},seed:371});
add('m16_nio2',{n:9,box:[3,3],holes:50,singles:true,seed:381});
// Svenska 3 tassar: Bokstavssudoku (symbol i = ordets bokstav i)
add('s12_hund',{n:4,box:[2,2],holes:9,words:[['r0',seq(4)]],maxLineGivens:1,singles:true,seed:401});
add('s12_fisk',{n:4,box:[2,2],holes:9,words:[['c0',seq(4)]],maxLineGivens:1,singles:true,seed:411});
add('s12_mane',{n:4,box:[2,2],holes:9,words:[['d0',seq(4)]],maxLineGivens:1,singles:true,seed:421});
add('s12_moln',{n:4,box:[2,2],holes:8,words:[['r3',seq(4)]],maxLineGivens:1,singles:true,seed:431});
add('s12_brod',{n:4,box:[2,2],holes:10,words:[['r2',seq(4)]],maxLineGivens:0,singles:true,seed:441});
add('s12_skor',{n:4,box:[2,2],holes:10,words:[['c3',seq(4)]],maxLineGivens:0,singles:true,seed:451});
add('s12_gris',{n:4,box:[2,2],holes:10,words:[['r1',seq(4)]],maxLineGivens:0,singles:true,seed:461});
/* LEKA i rad 0 och KELA i kolumn 0: bokstäverna L E K A = 0 1 2 3, KELA = 2 1 0 3. Rutan (0,0) blir L i raden men K i kolumnen – därför kolumn 2 (K i LEKA) */
add('s12_leka',{n:4,box:[2,2],holes:11,words:[['r0',[0,1,2,3]],['c2',[2,1,0,3]]],maxLineGivens:0,singles:true,seed:471});
add('s12_vinter',{n:6,box:[2,3],holes:16,words:[['r0',seq(6)]],maxLineGivens:1,singles:true,seed:481});
// Svenska 4 tassar: Ordsudoku
add('s13_fredag',{n:6,box:[2,3],holes:20,words:[['r0',seq(6)]],maxLineGivens:1,singles:true,seed:501});
add('s13_skolan',{n:6,box:[2,3],holes:18,words:[['r5',seq(6)]],maxLineGivens:1,singles:true,seed:511});
add('s13_mandag',{n:6,box:[2,3],holes:21,words:[['d0',seq(6)]],maxLineGivens:1,singles:true,seed:521});
add('s13_fjaril',{n:6,box:[2,3],holes:21,words:[['c0',seq(6)]],maxLineGivens:1,singles:true,seed:531});
add('s13_hosten',{n:6,box:[2,3],holes:22,words:[['c5',seq(6)]],maxLineGivens:0,singles:true,seed:541});
add('s13_grodan',{n:6,box:[2,3],holes:19,words:[['c2',seq(6)]],maxLineGivens:1,singles:true,seed:551});
// Svenska 5 tassar: Hemliga ord
add('s14_delfin',{n:6,box:[2,3],holes:24,words:[['r0',seq(6)]],maxLineGivens:0,singles:true,seed:601});
add('s14_solbat',{n:6,box:[2,3],holes:24,words:[['r3',seq(6)]],maxLineGivens:0,singles:true,seed:611});
add('s14_snigel',{n:6,box:[2,3],holes:24,words:[['c1',seq(6)]],maxLineGivens:0,singles:true,seed:621});
add('s14_skogen',{n:6,box:[2,3],holes:20,words:[['d0',seq(6)]],maxLineGivens:0,singles:true,seed:631});
add('s14_planet',{n:6,box:[2,3],holes:25,words:[['a0',seq(6)]],maxLineGivens:0,singles:true,seed:641});
add('s14_bilsko',{n:6,box:[2,3],holes:24,words:[['r2',seq(6)]],maxLineGivens:0,singles:true,seed:661});
add('s14_faglar',{n:6,box:[2,3],holes:26,words:[['c4',seq(6)]],maxLineGivens:0,singles:true,seed:671});
// Engelska 3 tassar: Sudoku fun!
add('e6_numbers',{n:4,box:[2,2],holes:8,singles:true,seed:701});
add('e6_colours',{n:4,box:[2,2],holes:8,singles:true,seed:711});
add('e6_animals',{n:4,box:[2,2],holes:9,singles:true,seed:721});
add('e6_farm',{n:4,box:[2,2],holes:9,singles:true,seed:731});
add('e6_bird',{n:4,box:[2,2],holes:10,words:[['r0',seq(4)]],maxLineGivens:0,singles:true,seed:741});
add('e6_fish',{n:4,box:[2,2],holes:10,words:[['c1',seq(4)]],maxLineGivens:0,singles:true,seed:751});
add('e6_clothes',{n:4,box:[2,2],holes:9,singles:true,seed:761});
add('e6_mixed',{n:4,box:[2,2],holes:10,singles:true,seed:771});
// Engelska 4 tassar: Super sudoku!
add('e7_friday',{n:6,box:[2,3],holes:20,words:[['r0',seq(6)]],maxLineGivens:1,singles:true,seed:801});
add('e7_numbers',{n:6,box:[2,3],holes:16,singles:true,seed:811});
add('e7_colours',{n:6,box:[2,3],holes:16,singles:true,seed:821});
add('e7_farm',{n:6,box:[2,3],holes:17,singles:true,seed:831});
add('e7_frog',{n:4,box:[2,2],holes:11,words:[['d0',seq(4)]],maxLineGivens:0,singles:true,seed:841});
add('e7_monday',{n:6,box:[2,3],holes:21,words:[['c3',seq(6)]],maxLineGivens:0,singles:true,seed:851});
add('e7_swedish',{n:4,box:[2,2],holes:10,singles:true,seed:861});

const only=process.argv[2];
const out={};
for(const s of S){if(only&&!s.key.startsWith(only))continue;const t=Date.now();const p=make(s);out[s.key]=p;console.error(s.key.padEnd(14),'seed',String(p.seed).padEnd(5),'tomma',p.holes,`${Date.now()-t} ms`)}
if(!only){const js='/* Genererad av tools/sudgen.js – ändra inte för hand. sol = lösningen (symbol 0..n-1 i bas 36), giv = 1 där rutan är ifylld. */\nconst SUDDATA='+JSON.stringify(out)+';\n';
  fs.writeFileSync(path.join(__dirname,'..','src','sud-data.js'),js);console.error('skrev src/sud-data.js',js.length,'tecken')}
