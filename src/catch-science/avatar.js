// 동물 캐릭터 — 모두 직접 그린 SVG. 코드는 숫자 7개: 동물-털색-모자-옷-얼굴-소품-배경
const AV = {
  animal:['고양이','강아지','토끼','곰','판다','여우','펭귄','개구리','병아리','햄스터','코알라','수달','오리','호랑이','사자','독수리'],
  fur:['원래 색','치즈','초코','크림','회색','하늘','분홍','민트','보라'],
  hat:['없음','학사모','비니','왕관','밀짚모자','마법사 모자','안전모','베레모','꽃 화관','고깔모자','리본','헤드폰','물안경','과학자 머리','번개 머리띠','불꽃 모자','황금 월계관','우주 헬멧','새싹'],
  top:['없음','실험 가운','후드티','줄무늬 티','멜빵바지','우주복','교복','망토','원피스','한복','화가 앞치마','패딩','마법사 로브','황금 가운'],
  face:['없음','동그란 안경','선글라스','보안경','하트 볼','별 스티커','콧수염','주근깨'],
  item:['없음','비커','연필','돋보기','자석','붓','별 봉','화분','풍선','확성기','황금 붓','트로피'],
  bg:['노랑','하늘','분홍','연두','보라','주황','남색','하양','우주','무지개']
};
const AV_KEYS = ['animal','fur','hat','top','face','item','bg'];
const AV_BG = ['#ffd23f','#8fd8ff','#ffb3cd','#b9e769','#c9b6ff','#ff9d5c','#34407a','#ffffff','#1c1b4b','#ff8f8f'];
const avParse = s => { const a=String(s||'').split('-').map(n=>parseInt(n,10)||0); return AV_KEYS.map((k,i)=>Math.max(0,Math.min(AV[k].length-1,a[i]||0))); };
const avRandom = () => { const r=n=>Math.floor(Math.random()*n); return [r(16),Math.random()<.6?0:r(9),r(13),1+r(11),Math.random()<.5?0:r(8),r(9),r(8)].join('-'); };
let avId = 0;
function avatar(code, opt={}) {
  const [an,fu,hat,top,face,item,bg] = avParse(code), O='#2a2036', id='av'+(++avId);
  const base = [['#9aa3b5','#e6e9f0'],['#e0a866','#fff0d9'],['#ffffff','#ffe9ef'],['#a9713f','#ecd0ab'],['#ffffff','#ffffff'],['#f0813a','#fff4e8'],['#3a4560','#ffffff'],['#7cc653','#d9f3b4'],['#ffd84d','#fff1ae'],['#f2bd7c','#fffaf0'],['#a4acba','#e8ebf1'],['#8a5f45','#ecd3b6'],['#ffffff','#fffdf5'],['#ffa23a','#fff6e8'],['#f6bd55','#fff1d2'],['#6d4a36','#ffffff']][an];
  const pal = [null,['#ffc266','#fff2d6'],['#7a4e35','#dcb795'],['#fff1d6','#ffffff'],['#8d93a3','#dfe3ea'],['#8ccdf2','#e4f6ff'],['#ffaac4','#ffe8ef'],['#86dcc0','#e2faf1'],['#b9a1f0','#efe8ff']][fu];
  const [F,L] = pal || base, dark = an===4 ? (pal?'#4a3b58':'#33303d') : F;
  const st = `stroke="${O}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`, sn=`stroke="${O}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
  const el=(x,y,rx,ry,f,s=st,t='')=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${f}" ${s} ${t}/>`, p=(d,f='none',s=st)=>`<path d="${d}" fill="${f}" ${s}/>`, no='stroke="none"';
  let o='';
  // ── 뒤쪽: 망토, 꼬리, 귀
  if(top===7) o+=p('M72 138 Q44 176 42 208 Q70 216 100 212 Q130 216 158 208 Q156 176 128 138Z','#d8343f');
  if(top!==7){
    if(an===0) o+=p('M132 196 Q166 200 164 172 Q162 158 152 162','none',`stroke="${O}" stroke-width="17" stroke-linecap="round"`)+p('M132 196 Q166 200 164 172 Q162 158 152 162','none',`stroke="${F}" stroke-width="8" stroke-linecap="round"`);
    if(an===13||an===14) o+=p('M132 196 Q164 200 166 170','none',`stroke="${O}" stroke-width="15" stroke-linecap="round"`)+p('M132 196 Q164 200 166 170','none',`stroke="${F}" stroke-width="6" stroke-linecap="round"`)+(an===14?el(166,166,10,12,'#a8562a'):p('M157 190 L163 197 M163 180 L172 182','none',`stroke="${O}" stroke-width="4" stroke-linecap="round"`));
    if(an===12) o+=p('M128 196 Q152 200 160 178 Q146 176 130 182Z',F);
    if(an===15) o+=p('M126 194 L152 212 L158 200 L168 204 L160 184 Q144 176 128 180Z',F);
    if(an===5) o+=p('M126 200 Q176 206 172 160 Q150 160 142 182Z',F)+p('M172 160 Q158 160 152 171 Q162 176 172 176Z',L);
    if(an===1) o+=p('M130 192 Q156 190 154 170 Q142 168 130 180Z',F);
    if(an===11) o+=p('M128 204 Q166 214 172 190 Q152 186 130 190Z',F);
  }
  const ear=(l,r)=>l+(r||`<g transform="translate(200 0) scale(-1 1)">${l}</g>`);
  if(an===0) o+=ear(p('M50 74 L46 26 Q48 20 55 24 L90 46Z',F)+p('M58 60 L56 38 L76 50Z','#ffb0c0',no));
  if(an===2) o+=ear(p('M66 56 Q48 -2 68 2 Q92 6 90 50Z',F)+p('M71 46 Q62 12 71 14 Q82 18 81 44Z','#ffb0c0',no));
  if(an===3) o+=ear(el(56,48,18,18,F)+el(57,50,9,9,L,no));
  if(an===4) o+=ear(el(54,48,18,18,dark));
  if(an===5) o+=ear(p('M46 78 L36 18 Q38 12 46 16 L94 44Z',F)+p('M36 18 Q38 12 46 16 L58 24 L42 42Z',O,no));
  if(an===9) o+=ear(el(58,46,15,15,F)+el(59,48,8,8,'#ffb9c4',no));
  if(an===10) o+=ear(el(46,66,28,27,F)+el(48,68,16,15,'#ffc6d2',no));
  if(an===11) o+=ear(el(50,60,12,12,F));
  if(an===13||an===14) o+=ear(el(56,50,16,16,F)+el(57,52,8,8,an===13?L:'#ffb9a0',no));
  if(an===12) o+=p('M94 42 Q84 16 100 24 Q104 6 114 20 Q126 18 108 42Z',F);
  if(an===15) o+=p('M82 44 Q72 20 90 28 Q94 8 104 24 Q118 12 116 42Z',L);
  if(an===8) o+=p('M92 42 Q82 18 96 24 Q100 8 108 24 Q120 20 108 42Z',F);
  // ── 발과 몸
  const foot = an===6||an===8||an===12||an===15 ? '#ff9f2e' : an===4?dark : top===5?'#cfd6e6' : F;
  o+=el(82,210,17,9,foot)+el(118,210,17,9,foot);
  const B = top===8||top===12 ? 'M74 134 Q58 176 50 200 Q100 214 150 200 Q142 176 126 134Z' : top===9 ? 'M74 134 Q52 172 48 202 Q100 216 152 202 Q148 172 126 134Z' : top===11 ? 'M70 134 Q54 158 60 198 Q100 212 140 198 Q146 158 130 134Z' : 'M74 134 Q60 166 66 200 Q100 212 134 200 Q140 166 126 134Z';
  o+=`<clipPath id="${id}"><path d="${B}"/></clipPath>`;
  const col=[F,'#ffffff','#5b7cfa','#ffffff','#fff3d0','#eef2fb','#ffffff',F,'#ff8fb0','#ffd9e4','#ffffff','#38c0a8','#5a3fb0','#ffd23f'][top];
  let deco='';
  if(top===0||top===7) deco=el(100,184,24,28,L,no);
  if(top===1) deco=p('M84 130 L100 160 L116 130Z','#8fd8ff',sn)+p('M100 160 V212','none',sn)+p('M112 172 H126 V186 H112Z','#fff',sn)+p('M117 172 V164','none','stroke="#e03b3b" stroke-width="4" stroke-linecap="round"')+el(94,176,2.6,2.6,O,no)+el(94,190,2.6,2.6,O,no);
  if(top===2) deco=p('M78 178 H122 L128 200 H72Z','#4664dd',sn)+p('M90 136 V158 M110 136 V158','none','stroke="#fff" stroke-width="4" stroke-linecap="round"');
  if(top===3) deco=[142,160,178,196].map(y=>`<path d="M50 ${y} Q100 ${y+10} 150 ${y}" fill="none" stroke="#e8503f" stroke-width="9"/>`).join('');
  if(top===4) deco=p('M56 172 H78 V152 H122 V172 H144 V214 H56Z','#3f6fc4',sn)+p('M80 154 L76 132 M120 154 L124 132','none','stroke="#3f6fc4" stroke-width="8"')+el(83,158,4,4,'#ffd23f',no)+el(117,158,4,4,'#ffd23f',no)+p('M90 170 H110 V184 H90Z','#5b8be0',sn);
  if(top===5) deco=p('M80 160 H120 V184 H80Z','#c7d0e4',sn)+el(90,168,4,4,'#ff5a4e',no)+el(101,168,4,4,'#ffd23f',no)+el(112,168,4,4,'#49c46b',no)+p('M87 177 H113','none',sn)+p('M50 194 H150','none','stroke="#ff8a3d" stroke-width="6"');
  if(top===6) deco=p('M50 130 H88 L100 214 H50Z M150 130 H112 L100 214 H150Z','#2f3a63',sn)+p('M100 144 L86 136 V154Z M100 144 L114 136 V154Z','#e8503f',sn);
  if(top===8) deco=p('M44 186 Q100 204 156 186 V220 H44Z','#fff',no)+[[74,166],[100,176],[126,166],[88,152],[113,152]].map(([x,y])=>el(x,y,4,4,'#fff',no)).join('')+p('M86 134 Q100 148 114 134','#fff',sn);
  if(top===9) deco=p('M40 164 Q100 176 160 164 V220 H40Z','#e2456b',sn)+p('M82 130 L104 158 M118 130 L96 158','none','stroke="#fff" stroke-width="7"')+p('M100 158 Q88 176 92 194 M101 158 Q112 172 108 186','none','stroke="#7a4ae0" stroke-width="7" stroke-linecap="round"');
  if(top===10) deco=p('M76 150 H124 L130 212 H70Z','#d9b28a',sn)+el(88,170,6,5,'#ff5a4e',no)+el(108,182,7,5,'#2f6bff',no)+el(96,192,5,4,'#ffd23f',no)+p('M80 150 L84 130 M120 150 L116 130','none','stroke="#d9b28a" stroke-width="6"');
  if(top===11) deco=[156,176,194].map(y=>p(`M48 ${y} Q100 ${y+9} 152 ${y}`,'none','stroke="#239682" stroke-width="4"')).join('')+p('M100 134 V210','none',sn);
  if(top===12) deco=p('M44 186 Q100 204 156 186 V220 H44Z','#ffd23f',no)+[[76,164],[124,166],[92,182],[110,150]].map(([x,y])=>p(`M${x} ${y-6} L${x+2} ${y-2} L${x+6} ${y} L${x+2} ${y+2} L${x} ${y+6} L${x-2} ${y+2} L${x-6} ${y} L${x-2} ${y-2}Z`,'#ffd23f',no)).join('')+p('M84 132 Q100 150 116 132','#6d50c9',sn);
  if(top===13) deco=p('M84 130 L100 160 L116 130Z','#fff',sn)+p('M100 160 V212','none',sn)+p('M112 172 H126 V186 H112Z','#ffe998',sn)+el(94,176,2.6,2.6,O,no)+el(94,190,2.6,2.6,O,no)+p('M72 150 L78 196','none','stroke="#fff" stroke-width="5" stroke-linecap="round"');
  o+=`<path d="${B}" fill="${col}"/><g clip-path="url(#${id})">${deco}</g>`+p(B);
  const sl=[an===4?dark:F,'#fff','#5b7cfa','#fff','#fff3d0','#eef2fb','#2f3a63',an===4?dark:F,'#ffb3cd','#ffd9e4','#fff','#38c0a8','#6d50c9','#ffd23f'][top], hand=an===4?dark:F;
  // ── 소품은 손 뒤에
  const IT=['',
    p('M146 150 H172 M150 150 V176 Q150 184 158 184 H162 Q170 184 170 176 V150','#ffffffcc',sn)+p('M151 165 H169 V176 Q169 182 162 182 H158 Q151 182 151 176Z','#3ec7e8',no)+el(157,158,2.5,2.5,'#3ec7e8',no)+el(164,154,2,2,'#3ec7e8',no),
    p('M150 188 L170 130 L181 134 L161 192 L152 199Z','#ffc62e',sn)+p('M170 130 L173 121 L184 125 L181 134Z','#ff8fa6',sn)+p('M150 188 L161 192 L152 199Z','#fff0d6',sn),
    p('M155 188 L161 164','none','stroke="#2a2036" stroke-width="11" stroke-linecap="round"')+p('M155 188 L161 164','none','stroke="#e8503f" stroke-width="4" stroke-linecap="round"')+el(166,146,17,17,'#d6f3ffcc')+p('M157 141 Q161 135 167 135','none','stroke="#fff" stroke-width="4" stroke-linecap="round"'),
    p('M144 168 V146 Q144 128 162 128 Q180 128 180 146 V168 H169 V147 Q169 139 162 139 Q155 139 155 147 V168Z','#e8403a',sn)+p('M144 158 H155 V168 H144Z','#dfe5ee',sn)+p('M169 158 H180 V168 H169Z','#dfe5ee',sn),
    p('M153 190 L166 146','none','stroke="#2a2036" stroke-width="10" stroke-linecap="round"')+p('M153 190 L166 146','none','stroke="#c98a4b" stroke-width="4" stroke-linecap="round"')+p('M161 146 L172 149 Q180 132 172 120 Q160 130 161 146Z','#ff5a4e',sn),
    p('M152 190 L163 154','none','stroke="#2a2036" stroke-width="6" stroke-linecap="round"')+p('M167 122 L172 135 L186 136 L175 145 L179 159 L167 151 L155 159 L159 145 L148 136 L162 135Z','#ffd23f',sn),
    p('M144 166 H176 L171 190 H149Z','#d9794a',sn)+p('M160 166 V146','none','stroke="#3b9a4c" stroke-width="5"')+p('M160 150 Q142 148 142 132 Q158 132 160 150Z M160 146 Q176 144 178 128 Q162 128 160 146Z','#63c466',sn),
    p('M152 186 Q166 150 168 116','none',sn)+el(170,88,22,27,'#ff5a7a')+p('M165 115 H175 L170 109Z','#ff5a7a',sn)+p('M160 78 Q163 70 170 69','none','stroke="#fff" stroke-width="4" stroke-linecap="round"'),
    p('M146 164 L180 142 V190 L146 176Z','#ff8a3d',sn)+p('M140 162 H150 V178 H140Z','#fff',sn)+p('M186 154 L193 150 M187 166 H195 M186 178 L193 182','none',sn),
    p('M153 190 L166 146','none','stroke="#2a2036" stroke-width="11" stroke-linecap="round"')+p('M153 190 L166 146','none','stroke="#ffd23f" stroke-width="5" stroke-linecap="round"')+p('M161 146 L172 149 Q182 130 172 114 Q158 128 161 146Z','#ffe27a',sn)+p('M184 116 V126 M179 121 H189 M150 124 V132 M146 128 H154','none','stroke="#ffd23f" stroke-width="3" stroke-linecap="round"'),
    p('M146 146 Q134 146 138 156 Q142 164 150 162 M178 146 Q190 146 186 156 Q182 164 174 162','none',sn)+p('M146 138 H178 Q178 166 162 170 Q146 166 146 138Z','#ffd23f',sn)+p('M162 170 V180 M150 188 Q150 180 162 180 Q174 180 174 188Z','#ffb52e',sn)][item];
  const arm=(x,r)=>`<g transform="rotate(${r} ${x} 150)">${el(x,162,11,20,sl)}${el(x,180,9,8,top===5?'#ff8a3d':hand)}</g>`;
  o+=`<g class="aL">${arm(70,28)}</g><g class="aR">${IT+(item?arm(131,-46):arm(130,-28))}</g>`;
  // ── 머리
  if(an===14) o+=`<path d="${[...Array(14)].map((_,i)=>{const t=i*Math.PI/7-Math.PI/2,u=t+Math.PI/7,m=t+Math.PI/14,P=(a,x,y)=>`${(100+Math.cos(a)*x).toFixed(1)} ${(89+Math.sin(a)*y).toFixed(1)}`;return (i?'':'M'+P(t,70,60))+` Q${P(m,92,80)} ${P(u,70,60)}`}).join('')}Z" fill="#a8562a" ${st}/>`+ear(el(54,48,13,13,F));
  o+=an===2||an===7||an===9?el(100,90,62,49,F):el(100,88,59,50,an===15?L:F);
  const clipH=`<clipPath id="${id}h"><ellipse cx="100" cy="88" rx="57" ry="48"/></clipPath>`;
  let f='';
  if(an===0) f=p('M88 42 L91 56 M100 40 V56 M112 42 L109 56','none',`stroke="${O}" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"`)+el(100,109,22,15,L,no);
  if(an===1) f=clipH+`<g clip-path="url(#${id}h)">${el(134,78,30,34,L,no)}</g>`+el(100,108,24,18,L,no);
  if(an===3) f=el(100,107,23,17,L,no);
  if(an===4) f=`<g transform="rotate(24 74 90)">${el(74,91,15,19,dark,no)}</g><g transform="rotate(-24 126 90)">${el(126,91,15,19,dark,no)}</g>`;
  if(an===5) f=clipH+`<g clip-path="url(#${id}h)">${p('M36 92 Q70 86 100 112 Q130 86 164 92 V150 H36Z',L,no)}</g>`;
  if(an===6) f=p('M100 72 Q88 54 70 62 Q46 74 54 102 Q66 132 100 132 Q134 132 146 102 Q154 74 130 62 Q112 54 100 72Z',L,no);
  if(an===9) f=el(68,110,21,17,L,no)+el(132,110,21,17,L,no)+el(100,108,16,14,L,no);
  if(an===11) f=el(100,109,28,18,L,no);
  if(an===13) f=el(100,109,25,17,L,no)+p('M100 42 V60 M84 44 L88 58 M116 44 L112 58 M45 82 L58 86 M44 97 L56 98 M155 82 L142 86 M156 97 L144 98','none',`stroke="${O}" stroke-width="6" stroke-linecap="round"`);
  if(an===14) f=el(100,109,25,17,L,no);
  o+=f;
  const eye=(x,y)=>an===4?el(x,y,7,8,'#fff',no)+el(x,y+1,5,6,O,no)+el(x+2,y-1,2,2,'#fff',no):el(x,y,6.5,8,O,no)+el(x+2.2,y-3,2.4,2.6,'#fff',no);
  // 표정: 평소(ey) · 신남(hp) · 어질어질(dz) — 어떤 표정을 보일지는 화면 스타일이 정해요
  const mood=(xs,y,c)=>`<g class="hp">${xs.map(x=>p(`M${x-8} ${y+3} Q${x} ${y-10} ${x+8} ${y+3}`,'none',`stroke="${c}" stroke-width="5" stroke-linecap="round"`)).join('')}</g><g class="dz">${xs.map(x=>p(`M${x} ${y} q4 -4 6 1 q1 7 -7 7 q-9 -1 -8 -9 q2 -8 11 -8 q9 1 10 9`,'none',`stroke="${c}" stroke-width="3.5" stroke-linecap="round"`)).join('')}</g>`;
  if(an!==7) o+=`<g class="ey">${eye(76,90)+eye(124,90)}</g>`+mood([76,124],90,an===4?'#fff':O);
  o+=el(61,107,9,6,'#ff8f9f',no,'opacity=".6"')+el(139,107,9,6,'#ff8f9f',no,'opacity=".6"');
  const mouth=p('M90 108 Q95 116 100 109 Q105 116 110 108','none',sn);
  if([0,2,5,9,13,14].includes(an)) o+=p('M95 100 H105 L100 106Z',an===5?O:'#ff7d95',`stroke="${an===5?O:'#ff7d95'}" stroke-width="3" stroke-linejoin="round"`)+mouth;
  if([1,3,4,11].includes(an)) o+=el(100,100,8,5.5,O,no)+p('M100 105 V109','none',sn)+mouth;
  if(an===10) o+=el(100,99,10,15,'#3b3548')+p('M92 121 Q100 126 108 121','none',sn);
  if(an===6||an===8) o+=p('M88 100 Q100 92 112 100 Q106 113 100 113 Q94 113 88 100Z','#ff9f2e',sn);
  if(an===12) o+=p('M76 104 Q82 95 100 97 Q118 95 124 104 Q130 112 118 114 Q100 120 82 114 Q70 112 76 104Z','#ff9f2e',st)+p('M78 107 Q100 112 122 107','none',sn)+el(94,101,1.8,1.8,O,no)+el(106,101,1.8,1.8,O,no);
  if(an===15) o+=p('M84 98 Q100 86 116 98 Q114 106 106 108 Q106 118 98 122 Q94 114 90 108 Q84 104 84 98Z','#ffc62e',st)+p('M90 107 Q98 104 106 108','none',sn)+p('M62 76 L86 82 M138 76 L114 82','none',`stroke="${O}" stroke-width="6" stroke-linecap="round"`);
  if(an===7) o+=p('M72 104 Q100 124 128 104','none',st);
  if([0,9,11,13,14].includes(an)) o+=p('M50 98 L32 94 M50 106 L33 109 M150 98 L168 94 M150 106 L167 109','none',`stroke="${O}" stroke-width="3" stroke-linecap="round"`);
  if(an===2) o+=p('M96 113 H104 V120 H96Z','#fff','stroke="#2a2036" stroke-width="2.5" stroke-linejoin="round"');
  // ── 얼굴 꾸미기 (개구리는 눈이 위에 있어요)
  const ey=an===7?50:90, ex=an===7?[64,136]:[76,124];
  const FA=()=>['',
    ex.map(x=>el(x,ey,18,18,'#ffffff55',st)).join('')+p(`M${ex[0]+18} ${ey-3} Q100 ${ey-10} ${ex[1]-18} ${ey-3}`),
    p(`M${ex[0]-20} ${ey-13} H${ex[0]+20} Q${ex[0]+20} ${ey+15} ${ex[0]} ${ey+15} Q${ex[0]-20} ${ey+15} ${ex[0]-20} ${ey-13}Z M${ex[1]-20} ${ey-13} H${ex[1]+20} Q${ex[1]+20} ${ey+15} ${ex[1]} ${ey+15} Q${ex[1]-20} ${ey+15} ${ex[1]-20} ${ey-13}Z M${ex[0]+18} ${ey-9} H${ex[1]-18}`,O)+p(`M${ex[0]-10} ${ey-5} L${ex[0]-3} ${ey-5} M${ex[1]-10} ${ey-5} L${ex[1]-3} ${ey-5}`,'none','stroke="#fff" stroke-width="4" stroke-linecap="round"'),
    p(`M${ex[0]-24} ${ey-16} H${ex[1]+24} Q${ex[1]+28} ${ey+17} ${ex[1]} ${ey+17} Q110 ${ey+17} 100 ${ey+6} Q90 ${ey+17} ${ex[0]} ${ey+17} Q${ex[0]-28} ${ey+17} ${ex[0]-24} ${ey-16}Z`,'#7fdcff66')+p(`M${ex[0]-14} ${ey-8} L${ex[0]-4} ${ey-8}`,'none','stroke="#fff" stroke-width="4" stroke-linecap="round"'),
    [61,139].map(x=>p(`M${x} 115 C${x-16} 104 ${x-8} 95 ${x} 102 C${x+8} 95 ${x+16} 104 ${x} 115Z`,'#ff4f74',no)).join(''),
    p('M136 98 L139 105 L147 106 L141 111 L143 119 L136 115 L129 119 L131 111 L125 106 L133 105Z','#ffd23f',sn),
    p('M100 111 Q88 104 78 112 Q72 116 66 110 Q70 126 86 122 Q96 121 100 115 Q104 121 114 122 Q130 126 134 110 Q128 116 122 112 Q112 104 100 111Z',O,no),
    [[56,102],[64,98],[62,108],[144,102],[136,98],[138,108]].map(([x,y])=>el(x,y,2.4,2.4,'#b5603a',no)).join('')][face];
  if(an!==7) o+=FA();
  // ── 모자
  o+=['',
    p('M66 46 V62 Q100 72 134 62 V46','#2f3a63')+p('M100 14 L156 38 L100 62 L44 38Z','#3c4a7d')+p('M100 38 L144 44 V64','none','stroke="#ffd23f" stroke-width="4" stroke-linecap="round"')+el(144,67,5,7,'#ffd23f',sn),
    p('M52 62 Q50 16 100 16 Q150 16 148 62Z','#ff6b57')+p('M46 52 Q100 38 154 52 V68 Q100 54 46 68Z','#fff')+el(100,14,12,11,'#fff'),
    p('M62 58 L56 20 L80 38 L100 10 L120 38 L144 20 L138 58 Q100 66 62 58Z','#ffd23f')+el(100,46,6,6,'#ff4f74',sn)+el(78,49,4,4,'#4cc3ff',no)+el(122,49,4,4,'#4cc3ff',no),
    p('M62 52 Q64 12 100 12 Q136 12 138 52Z','#f3cf7a')+p('M22 56 Q100 30 178 56 Q170 72 100 66 Q30 72 22 56Z','#f6d98f')+p('M62 44 Q100 34 138 44 V53 Q100 44 62 53Z','#e8503f',sn),
    p('M64 54 Q86 22 120 -4 Q118 18 126 28 Q132 40 136 54Z','#5a3fb0')+p('M34 58 Q100 34 166 58 Q160 72 100 66 Q40 72 34 58Z','#6d50c9')+p('M98 28 L101 35 L108 36 L103 41 L104 48 L98 44 L92 48 L93 41 L88 36 L95 35Z','#ffd23f',no),
    p('M52 58 Q50 14 100 14 Q150 14 148 58Z','#ffc21f')+p('M88 16 Q100 12 112 16 V54 H88Z','#ffdb66',sn)+p('M42 58 Q100 44 158 58 Q158 68 146 66 Q100 58 54 66 Q42 68 42 58Z','#ffc21f'),
    p('M44 54 Q40 18 96 18 Q158 14 160 46 Q160 60 132 56 Q90 48 62 62 Q46 64 44 54Z','#c93a4b')+p('M102 18 Q102 10 108 7','none',st),
    p('M48 60 Q100 30 152 60','none','stroke="#4da34f" stroke-width="7" stroke-linecap="round"')+[[56,56,'#ff8fb0'],[78,46,'#fff'],[100,42,'#ffd23f'],[122,46,'#fff'],[144,56,'#ff8fb0']].map(([x,y,c])=>[0,72,144,216,288].map(a=>`<ellipse cx="${x}" cy="${y-8}" rx="6" ry="7" fill="${c}" stroke="${O}" stroke-width="2.5" transform="rotate(${a} ${x} ${y})"/>`).join('')+el(x,y,4.5,4.5,c==='#ffd23f'?'#ff8a3d':'#ffb52e',no)).join(''),
    p('M68 54 L100 -6 L132 54 Q100 62 68 54Z','#4cc3ff')+p('M86 22 L118 28 M76 40 L128 46','none','stroke="#fff" stroke-width="6"')+el(100,-4,8,8,'#ff5a7a'),
    p('M126 40 L100 22 Q94 40 102 56Z M126 40 L152 22 Q160 40 150 58Z','#ff5a7a')+el(126,41,8,9,'#ff8fa6'),
    p('M44 84 Q40 24 100 24 Q160 24 156 84','none','stroke="#2a2036" stroke-width="15" stroke-linecap="round"')+p('M44 84 Q40 24 100 24 Q160 24 156 84','none','stroke="#ff5a7a" stroke-width="6" stroke-linecap="round"')+`<rect x="30" y="74" width="22" height="34" rx="10" fill="#ff5a7a" ${st}/><rect x="148" y="74" width="22" height="34" rx="10" fill="#ff5a7a" ${st}/>`,
    p('M44 66 Q100 44 156 66','none','stroke="#2a2036" stroke-width="12"')+el(80,54,20,15,'#8fe3ff')+el(120,54,20,15,'#8fe3ff')+p('M70 51 Q74 46 80 46 M110 51 Q114 46 120 46','none','stroke="#fff" stroke-width="4" stroke-linecap="round"'),
    p('M42 92 Q18 86 30 68 Q14 50 36 44 Q34 20 60 26 Q70 4 94 14 Q116 0 134 18 Q160 14 162 42 Q186 48 172 68 Q184 86 158 92 Q158 62 132 54 Q100 46 68 54 Q42 62 42 92Z','#f4f4fa')+p('M60 40 Q66 30 76 32 M96 28 Q106 20 116 28 M136 34 Q146 36 148 46','none','stroke="#c3c3d3" stroke-width="4" stroke-linecap="round"'),
    p('M46 64 Q100 38 154 64','none','stroke="#2a2036" stroke-width="15" stroke-linecap="round"')+p('M46 64 Q100 38 154 64','none','stroke="#3451d1" stroke-width="6" stroke-linecap="round"')+p('M108 -10 L80 28 H98 L88 58 L124 16 H104Z','#ffd23f'),
    p('M54 58 Q36 28 62 10 Q64 26 78 28 Q76 2 104 -12 Q102 10 118 18 Q126 10 124 -2 Q156 24 146 58 Q100 70 54 58Z','#ff6b2c')+p('M74 58 Q68 40 84 34 Q90 42 98 38 Q98 26 106 20 Q110 34 120 36 Q130 46 124 58 Q100 64 74 58Z','#ffd23f',no),
    [[48,70,-60],[52,54,-35],[64,42,-10],[80,35,15]].map(([x,y,r])=>[[x,y,r],[200-x,y,-r]].map(([a,b,c])=>`<ellipse cx="${a}" cy="${b}" rx="13" ry="7" fill="#ffd23f" ${sn} transform="rotate(${c} ${a} ${b})"/>`).join('')).join('')+el(100,36,7,7,'#ff5a7a',sn),
    el(100,84,77,68,'#c9efff55')+p('M50 52 Q62 32 84 26','none','stroke="#fff" stroke-width="8" stroke-linecap="round"')+p('M58 134 Q100 152 142 134 L144 144 Q100 164 56 144Z','#e8ebf4'),
    p('M100 44 Q98 26 101 12','none','stroke="#2a2036" stroke-width="11" stroke-linecap="round"')+p('M100 44 Q98 26 101 12','none','stroke="#4da34f" stroke-width="5" stroke-linecap="round"')+p('M101 16 Q72 20 62 -4 Q92 -12 101 16Z M101 14 Q106 -14 138 -8 Q132 18 101 14Z','#7fd66b')][hat];
  if(an===7){ o+=[64,136].map(x=>el(x,50,19,18,F)+el(x,50,12,12,'#fff',no)).join('')+`<g class="ey">${[64,136].map(x=>el(x,51,7.5,8.5,O,no)+el(x+2.5,48,2.6,2.6,'#fff',no)).join('')}</g>`+mood([64,136],50,O)+FA(); }
  const tag = `aria-hidden="true" focusable="false"`;
  if(opt.face) return `<svg class="fc" viewBox="12 -16 176 176" ${tag}><rect x="12" y="-16" width="176" height="176" fill="${AV_BG[bg]}"/>${o}</svg>`;
  if(opt.nobg) return `<svg viewBox="0 -16 200 238" ${tag}>${o}</svg>`;
  return `<svg viewBox="0 0 200 230" ${tag}><rect width="200" height="230" rx="26" fill="${AV_BG[bg]}"/>${bg===8?`<g fill="#fff">${[[24,30,3],[52,14,2],[170,24,3],[184,80,2],[16,96,2],[178,140,3],[22,160,3],[150,54,2]].map(s=>`<circle cx="${s[0]}" cy="${s[1]}" r="${s[2]}"/>`).join('')}</g><circle cx="168" cy="196" r="14" fill="#ffb78a"/><ellipse cx="168" cy="196" rx="24" ry="6" fill="none" stroke="#ffd23f" stroke-width="3"/>`:bg===9?`<clipPath id="${id}b"><rect width="200" height="230" rx="26"/></clipPath><g clip-path="url(#${id}b)">${['#ffc38a','#ffe98a','#b6efa0','#9adfff','#b9b3ff'].map((c,i)=>`<rect y="${38*(i+1)}" width="200" height="40" fill="${c}"/>`).join('')}</g>`:''}<ellipse cx="100" cy="212" rx="52" ry="8" fill="${O}" opacity=".14"/><g transform="translate(9 17) scale(.91)">${o}</g></svg>`;
}

// 친구들의 답 한 줄: 얼굴 + 이름 + 답
function feedRow(m, p) { const r = document.createElement('p'), s = document.createElement('span'), b = document.createElement('b'); r.innerHTML = p.c ? avatar(p.c, { face: 1 }) : ''; b.textContent = p.n; s.append(b, m.k === 'ok' ? '정답!' : m.t); r.append(s); if (m.k !== 'no') r.className = m.k === 'it' ? 'it' : 'ok'; return r; }
