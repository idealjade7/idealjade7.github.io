const fs=require('fs');
const ms=fs.readFileSync('/home/claude/idealjade7.github.io/src/slot-defense/data.js','utf8');
const MS=eval('('+ms.slice(ms.indexOf('{'),ms.lastIndexOf('}')+1)+')');
const hsSrc=fs.readFileSync('/home/claude/idealjade7.github.io/germ-invasion-hs.html','utf8');
let i=hsSrc.indexOf('const QDATA = ')+14; let depth=0,j=i,inStr=false,esc=false;
for(;j<hsSrc.length;j++){const c=hsSrc[j]; if(inStr){if(esc)esc=false;else if(c==='\\')esc=true;else if(c==='"')inStr=false;continue}
 if(c==='"')inStr=true;else if(c==='{')depth++;else if(c==='}'){depth--; if(depth===0){j++;break}}}
const HS=JSON.parse(hsSrc.slice(i,j));
const FIELD={
 '1':['통합','생명과학','물리','화학','물리','화학','지구과학'],
 '2':['화학','지구과학','물리','화학','생명과학','생명과학','물리','지구과학'],
 '3':['화학','지구과학','물리','생명과학','생명과학','물리','지구과학'],
};
const out=[];
for(const g of ['1','2','3']){ const d=MS[g];
 d.q.forEach(q=>out.push({id:q[6],grade:'중'+g,unit:d.units[q[0]-1],field:FIELD[g][q[0]-1],level:q[1],q:q[2],choices:q[3],answer:q[4],exp:q[5]}));}
const HSN={'1':'고등 물질과 에너지','2':'고등 화학'};
for(const g of ['1','2']){ const d=HS[g]; let n=0;
 d.q.forEach(q=>{n++;out.push({id:'h'+g+'-'+String(n).padStart(3,'0'),grade:HSN[g],unit:d.units[q[0]-1],field:'화학',level:q[1],q:q[2],choices:q[3],answer:q[4],exp:q[5]})});}
// validate
let bad=0; out.forEach(o=>{if(o.choices.length!==4||o.answer<0||o.answer>3||!o.unit)bad++});
const c={};out.forEach(o=>{const k=o.grade+'|'+o.field;c[k]=(c[k]||0)+1});
console.log(out.length,'bad',bad,c);
const lines=out.map(o=>'  '+JSON.stringify(o));
fs.writeFileSync('questions.js',
`// =====================================================================
// 과학 문제은행 (SCIENCE_QUESTIONS)
//  - 다른 단원 문제로 바꾸려면 이 배열만 교체하면 됩니다.
//  - 형식: {id, grade(대상), unit(단원), field(물리/화학/생명과학/지구과학/통합),
//           level(1 기초·2 보통·3 도전), q(문제), choices(보기 4개), answer(정답 번호 0~3), exp(해설)}
//  - 출처: 세균 대침공·과학실 슬롯 수비대 문제은행(중1~3) + 세균 대침공 고등판(물질과 에너지·화학)
// =====================================================================
const SCIENCE_QUESTIONS = [
${lines.join(',\n')}
];
`);
