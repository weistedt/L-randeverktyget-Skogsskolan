/* ================= SUDOKU (matte, svenska och engelska, nivå 3–5) =================
   Pusslen skapas och kontrolleras i förväg av tools/sudgen.js (src/sud-data.js): exakt en lösning,
   och pussel för nivå 3–4 går att lösa utan att gissa. Här ritas de bara upp. */
function sdkP(key){const p=SUDDATA[key];if(!p)throw new Error('sudoku saknas: '+key);return {...p,sol:[...p.sol].map(c=>parseInt(c,36)),giv:[...p.giv].map(c=>c==='1')}}
const SDKCS={4:18.5,5:15,6:13.2,9:9.1};
/* mjuka färger för summagrupper och pusselområden; grannar får olika färg */
const SDKCOL=['var(--a-sun)','var(--a-moss)','var(--a-rose)','var(--a-bluel)','var(--a-kant)','var(--a-olive)'];
function sdkColors(groups,n){const own={};groups.forEach((g,k)=>g.forEach(i=>own[i]=k));const col=[];
 groups.forEach((g,k)=>{const nb=new Set();g.forEach(i=>{const y=Math.floor(i/n),x=i%n;[[y-1,x],[y+1,x],[y,x-1],[y,x+1]].forEach(([a,b])=>{if(a>=0&&b>=0&&a<n&&b<n){const o=own[a*n+b];if(o!==k&&col[o]!==undefined)nb.add(col[o])}})});let c=0;while(nb.has(c))c++;col[k]=c});return col}
const sdkDig=v=>`<b class="sdg">${v+1}</b>`;
const sdkIn=(a,cls='sdi')=>box(a,cls);
const sdkWordIn=a=>box(a,'txt sdw').replace('maxlength="3"','maxlength="8"');
/* sudokurutnät. o: sym(v,i) = ifylld ruta, inp(v,i) = tom ruta, hl = gula rutor, hl2 = blå rutor, cs = rutans storlek */
function sdkGrid(p,o={}){const n=p.n,cs=o.cs||SDKCS[n],sym=o.sym||sdkDig,inp=o.inp||(v=>sdkIn(v+1));
 const reg=p.regions||null,cg=p.cages||null,cageOf={},label={};
 if(cg)cg.forEach(([op,t,cells],k)=>{cells.forEach(i=>cageOf[i]=k);const top=Math.min(...cells);label[top]=o.ken?(cells.length===1?String(t):t+op):String(t)});
 const groups=reg?[...Array(n)].map((_,k)=>reg.map((r,i)=>r===k?i:-1).filter(i=>i>=0)):cg?cg.map(c=>c[2]):null;
 const col=groups?sdkColors(groups,n):null,grpOf=reg?(i=>reg[i]):cg?(i=>cageOf[i]):null;
 const hl=o.hl||new Set(),hl2=o.hl2||new Set(),dg=p.diag?new Set([...Array(n)].flatMap((_,k)=>[k*n+k,k*n+n-1-k])):new Set();
 let h='';
 for(let i=0;i<n*n;i++){const y=Math.floor(i/n),x=i%n,v=p.sol[i],c=['sc'];
  if(x===n-1)c.push('lc');if(y===n-1)c.push('lr');
  if(p.box){const [br,bc]=p.box;if(x<n-1&&(x+1)%bc===0)c.push('br');if(y<n-1&&(y+1)%br===0)c.push('bb')}
  /* utan rutor: tjock linje mellan områden (pusselsudoku och räknerutor) */
  if(!p.box&&grpOf){if(x<n-1&&grpOf(i)!==grpOf(i+1))c.push('br');if(y<n-1&&grpOf(i)!==grpOf(i+n))c.push('bb')}
  if(hl.has(i))c.push('hl');else if(hl2.has(i))c.push('hl2');else if(dg.has(i))c.push('dg');
  if(p.parity&&p.parity[i]==='1')c.push('ev');
  const g=p.giv[i]&&!o.noGiv;if(g)c.push('g');
  const tint=groups&&!hl.has(i)&&!hl2.has(i)?` style="--cf:${SDKCOL[col[grpOf(i)]%SDKCOL.length]}"`:'';if(tint)c.push('tn');
  /* summasudoku med block: streckad ram runt varje grupp (syns även i gråskala) */
  let dash='';if(cg&&p.box){const k=cageOf[i],same=(yy,xx)=>yy>=0&&xx>=0&&yy<n&&xx<n&&cageOf[yy*n+xx]===k,t=same(y-1,x),r=same(y,x+1),b=same(y+1,x),l=same(y,x-1),q='7%';
   dash=`<i class="scg" style="inset:${t?0:q} ${r?0:q} ${b?0:q} ${l?0:q};border-width:${t?0:'.32cqw'} ${r?0:'.32cqw'} ${b?0:'.32cqw'} ${l?0:'.32cqw'}"></i>`}
  h+=`<span class="${c.join(' ')}"${tint}>${dash}${label[i]!==undefined?`<i class="sct">${label[i]}</i>`:''}${g?sym(v,i):inp(v,i)}</span>`}
 return `<div class="sdk${p.parity?' par':''}${o.cls?' '+o.cls:''}" style="--n:${n};--cs:${cs}cqw">${h}</div>`}
/* större och mindre: rutor med tecken emellan (ingen ruta-indelning) */
function sdkFuto(p,o={}){const n=p.n,cs=o.cs||(n===4?15:12.2),gs=cs*.42,rel={};(p.ineq||[]).forEach(([a,b])=>{rel[a+','+b]='<';rel[b+','+a]='>'});
 let h='';for(let y=0;y<2*n-1;y++)for(let x=0;x<2*n-1;x++){
  if(y%2===0&&x%2===0){const i=(y/2)*n+x/2,v=p.sol[i];h+=`<span class="fc${p.giv[i]?' g':''}">${p.giv[i]?sdkDig(v):sdkIn(v+1)}</span>`}
  else if(y%2===0){const a=(y/2)*n+(x-1)/2,r=rel[a+','+(a+1)];h+=`<span class="fs h">${r?`<b>${r}</b>`:''}</span>`}
  else if(x%2===0){const a=((y-1)/2)*n+x/2,r=rel[a+','+(a+n)];h+=`<span class="fs v">${r?`<b>${r}</b>`:''}</span>`}
  else h+='<span></span>'}
 const tr=`${'var(--cs) var(--gs) '.repeat(n-1)}var(--cs)`;return `<div class="sdf" style="--n:${n};--cs:${cs}cqw;--gs:${gs.toFixed(2)}cqw;grid-template-columns:${tr};grid-template-rows:${tr}">${h}</div>`}
/* facit: rad för rad */
const sdkKey=(p,name=v=>v+1,sep='\u00a0')=>[[...Array(p.n)].map((_,y)=>p.sol.slice(y*p.n,y*p.n+p.n).map(name).join(sep)).join(' / ')];
/* 6 × 6 bryts inte mitt i rubriken */
const sdkNb=P=>{P.forEach(q=>{q.t=q.t.replace(/ × /g,'\u00a0×\u00a0')});return P};
/* ett tomt rutnät att göra ett eget pussel i (pennan i appen, blyerts på papper) */
function sdkOwn(n,box,cs){let h='';for(let i=0;i<n*n;i++){const y=Math.floor(i/n),x=i%n,c=['sc'];if(x===n-1)c.push('lc');if(y===n-1)c.push('lr');if(box){if(x<n-1&&(x+1)%box[1]===0)c.push('br');if(y<n-1&&(y+1)%box[0]===0)c.push('bb')}h+=`<span class="${c.join(' ')}"></span>`}
 return `<div class="sdk own" style="--n:${n};--cs:${cs||SDKCS[n]}cqw">${h}</div>`}
const sdkLine=(n,line)=>{const t=line[0],k=+line.slice(1);return new Set([...Array(n)].map((_,j)=>t==='r'?k*n+j:t==='c'?j*n+k:t==='d'?j*n+j:j*n+n-1-j))};
/* bokstäver i blandad ordning, så att ordet inte syns innan pusslet är löst */
function sdkMix(word,seed){const L=[...word];let r=rng(seed),m=L;for(let t=0;t<40;t++){m=shuffle(r,L);if(m.join('')!==word&&!m.some((ch,i)=>ch===L[i]&&i===0))break}return m.join(', ').replace(/, ([^,]*)$/,' och $1')}
const sdkWrap=(grid,below='')=>`<div class="sdwrap">${grid}${below}</div>`;
/* räknesudoku: talet i rutan är svaret på ett litet tal */
function sdkCalc(p,seed,kind){const r=rng(seed),ex={};p.sol.forEach((v,i)=>{if(!p.giv[i])return;const t=v+1;let s;
  const plus=()=>{const a=ri(r,1,t-1);return `${a}+${t-a}`},minus=()=>{const b=ri(r,1,9-t);return `${t+b}${MIN}${b}`};
  if(kind==='gange'){const f={1:['5−4','9−8'],2:['2·1','8−6'],3:['1·3','9−6','5−2'],4:['2·2','7−3','1·4'],5:['5·1','10−5','2+3'],6:['2·3','3·2','10−4']}[t];s=f[ri(r,0,f.length-1)].replace('−',MIN).replace(/·/,MUL)}
  else s=t>=2&&(r()<.55||t===9)?plus():minus();ex[i]=s});
 return (v,i)=>`<b class="sdx">${ex[i]}</b>`}

/* ---------- Matte: Sudokuskogen (3 tassar) ---------- */
function bookM14(){const P=[];const R4='Varje rad, kolumn och block ska ha 1, 2, 3 och 4 en gång var.';
 const f=sdkP('m14_skog'),FR=['acorn','pinecone','mushroom','strawberry'],FN={acorn:'ekollon',pinecone:'kotte',mushroom:'svamp',strawberry:'jordgubbe'};
 const pick=v=>`<div class="sdpk">${FR.map((n,k)=>selOk(art(n,5.8),'pick',k===v)).join('')}</div>`;
 P.push(A('Skogssudoku','Ett block är en fyrkant med tjock kant runt fyra rutor. Varje rad, kolumn och block ska ha alla fyra sakerna från skogen en gång var. Tryck på det som saknas i varje tom ruta.',sdkWrap(sdkGrid(f,{sym:v=>art(FR[v],11),inp:pick}),`<div class="sdkey">${FR.map(n=>art(n,8)).join('')}</div>`),sdkKey(f,v=>FN[FR[v]],', ')));
 const t=sdkP('m14_tarning');
 P.push(A('Tärningssudoku','Räkna prickarna på tärningarna. Skriv siffran som saknas i varje tom ruta. '+R4,sdkWrap(sdkGrid(t,{sym:v=>dice(v+1,10.5)})),sdkKey(t)));
 const pl=sdkP('m14_plus');
 P.push(A('Räkna först','I några rutor står ett litet tal. Räkna ut svaret – det är siffran som står i rutan. Lös sedan sudokut. '+R4,sdkWrap(sdkGrid(pl,{sym:sdkCalc(pl,14,'pm')})),sdkKey(pl)));
 const o=sdkP('m14_ord'),ORD=['ett','två','tre','fyra'];
 P.push(A('Siffror i ord','Talen står med bokstäver. Skriv siffror i de tomma rutorna. '+R4,sdkWrap(sdkGrid(o,{sym:v=>`<b class="sdx w">${ORD[v]}</b>`})),sdkKey(o)));
 const u=sdkP('m14_udda');
 P.push(A('Udda och jämna','I de grå rutorna står ett jämnt tal: 2 eller 4. I de vita rutorna står ett udda tal: 1 eller 3. '+R4,sdkWrap(sdkGrid(u),`<div class="sdlegend"><span><i class="ev"></i>2 eller 4</span><span><i></i>1 eller 3</span></div>`),sdkKey(u)));
 const d=sdkP('m14_diag');
 P.push(A('Kryss-sudoku','Samma regel som förut. Nu ska också de två blå diagonalerna ha 1, 2, 3 och 4 en gång var.',sdkWrap(sdkGrid(d)),sdkKey(d)));
 const s=sdkP('m14_summa');
 P.push(A('Summasudoku','Rutor inom samma streckade ram hör ihop. Talet i hörnet är vad de två siffrorna blir tillsammans. 2 och 3 i en grupp med talet 5 stämmer. '+R4,sdkWrap(sdkGrid(s)),sdkKey(s)));
 const R6='Nu finns siffrorna 1–6. Varje rad, kolumn och block ska ha 1–6 en gång var.';
 const x1=sdkP('m14_sex1');
 P.push(A('Den första sexan','Ett större sudoku! Nu är varje block 2 rader högt och 3 rutor brett. '+R6,sdkWrap(sdkGrid(x1)),sdkKey(x1)));
 const xp=sdkP('m14_sexplus');
 P.push(A('Räkna först, 6 × 6','Räkna ut de små talen först. Svaret är siffran i rutan. '+R6,sdkWrap(sdkGrid(xp,{sym:sdkCalc(xp,19,'pm')})),sdkKey(xp)));
 const x2=sdkP('m14_sex2');
 P.push(A('Fler tomma rutor','Leta efter en rad, kolumn eller ruta där bara en siffra fattas. Börja där. '+R6,sdkWrap(sdkGrid(x2)),sdkKey(x2)));
 const x3=sdkP('m14_sex3');
 P.push(A('Den kluriga sexan','Det svåraste sudokut i boken. Titta på raden, kolumnen och rutan tillsammans. '+R6,sdkWrap(sdkGrid(x3)),sdkKey(x3)));
 P.push(A('Mitt eget sudoku','Skriv 1, 2, 3 och 4 så att varje rad, kolumn och block har alla fyra. Sudda sedan bort några siffror och låt någon annan lösa det!',`<div class="pb-own">${sdkOwn(4,[2,2],18)}</div>`));
 return {id:'m14',subj:'matte',title:'Sudokuskogen',sub:'Sudoku med 4 och 6 siffror',kick:'Sudoku',level:3,facit:true,goal:'Jag kan lösa sudoku med 4 och 6 siffror.',hello:'Hej! Ebba här. I ett sudoku får varje siffra bara stå en gång i varje rad, kolumn och ruta. Det är som att sortera ekollon – allt får sin plats!',cover:{scene:'forest',pose:'squirrel_think',side:'left',props:''},pages:sdkNb(P)}}

/* ---------- Matte: Sudokuberget (4 tassar) ---------- */
function bookM15(){const P=[];const R6='Varje rad, kolumn och block ska ha 1–6 en gång var.';
 const a=sdkP('m15_sex');P.push(A('Uppvärmning','Ett sudoku med 1–6 att börja med. '+R6,sdkWrap(sdkGrid(a)),sdkKey(a)));
 const u=sdkP('m15_udda');P.push(A('Udda och jämna 6 × 6','I de grå rutorna står jämna tal: 2, 4 eller 6. I de vita står udda tal: 1, 3 eller 5. '+R6,sdkWrap(sdkGrid(u),`<div class="sdlegend"><span><i class="ev"></i>2, 4 eller 6</span><span><i></i>1, 3 eller 5</span></div>`),sdkKey(u)));
 const g=sdkP('m15_gange');P.push(A('Räkna först','Räkna ut talen med gånger, plus och minus. Svaret är siffran i rutan. '+R6,sdkWrap(sdkGrid(g,{sym:sdkCalc(g,23,'gange')})),sdkKey(g)));
 const s4=sdkP('m15_summa4');P.push(A('Summarutor','Inga siffror är ifyllda! Rutor inom samma streckade ram hör ihop, och talet i hörnet är vad siffrorna blir tillsammans. I en grupp står olika siffror. Varje rad, kolumn och block ska ha 1–4.',sdkWrap(sdkGrid(s4,{cs:18})),sdkKey(s4)));
 const st=sdkP('m15_storre');P.push(A('Större eller mindre','Varje rad och kolumn ska ha 1, 2, 3 och 4. Den spetsiga sidan av tecknet pekar på det mindre talet: 2 < 3.',sdkWrap(sdkFuto(st)),sdkKey(st)));
 const d=sdkP('m15_diag');P.push(A('Kryss-sudoku 6 × 6','Nu ska också de två blå diagonalerna ha 1–6 en gång var. '+R6,sdkWrap(sdkGrid(d)),sdkKey(d)));
 const s6=sdkP('m15_summa6');P.push(A('Summasudoku 6 × 6','Talet i hörnet är vad siffrorna i gruppen blir tillsammans. I en grupp står olika siffror. '+R6,sdkWrap(sdkGrid(s6)),sdkKey(s6)));
 const pu=sdkP('m15_pussel');P.push(A('Pusselsudoku','Här är rutorna inte fyrkantiga. Varje rad, kolumn och färgat område ska ha 1, 2, 3, 4 och 5 en gång var.',sdkWrap(sdkGrid(pu)),sdkKey(pu)));
 const R9='Varje rad, kolumn och block ska ha 1–9 en gång var.';
 const n1=sdkP('m15_nio1');P.push(A('Det stora sudokut','Ett riktigt sudoku med 1–9! Varje block är 3 × 3 rutor. '+R9+' Börja där det redan står många siffror.',sdkWrap(sdkGrid(n1)),sdkKey(n1,v=>v+1,'')));
 const n2=sdkP('m15_nio2');P.push(A('Stort sudoku igen','Fler tomma rutor den här gången. '+R9,sdkWrap(sdkGrid(n2)),sdkKey(n2,v=>v+1,'')));
 P.push(A('Mitt eget sudoku','Fyll i hela rutnätet med 1–6 så att reglerna stämmer. Sudda bort hälften av siffrorna och låt någon annan lösa det!',`<div class="pb-own">${sdkOwn(6,[2,3],13.4)}</div>`));
 return {id:'m15',subj:'matte',title:'Sudokuberget',sub:'6 × 6, summor och det stora sudokut',kick:'Sudoku',level:4,facit:true,goal:'Jag kan lösa sudoku med 6 och 9 siffror.',hello:'Hej! Ebba här. Nu klättrar vi högre: större sudoku, summor och till sist ett riktigt sudoku med nio siffror.',cover:{scene:'forest',pose:'squirrel_wave',props:''},pages:sdkNb(P)}}

/* ---------- Matte: Sudokumästaren (5 tassar) ---------- */
function bookM16(){const P=[];const R9='Varje rad, kolumn och block ska ha 1–9 en gång var.';
 const n1=sdkP('m16_nio1');P.push(A('Stort sudoku','Ett sudoku med många tomma rutor. '+R9,sdkWrap(sdkGrid(n1)),sdkKey(n1,v=>v+1,'')));
 const k1=sdkP('m16_ken_plus');P.push(A('Räknerutor med plus','Varje rad och kolumn ska ha 1, 2, 3 och 4. Talen i en färgad grupp blir tillsammans talet i hörnet. Står det bara ett tal är det siffran i rutan.',sdkWrap(sdkGrid(k1,{ken:true,cs:18})),sdkKey(k1)));
 const k2=sdkP('m16_ken_mix');P.push(A('Räknerutor med + − ×','Tecknet visar hur siffrorna räknas. 2− betyder att skillnaden mellan dem är 2. 6× betyder att de blir 6 när man tar dem gånger varandra. Varje rad och kolumn ska ha 1–4.',sdkWrap(sdkGrid(k2,{ken:true,cs:18})),sdkKey(k2)));
 const st=sdkP('m16_storre5');P.push(A('Större eller mindre 5 × 5','Varje rad och kolumn ska ha 1–5. Den spetsiga sidan av tecknet pekar på det mindre talet.',sdkWrap(sdkFuto(st)),sdkKey(st)));
 const pu=sdkP('m16_pussel6');P.push(A('Pusselsudoku 6 × 6','Varje rad, kolumn och färgat område ska ha 1–6 en gång var.',sdkWrap(sdkGrid(pu)),sdkKey(pu)));
 const d=sdkP('m16_diag9');P.push(A('Kryss-sudoku 9 × 9','Också de två blå diagonalerna ska ha 1–9. '+R9,sdkWrap(sdkGrid(d)),sdkKey(d,v=>v+1,'')));
 const s6=sdkP('m16_summa6');P.push(A('Summasudoku','Bara några siffror är ifyllda. Talet i hörnet är vad gruppens siffror blir tillsammans, och i en grupp står olika siffror. Varje rad, kolumn och block ska ha 1–6.',sdkWrap(sdkGrid(s6)),sdkKey(s6)));
 const k5=sdkP('m16_ken5');P.push(A('Räknerutor 5 × 5','Nu med alla fyra räknesätt: + − × och ÷ (delat med). Varje rad och kolumn ska ha 1–5.',sdkWrap(sdkGrid(k5,{ken:true,cs:15})),sdkKey(k5)));
 const n2=sdkP('m16_nio2');P.push(A('Mästarprovet','Det svåraste sudokut i hela skogen. Ta god tid på dig! '+R9,sdkWrap(sdkGrid(n2)),sdkKey(n2,v=>v+1,'')));
 P.push(A('Mina egna räknerutor','Skriv 1–4 så att varje rad och kolumn har alla fyra. Rita grupper runt rutorna och skriv tal och tecken i hörnen. Sudda bort siffrorna och låt någon annan lösa det!',`<div class="pb-own">${sdkOwn(4,null,18)}</div>`));
 return {id:'m16',subj:'matte',title:'Sudokumästaren',sub:'Stora sudoku och räknerutor',kick:'Sudoku',level:5,facit:true,goal:'Jag kan lösa stora sudoku och räknerutor med alla räknesätt.',hello:'Hej mästare! Ebba här. Här är de svåraste pusslen jag har hittat i skogen. Pröva, sudda och pröva igen.',cover:{scene:'dusk',pose:'squirrel_think',props:''},pages:sdkNb(P)}}

/* ---------- Bokstavssudoku: ett ord gömmer sig i rutnätet ---------- */
function sdkWordPage(key,word,line,seed,o={}){const p=sdkP(key),n=p.n,L=[...word],hl=sdkLine(n,line);
 const where={r:'i den gula raden',c:'i den gula kolumnen',d:'i den gula diagonalen',a:'i den gula diagonalen'}[line[0]];
 const rule=n===4?'Varje rad, kolumn och block ska ha alla fyra en gång var.':'Varje rad, kolumn och block ska ha alla sex en gång var.';
 const sym=o.pics?(v=>artFit(o.pics[v],n===4?11:9.6,n===4?11:9.6,true)):(v=>`<b class="sdl">${L[v]}</b>`);
 const head=o.pics?`Varje bild står för den första bokstaven i vad den heter.`:`Bokstäverna är ${sdkMix(word,seed)}.`;
 const ins=`${head} ${rule} ${o.find||`När du är klar står ett ord ${where}.`}`;
 return {p,hl,ins,grid:sdkGrid(p,{sym,inp:v=>sdkIn(L[v],'txt sdi'),hl,hl2:o.hl2,cs:o.cs||(n===4?15.6:o.pics?11.6:11)}),key:sdkKey(p,v=>L[v],'')}}
/* frågan efter pusslet: tryck på (ringa in) rätt bild eller ord */
const sdkAsk=(q,items,ok,pic=true)=>`<div class="sdask"><p class="p">${q}</p><div class="sdopts">${choice(items.map(x=>pic?artFit(x,11,10,true):`<span class="word sm">${x}</span>`),ok)}</div></div>`;
const sdkWrite=(q)=>`<div class="sdask col"><p class="p">${q}</p>${freeLine(78,7)}</div>`;

/* ---------- Svenska: Bokstavssudoku (3 tassar) ---------- */
function bookS12(){const P=[];const pg=(t,key,word,line,seed,ask,ans,o)=>{const w=sdkWordPage(key,word,line,seed,o);P.push(A(t,w.ins,sdkWrap(w.grid,ask),[...w.key,'Ordet: '+word+(ans?' · '+ans:'')]))};
 pg('Djuret i raden','s12_hund','HUND','r0',3,sdkAsk('Vad säger djuret?',['Mjau','Voff','Mu'],1,false),'Voff',{find:'När du är klar står ett djur i den gula raden.'});
 pg('Ordet i kolumnen','s12_fisk','FISK','c0',5,sdkAsk('Var simmar den?',['nest','lake3','tree'],1),'i vattnet',{find:'När du är klar står ett djur i den gula kolumnen.'});
 pg('Snett över rutnätet','s12_mane','MÅNE','d0',7,sdkAsk('Vilken bild passar ordet? Tryck på den.',['sun3','cloud3','moon3'],2),'månen');
 pg('Bilder blir bokstäver','s12_moln','MOLN','r3',0,sdkAsk('Vad kan falla från ett sådant?',['apple','snowflake3','fish'],1),'snö',{pics:['mouse','cheese','lion','key'],find:'Bokstäverna är L, M, N och O. Skriv dem i de tomma rutorna och läs den gula raden.'});
 pg('Något att äta','s12_brod','BRÖD','r2',9,sdkAsk('Vilken bild passar ordet? Tryck på den.',['cheese','milk','bread'],2),'bröd');
 pg('Något att ha på sig','s12_skor','SKOR','c3',11,sdkAsk('Var har du dem?',['på huvudet','på fötterna','på händerna'],1,false),'på fötterna');
 pg('På bondgården','s12_gris','GRIS','r1',13,sdkAsk('Tryck på rätt djur.',['cow','pig','sheep'],1),'grisen');
 {const w=sdkWordPage('s12_leka','LEKA','r0',15,{hl2:sdkLine(4,'c2'),find:'Sedan står ett ord i den gula raden och ett annat i den blå kolumnen, med samma bokstäver!'});
  P.push(A('Två ord på en gång',w.ins,sdkWrap(w.grid,sdkAsk('Vilket ord passar? Vi ska ___ kurragömma.',['kela','leka'],1,false)),[...w.key,'Raden: LEKA · Kolumnen: KELA · leka']))}
 pg('Ett stort bokstavssudoku','s12_vinter','VINTER','r0',17,sdkAsk('Vad passar då?',['sandals','snowman','sunhat'],1),'snögubben',{find:'När du är klar står en årstid i den gula raden.'});
 P.push(A('Mitt eget bokstavssudoku','Välj ett ord med fyra olika bokstäver, till exempel KORV. Skriv ordet i översta raden och fyll i resten så att reglerna stämmer.',`<div class="pb-own">${sdkOwn(4,[2,2],18)}</div>`));
 return {id:'s12',subj:'svenska',title:'Bokstavssudoku',sub:'Sudoku med bokstäver och hemliga ord',kick:'Bokstavssudoku',level:3,facit:true,goal:'Jag kan lösa sudoku med bokstäver och läsa det hemliga ordet.',hello:'Hej! Otto här. I de här sudokuna står bokstäver i stället för siffror. När du är klar gömmer sig ett ord i de gula rutorna.',cover:{scene:'forest',pose:'owl_read',props:''},pages:sdkNb(P)}}

/* ---------- Svenska: Ordsudoku (4 tassar) ---------- */
function bookS13(){const P=[];const pg=(t,key,word,line,seed,ask,ans,o)=>{const w=sdkWordPage(key,word,line,seed,o);P.push(A(t,w.ins,sdkWrap(w.grid,ask),[...w.key,'Ordet: '+word+(ans?' · '+ans:'')]))};
 pg('En veckodag','s13_fredag','FREDAG','r0',21,sdkAsk('Vilken dag kommer efter?',['torsdag','lördag','söndag'],1,false),'lördag',{find:'När du är klar står en veckodag i den gula raden.'});
 pg('Bilder och bokstäver','s13_skolan','SKOLAN','r5',0,sdkAsk('Vad tar du med dig dit?',['pan','boat','backpack'],2),'ryggsäcken',{pics:['sun3','cat','cheese','lion','monkey','key'],find:'Bokstäverna är A, K, L, N, O och S. Läs den gula raden när du är klar.'});
 pg('Dagen snett över','s13_mandag','MÅNDAG','d0',23,sdkAsk('Vilken dag kommer före?',['söndag','tisdag','lördag'],0,false),'söndag',{find:'När du är klar står en veckodag i den gula diagonalen.'});
 pg('Gåtan i kolumnen','s13_fjaril','FJÄRIL','c0',25,sdkAsk('Först var jag en larv. Nu har jag vingar och flyger bland blommorna. Vem är jag? Tryck på rätt bild.',['caterpillar','bird','butterfly'],2),'fjärilen',{cs:10,find:'När du är klar står svaret på gåtan nedanför i den gula kolumnen.'});
 pg('En årstid','s13_hosten','HÖSTEN','c5',27,sdkAsk('Vad ser du då?',['sunglasses','leafpile','icecream'],1),'löven faller',{find:'När du är klar står en årstid i den gula kolumnen.'});
 pg('Vem hoppar där?','s13_grodan','GRODAN','c2',29,sdkAsk('Jag är grön, hoppar och bor vid dammen. Vem är jag? Tryck på rätt bild.',['snail','frog','fish'],1),'grodan',{cs:10.6,find:'När du är klar står svaret på gåtan nedanför i den gula kolumnen.'});
 P.push(A('Mitt eget ordsudoku','Välj ett ord med sex olika bokstäver, till exempel BÄVERN eller FLICKA. Skriv ordet i en rad och fyll i resten så att reglerna stämmer.',`<div class="pb-own">${sdkOwn(6,[2,3],13.4)}</div>`));
 return {id:'s13',subj:'svenska',title:'Ordsudoku',sub:'Sex bokstäver, gåtor och veckodagar',kick:'Ordsudoku',level:4,facit:true,goal:'Jag kan lösa ordsudoku med sex bokstäver.',hello:'Hej! Otto här. Nu blir sudokuna större, med sex bokstäver. Ordet i de gula rutorna är svaret på en fråga eller en gåta.',cover:{scene:'forest',pose:'owl',props:''},pages:sdkNb(P)}}

/* ---------- Svenska: Hemliga ord (5 tassar) ---------- */
function bookS14(){const P=[];const pg=(t,key,word,line,seed,riddle,write,o={})=>{const w=sdkWordPage(key,word,line,seed,{cs:o.pics?9.8:9.4,...o});P.push(A(t,w.ins,sdkWrap(w.grid,sdkWrite((riddle?`<i class="sdriddle">${riddle}</i> `:'')+write)),[...w.key,'Ordet: '+(o.show||word),'Meningen skriver barnet själv.']))};
 pg('Gåtan i havet','s14_delfin','DELFIN','r0',31,'Gåta: Jag bor i havet men är ingen fisk. Jag andas luft och hoppar högt över vågorna.','Skriv en mening om djuret.',{find:'När du är klar står svaret på gåtan i den gula raden.'});
 pg('Två ord i en rad','s14_solbat','SOLBÅT','r3',33,'','Skriv en mening där båda orden finns med.',{find:'När du är klar står två korta ord bredvid varandra i den gula raden.',show:'SOL och BÅT'});
 pg('Huset på ryggen','s14_snigel','SNIGEL','c1',35,'Gåta: Jag bär mitt hus på ryggen och lämnar ett blankt spår efter mig.','Skriv en mening om djuret.',{find:'När du är klar står svaret på gåtan i den gula kolumnen.'});
 pg('Bilder i diagonalen','s14_skogen','SKOGEN','d0',0,'','Vad kan du höra där? Skriv en mening.',{pics:['sun3','cat','cheese','pig','elephant','key'],find:'Bokstäverna är E, G, K, N, O och S. Läs den gula diagonalen när du är klar.'});
 pg('Ute i rymden','s14_planet','PLANET','a0',37,'Gåta: Jorden är en sådan. Den snurrar runt solen.','Skriv en mening med ordet.',{find:'När du är klar står svaret på gåtan i den gula diagonalen. Läs uppifrån och ner.'});
 pg('Två ord igen','s14_bilsko','BILSKO','r2',39,'','Skriv en mening där båda orden finns med.',{find:'När du är klar står två korta ord bredvid varandra i den gula raden.',show:'BIL och SKO'});
 pg('De flyger söderut','s14_faglar','FÅGLAR','c4',41,'Gåta: Många av oss flyger söderut när det blir kallt. Siri är en av oss.','Skriv vart Siri flyger på hösten.',{find:'När du är klar står svaret på gåtan i den gula kolumnen.'});
 P.push(A('Min egen gåta','Tänk ut ett ord med sex olika bokstäver. Gör ett sudoku där ordet står i en rad, och skriv en gåta om ordet under. Låt någon annan lösa det!',`<div class="pb-own" style="flex-direction:column;gap:3cqw">${sdkOwn(6,[2,3],10.6)}<div class="draw" style="flex:none;width:86cqw;height:20cqw"><span class="lab">Min gåta</span></div></div>`));
 return {id:'s14',subj:'svenska',title:'Hemliga ord',sub:'Ordsudoku, gåtor och egna meningar',kick:'Hemliga ord',level:5,facit:true,goal:'Jag kan hitta hemliga ord och skriva meningar med dem.',hello:'Hej! Otto här. Varje sudoku gömmer ett hemligt ord. Lös pusslet, knäck gåtan och skriv en egen mening.',cover:{scene:'dusk',pose:'owl_think',props:''},pages:sdkNb(P)}}

/* ---------- Engelska: bild- och ordsudoku ---------- */
function sdkEngPage(key,words,o={}){const p=sdkP(key),n=p.n;
 const sym=o.pics?(v=>artFit(o.pics[v],n===4?11.5:9.8,n===4?11.5:9.8,true)):o.given?(v=>`<b class="sdx w">${o.given[v]}</b>`):(v=>`<b class="sdx w en">${words[v]}</b>`);
 const grid=sdkGrid(p,{sym,inp:v=>sdkWordIn(words[v]),cls:'words',cs:n===4?18.5:12.6});
 const bank=`<div class="sdbank">${[...words].sort().map(w=>`<span class="chip">${w}</span>`).join('')}</div>`;
 return {grid:sdkWrap(grid,o.noBank?'':bank),key:sdkKey(p,v=>words[v],', ')}}

/* ---------- Engelska: Sudoku fun! (3 tassar) ---------- */
function bookE6(){const P=[];const R='Varje rad, kolumn och block ska ha alla fyra en gång var.';
 const nu=sdkEngPage('e6_numbers',['one','two','three','four']);P.push(A('Numbers','Talen står på engelska. Skriv det engelska ordet i de tomma rutorna. '+R,nu.grid,nu.key));
 const co=sdkEngPage('e6_colours',['red','yellow','green','blue'],{pics:['apple','banana','frog','mitten']});P.push(A('Colours','Vilken färg har saken? Skriv färgen på engelska i de tomma rutorna. '+R,co.grid,co.key));
 const an=sdkEngPage('e6_animals',['cat','dog','fish','bird'],{pics:['cat','dog','fish','bird']});P.push(A('Animals','Skriv djurets namn på engelska i de tomma rutorna. '+R,an.grid,an.key));
 const fa=sdkEngPage('e6_farm',['cow','pig','hen','sheep'],{pics:['cow','pig','hen','sheep']});P.push(A('On the farm','Djuren på bondgården. Skriv namnet på engelska. '+R,fa.grid,fa.key));
 {const w=sdkWordPage('e6_bird','BIRD','r0',43,{find:'När du är klar står ett engelskt ord i den gula raden.'});P.push(A('Secret word',w.ins,sdkWrap(w.grid,sdkAsk('Vilken bild passar ordet? Tryck på den.',['fish','bird','cat'],1)),[...w.key,'Ordet: BIRD · fågeln']))}
 {const w=sdkWordPage('e6_fish','FISH','c1',45,{find:'När du är klar står ett engelskt ord i den gula kolumnen.'});P.push(A('Another secret word',w.ins,sdkWrap(w.grid,sdkAsk('Vilken bild passar ordet? Tryck på den.',['fish','dog','bird'],0)),[...w.key,'Ordet: FISH · fisken']))}
 const cl=sdkEngPage('e6_clothes',['hat','sock','boot','mitten'],{pics:['hat','sock','boot','mitten']});P.push(A('Clothes','Kläder på engelska. Skriv ordet i de tomma rutorna. '+R,cl.grid,cl.key));
 const fo=sdkEngPage('e6_mixed',['milk','egg','bread','cheese'],{pics:['milk','egg','bread','cheese']});P.push(A('Food','Mat på engelska. Skriv ordet i de tomma rutorna. '+R,fo.grid,fo.key));
 P.push(A('Make your own','Gör ett eget sudoku med fyra engelska ord, till exempel fyra djur. Skriv orden så att reglerna stämmer, sudda bort några och låt någon annan lösa det!',`<div class="pb-own">${sdkOwn(4,[2,2],18)}</div>`));
 return {id:'e6',subj:'eng',title:'Sudoku fun!',sub:'Ord- och bildsudoku',kick:'Sudoku',level:3,facit:true,noSay:true,goal:'Jag kan lösa sudoku med engelska ord.',hello:'Hi! Ruben här. I de här sudokuna står engelska ord och bilder. Skriv orden du redan kan!',cover:{scene:'meadow',pose:'fox',props:''},pages:sdkNb(P)}}

/* ---------- Engelska: Super sudoku! (4 tassar) ---------- */
function bookE7(){const P=[];const R='Varje rad, kolumn och block ska ha alla sex en gång var.';
 {const w=sdkWordPage('e7_friday','FRIDAY','r0',47,{cs:10.2,find:'När du är klar står en engelsk veckodag i den gula raden.'});P.push(A('Day of the week',w.ins,sdkWrap(w.grid,sdkAsk('Which day comes after? (Vilken dag kommer efter?)',['Sunday','Thursday','Saturday'],2,false)),[...w.key,'Ordet: FRIDAY · Saturday']))}
 const nu=sdkEngPage('e7_numbers',['one','two','three','four','five','six']);P.push(A('Numbers 1–6','Skriv talen med engelska ord i de tomma rutorna. '+R,nu.grid,nu.key));
 const co=sdkEngPage('e7_colours',['red','yellow','green','blue','orange','pink'],{pics:['apple','banana','frog','mitten','carrot','pig']});P.push(A('Six colours','Vilken färg har saken? Skriv färgen på engelska. '+R,co.grid,co.key));
 const fa=sdkEngPage('e7_farm',['cat','dog','cow','pig','sheep','hen'],{pics:['cat','dog','cow','pig','sheep','hen']});P.push(A('Six animals','Skriv djurens namn på engelska. '+R,fa.grid,fa.key));
 {const w=sdkWordPage('e7_frog','FROG','d0',49,{cs:14,find:'När du är klar står svaret på gåtan i den gula diagonalen.'});P.push(A('Riddle',w.ins,sdkWrap(w.grid,sdkAsk('It is green. It can jump. It likes water. (Den är grön, kan hoppa och tycker om vatten.) Tryck på rätt bild.',['frog','fish','cat'],0)),[...w.key,'Ordet: FROG · grodan']))}
 {const w=sdkWordPage('e7_monday','MONDAY','c3',51,{cs:10.2,find:'När du är klar står en engelsk veckodag i den gula kolumnen.'});P.push(A('Another day',w.ins,sdkWrap(w.grid,sdkAsk('Which day comes before? (Vilken dag kommer före?)',['Tuesday','Sunday','Friday'],1,false)),[...w.key,'Ordet: MONDAY · Sunday']))}
 const sw=sdkEngPage('e7_swedish',['fish','bird','horse','frog'],{given:['fisk','fågel','häst','groda']});P.push(A('In English, please!','De ifyllda rutorna står på svenska. Skriv på engelska i de tomma rutorna. Varje rad, kolumn och block ska ha alla fyra djuren en gång var.',sw.grid,sw.key));
 P.push(A('Make your own','Gör ett eget sudoku med sex engelska ord. Skriv orden så att reglerna stämmer, sudda bort några och låt någon annan lösa det!',`<div class="pb-own">${sdkOwn(6,[2,3],13.4)}</div>`));
 return {id:'e7',subj:'eng',title:'Super sudoku!',sub:'Sex ord, veckodagar och gåtor',kick:'Sudoku',level:4,facit:true,noSay:true,goal:'Jag kan lösa stora sudoku med engelska ord.',hello:"Hi! Ruben här. Nu blir sudokuna större, med sex engelska ord. Ready?",cover:{scene:'meadow',pose:'fox_think',props:''},pages:sdkNb(P)}}
