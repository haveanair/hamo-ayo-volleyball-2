// The Book of Forms records authentic adventure discoveries only. No score,
// deck, reward, opponent, or game-state rule is changed by the book.
import {cards} from './abilities.js?v=20261223-r22';
import {RALLY_EXAMPLES} from './jokbo-examples.js?v=r91';
import {JOKBO_CLASSIFICATION,JOKBO_RANKINGS} from './jokbo-classification.js?v=r91';
export const JOKBO_KEY='hamo-ayo.jokbo.v1';
export const JOKBO_CHAPTERS=Object.freeze(JOKBO_CLASSIFICATION.map(c=>c.name));
const h=['hamo','ayo','nongae','oso','powerduk','kimsimin'];
const names=['하모','아요','논개','오소','파워덕질','김시민 장군'];
const action=(id,chapter,title,hint,detail)=>({id,chapter,title,hint,detail,kind:'rally',example:RALLY_EXAMPLES[id]});
const entry=(id,chapter,title,hint,detail,kind,needed=[],example=[])=>({id,chapter,title,hint,detail,kind,needed,example});
const forms=[
 action('rally-point',0,'가볍게 한 점','작은 승리부터 이루어 보거라.','대표 족보: 일반 득점 · 20×1'),
 action('rally-ace',0,'서비스 에이스','상대의 손끝이 닿기 전에 승부를 끝내거라.','대표 족보: 에이스 · 30×2'),
 action('rally-power',0,'강력한 한 방','마지막 일격에 온 힘을 실어 보거라.','대표 족보: 파워슛 마무리 · 40×2'),
 action('rally-toss',0,'찰떡 호흡','공을 띄워 공격할 길을 열거라.','대표 족보: 토스 후 공격 · 50×2'),
 action('rally-dive',0,'몸을 날려라','몸을 낮추어 바닥에서도 길을 찾거라.','대표 족보: 다이빙 후 득점 · 60×3'),
 action('rally-air',1,'공중의 지배자','공중에서 두 번의 기회를 붙들거라.','대표 족보: 공중 공격 2회 · 70×3'),
 action('rally-wall',1,'철벽 수비','세 번을 받아내되 물러서지 말거라.','대표 족보: 수신 3회 · 80×3'),
 action('rally-directions2',1,'변화무쌍','한 방향에 얽매이지 말고 다른 길을 찾거라.','대표 족보: 방향 2종 · 90×4'),
 action('rally-long',1,'끈질긴 승부','인내심을 길러 공을 오래 이어 보거라.','대표 족보: 양측 10회 접촉 · 100×4'),
 action('rally-super',3,'필살의 일격','기운을 모아 결정적인 한 수를 펼치거라.','대표 족보: 초필살기 득점 · 120×4'),
 action('rally-directions3',3,'사방팔방','공의 길을 세 갈래로 열거라.','대표 족보: 방향 3종 · 150×5'),
 action('rally-counter',3,'역전의 반격','강한 일격을 받거든 그대로 돌려주거라.','대표 족보: 반격 득점 · 180×5'),
 action('rally-gold',4,'황금의 일격','황금빛 기운을 모아 마지막 일격을 날리거라.','대표 족보: 황금초필살기 득점 · 200×6'),
 action('rally-chain',4,'연쇄 반격','한 번의 반격으로 만족하지 말고 다시 받아치거라.','대표 족보: 반격 2연쇄 · 250×8'),
 action('rally-perfect',4,'완벽한 배구','네 갈래의 길을 빠짐없이 열어 보거라.','대표 족보: 방향 4종 · 300×10'),
 ...h.map((hero,i)=>({...entry('mono-'+hero,2,['남강의 철벽','변화무쌍한 고양이','벚꽃의 수호','시장의 부호','오락기의 잭팟','진주성의 방패'][i],'한 인물의 카드로 다섯 자리를 모두 채우거라.','{hero}의 카드 다섯 장을 장착하여 승리를 거두거라.','mono',[],[[31,49,55,73,79],[32,44,68,50,80],[3,39,45,69,75],[10,22,70,76,82],[23,35,83,53,77],[24,30,36,42,66]][i]),hero,names:names[i]})),
 ...[['41',1,'한 사람의 호위','한 인물의 네 장을 모으고 곁에 한 벗을 두거라.','4+1',[39,45,75,83,69]],['32',1,'쌍진의 합일','세 장과 두 장으로 두 인물의 진을 펼치거라.','3+2',[69,67,73,75,79]],['311',1,'삼초의 벗','한 인물 세 장을 중심에 두고 두 벗으로 돕거라.','3+1+1',[45,67,68,69,75]],['221',1,'두 쌍의 연무','두 쌍에 한 벗을 더하여 진을 이루거라.','2+2+1',[83,67,73,75,77]],['2111',0,'화합의 첫걸음','한 쌍을 세우고 세 벗을 불러 모으거라.','2+1+1+1',[83,67,68,73,75]],['11111',2,'오인합진','서로 다른 다섯 인물을 하나의 진으로 묶거라.','1+1+1+1+1',[76,67,75,83,72]]].map(([id,ch,title,hint,shape,ex])=>({...entry('shape-'+id,ch,title,hint,'다섯 장의 인물 분포를 {shape}로 맞추어 승리를 거두거라.','shape',[],ex),shape})),
 ...[['N',0,'초심의 정진','평범한 다섯 장이라 하여 업신여기지 말거라.',[3,7,10,18,19]],['R',1,'연마의 결실','같은 빛깔의 정예 다섯 장을 모아 보거라.',[25,39,42,43,45]],['SR',3,'고수의 진형','슈퍼레어 다섯 장을 모아 그 힘을 모아 보거라.',[69,67,68,56,62]],['UR',4,'전설의 합진','최고 등급 다섯 장으로 절정의 진을 완성하거라.',[76,82,73,75,77]]].map(([grade,ch,title,hint,ex])=>({...entry('grade-'+grade,ch,title,hint,'{grade} 등급 카드 다섯 장을 장착하여 승리를 거두거라.','grade',[],ex),grade})),
 entry('grade-mix',2,'사색의 조화','네 빛깔이 한 덱에 깃들도록 하거라.','N·R·SR·UR 네 등급을 모두 갖춘 다섯 장으로 승리하거라.','gradeMix',[],[7,67,45,69,75]),
 entry('tech-ace',3,'에이스의 선전포고','첫 서브에 두 카드의 기운을 함께 실어 보거라.','에이스 랠리 한 번에 #2와 #74를 함께 발동하여 득점하거라.','tech',[2,74],[69,67,68,2,74]),
 entry('tech-arrangement',4,'축제의 황금 배치','중앙과 이웃, 오른편에 깃든 비밀을 깨우쳐 보거라.','서로 다른 다섯 인물로 #67·#68·#72를 발동하고 #83이 오른쪽 #72를 복제하도록 하여 득점하거라.','tech',[67,68,83,72],[45,67,68,83,72]),
 entry('tech-air',3,'하늘을 가르는 두 번의 공격','공중의 힘이 서로 맞물리게 하거라.','한 랠리에 #49·#50·#54를 모두 발동하여 득점하거라.','tech',[49,50,54],[49,53,50,83,54]),
 entry('tech-wall',4,'남강의 끝없는 수비','공을 오래 이어 세 가지 수신의 묘리를 익히거라.','한 랠리에 #55·#73·#75·#79를 모두 발동하여 득점하거라.','tech',[55,73,75,79],[83,55,73,75,79]),
 entry('tech-perfect',4,'진주성 사방팔방','사방의 기운을 하나로 모으거라.','#80을 장착하고 네 방향의 파워슛을 성공시킨 랠리에서 득점하거라.','tech',[80],[73,75,80,83,72]),
 entry('tech-counter',4,'진주성 반격대','돌려보낸 공이 다시 오거든 한 번 더 돌려주거라.','#60·#78이 발동하고 네 반격이 두 번 이상 성공한 랠리에서 득점하거라.','tech',[60,78],[60,78,68,83,50]),
 entry('tech-last',4,'마지막 기회의 불꽃','마지막 하트와 기회에도 뜻을 꺾지 말거라.','하트가 하나이고 마지막 득점 기회일 때 #61·#62·#66을 함께 발동하여 득점하거라.','tech',[61,62,66],[61,67,66,83,62]),
 entry('tech-coin',2,'시장의 금고','두 곳에서 동전 소리가 울리게 하거라.','한 랠리에 서로 다른 카드 두 종 이상으로 코인 보상을 발동하여 코인을 얻거라.','tech',[],[4,34,46,58,76]),
 entry('tech-copy',3,'양방향 복제 공장','좌우에 숨은 힘을 끌어내어 한데 모으거라.','한 랠리에서 #65의 왼쪽 카드 재발동과 #83의 오른쪽 카드 복제를 모두 이루거라.','tech',[65,83],[61,65,66,83,62]),
 entry('tech-control',2,'손끝의 장인','다섯 가지 몸놀림을 익혀 한 수를 완성하거라.','#12·#26·#28·#37·#40을 장착하고 승리를 거두거라.','match',[12,26,28,37,40],[12,26,28,37,40]),
 entry('tech-life',3,'논개의 끝나지 않는 승부','잃어버린 기회를 다시 일으키거라.','한 경기에서 회복·실점 보호·추가 기회 가운데 서로 다른 두 종을 발동하여 승리하거라.','match',[],[27,33,63,71,81]),
 entry('tech-normal',2,'신입의 대반란','평범한 카드의 힘을 한데 모아 보거라.','일반 카드 세 장 이상을 장착하고 #70이 발동한 랠리에서 득점하거라.','tech',[70],[3,9,15,69,70]),
 entry('tech-small',2,'소수정예 오락실','빈자리 또한 힘이 된다는 것을 명심하거라.','카드 1~2장으로 #70의 빈 슬롯 효과를 발동하여 승리하거라.','match',[70],[83,70]),
];
// Migration is presentation-only: prior form IDs remain the persistent keys.
const legacy=forms.map((e,i)=>({...e,chapter:e.chapter<2?e.chapter:e.chapter===2?(e.kind==='mono'?2:3):e.chapter+1,order:i})).sort((a,b)=>a.chapter-b.chapter||a.order-b.order);
const byFormId=new Map(legacy.map((f,i)=>[f.id,{...f,legacyNumber:i+1}]));
export const JOKBO_FORMS=Object.freeze(JOKBO_CLASSIFICATION.flatMap((c,chapter)=>c.ids.map(id=>({...byFormId.get(id),chapter,example:JOKBO_RANKINGS[id].deck}))));

const formMap=new Map(JOKBO_FORMS.map(f=>[f.id,f]));
const onlyDeck=deck=>Array.isArray(deck)?[...new Set(deck.filter(n=>Number.isInteger(n)&&n>=1&&n<=84))].slice(0,5):[];
export function blankJokbo(){return {version:1,records:{},favorite:null}}
export function sanitizeJokbo(input){const out=blankJokbo();if(!input||typeof input!=='object')return out;const number=(v,lo,hi)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,Math.floor(v))):lo;for(const f of JOKBO_FORMS){const r=input.records?.[f.id];if(!r||typeof r!=='object'||!Number.isFinite(r.firstAt)||r.firstAt<=0)continue;out.records[f.id]={firstAt:number(r.firstAt,1,8640000000000000),firstDeck:onlyDeck(r.firstDeck),bestDeck:onlyDeck(r.bestDeck),bestScore:number(r.bestScore,0,Number.MAX_SAFE_INTEGER),bestLevel:number(r.bestLevel,1,5),bestCourt:number(r.bestCourt,0,4),count:number(r.count,1,999999)};}if(formMap.has(input.favorite))out.favorite=input.favorite;return out}
export function readJokbo(storage){try{storage??=globalThis.localStorage;return sanitizeJokbo(JSON.parse(storage.getItem(JOKBO_KEY)||'null'))}catch{return blankJokbo()}}
export function saveJokbo(book,storage){try{storage??=globalThis.localStorage;storage.setItem(JOKBO_KEY,JSON.stringify(sanitizeJokbo(book)));return true}catch{return false}}
export function isAuthenticJokboRun(run){return !!run&&!run.test&&!run.direct&&!run.preview&&Array.isArray(run.deck)&&run.deck.length>0&&onlyDeck(run.deck).length===run.deck.length}
export function deckShape(deck){const counts={};for(const id of onlyDeck(deck))counts[cards[id].id]=(counts[cards[id].id]||0)+1;return Object.values(counts).sort((a,b)=>b-a).join('+')}
const ids=v=>new Set((v?.steps||[]).filter(e=>e.id&&!e.growth).map(e=>e.id));
const copy=(v,id,target)=>v?.steps?.some(e=>e.id===id&&e.label.startsWith('#'+target+' 복제 '));
const hasAll=(set,needed)=>needed.every(n=>set.has(n));
export function rallyJokboIds(s,result,before){if(!result?.score||!s?.r)return [];const r=s.r,deck=onlyDeck(s.deck),active=ids(result),out=[];const f=JOKBO_FORMS.find(f=>f.kind==='rally'&&f.title===result.h?.name);if(f)out.push(f.id);
 const add=(ok,id)=>{if(ok)out.push(id)};add(result.h.name==='서비스 에이스'&&hasAll(active,[2,74]),'tech-ace');add(deckShape(deck)==='1+1+1+1+1'&&hasAll(active,[67,68,72])&&copy(result,83,72),'tech-arrangement');add(hasAll(active,[49,50,54]),'tech-air');add(hasAll(active,[55,73,75,79]),'tech-wall');add(active.has(80)&&new Set(r.dirs.filter(Boolean)).size===4,'tech-perfect');add(hasAll(active,[60,78])&&r.returns>=2,'tech-counter');add(before?.hp===1&&before?.tries===1&&hasAll(active,[61,62,66]),'tech-last');add(result.coins>0&&new Set(result.steps.filter(e=>e.id&&e.label.startsWith('코인 +')).map(e=>e.id)).size>=2,'tech-coin');add(result.steps.some(e=>e.id===65&&/ 복제 /.test(e.label))&&result.steps.some(e=>e.id===83&&/ 복제 /.test(e.label)),'tech-copy');add(active.has(70)&&deck.filter(i=>cards[i].tier===0).length>=3,'tech-normal');return out}
export function winJokboIds(s){if(!s?.won)return [];const deck=onlyDeck(s.deck),out=[];if(deck.length===5){const shape=deckShape(deck);if(shape==='5')out.push('mono-'+cards[deck[0]].id);else out.push('shape-'+shape.replaceAll('+',''));const grades=new Set(deck.map(i=>cards[i].grade));if(grades.size===1)out.push('grade-'+[...grades][0]);if(grades.size===4)out.push('grade-mix');}const d=new Set(deck);if(hasAll(d,[12,26,28,37,40]))out.push('tech-control');const resource=new Set();for(const v of s.history||[])for(const e of v.steps||[]){if([27,33,63,71,81].includes(e.id)){if(e.label==='하트 +1')resource.add('heal');if(e.label==='하트 보호')resource.add('protect');if(e.label==='기회 +1')resource.add('chance')}}if(resource.size>=2)out.push('tech-life');if(deck.length<=2&&d.has(70)&&(s.history||[]).some(v=>v.score&&ids(v).has(70)))out.push('tech-small');return out}
export function collectJokbo(book,found,{run,deck=run?.deck,score=0,level=run?.level,court=0,now=Date.now()}={}){if(!isAuthenticJokboRun(run))return {fresh:[],changed:false,unlocked:false,completed:false};const keys=[...new Set(found)].filter(id=>formMap.has(id));const before=Object.keys(book.records).length,fresh=[];for(const id of keys){const old=book.records[id],data={firstAt:old?.firstAt||now,firstDeck:old?.firstDeck||onlyDeck(deck),bestDeck:old&&old.bestScore>=score?old.bestDeck:onlyDeck(deck),bestScore:Math.max(old?.bestScore||0,score),bestLevel:Math.max(old?.bestLevel||1,level||1),bestCourt:old&&old.bestScore>=score?old.bestCourt:court,count:(old?.count||0)+1};book.records[id]=data;if(!old)fresh.push(formMap.get(id))}const after=Object.keys(book.records).length;return {fresh,changed:keys.length>0,unlocked:before===0&&after>0,completed:before<JOKBO_FORMS.length&&after===JOKBO_FORMS.length}}
export function currentJokboHint(book,deck){deck=onlyDeck(deck);const pinned=formMap.get(book.favorite);if(pinned)return pinned;const set=new Set(deck);return JOKBO_FORMS.filter(f=>!book.records[f.id]&&f.needed?.length&&f.needed.filter(i=>set.has(i)).length>=Math.min(2,f.needed.length)).sort((a,b)=>b.needed.filter(i=>set.has(i)).length/b.needed.length-a.needed.filter(i=>set.has(i)).length/a.needed.length||a.legacyNumber-b.legacyNumber)[0]||null}
