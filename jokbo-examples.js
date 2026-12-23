// Concrete practice recipes. All numbers run through the existing scoring
// engine; no new score bonuses, no synthetic progress, no claim of a guaranteed win.
import {session,round,contact,calculate} from './scoring.js?v=run180';
import {cards} from './abilities.js?v=20261223-r22';
import {JOKBO_RANKINGS} from './jokbo-classification.js?v=r91';
const a=(type,more={})=>({side:0,type,...more}),enemy=(type='plain')=>({side:1,type});
const pair=(type,more={})=>[enemy(),a(type,more)];
const turns=(n,type='plain')=>Array.from({length:n},(_,i)=>[enemy(i===0?'pow':'plain'),a(type,{x:i%2?140:48})]).flat();
const fixtures={
 'point':{contacts:pair('plain')},
 'ace':{server:0,contacts:[a('plain')]},
 'power':{contacts:[...pair('jump',{moving:true}),enemy(),a('pow',{dir:8,full:true})]},
 'toss':{contacts:[enemy(),a('jump',{moving:true}),a('toss'),a('hit',{x:130})]},
 'dive':{contacts:[enemy('pow'),a('dive',{x:42}),enemy(),a('jump',{x:142})]},
 'air':{contacts:[...pair('jump',{moving:true}),enemy(),a('hit',{full:true}),enemy(),a('hit',{full:true})]},
 'wall':{contacts:[enemy('pow'),a('plain',{x:48}),enemy(),a('jump',{x:128}),enemy(),a('plain',{x:50})]},
 'directions2':{contacts:[...pair('jump',{moving:true}),enemy(),a('pow',{dir:1,full:true}),enemy(),a('pow',{dir:2,moving:true,full:true})]},
 'long':{contacts:turns(5)},
 'super':{contacts:[enemy('pow'),a('jump',{moving:true,x:50}),a('toss'),a('super',{full:true,x:140})]},
 'directions3':{contacts:[enemy(),a('jump',{moving:true}),a('pow',{dir:1,full:true}),enemy(),a('pow',{dir:2,moving:true,full:true}),enemy(),a('pow',{dir:4,full:true})]},
 'counter':{contacts:[enemy('pow'),a('counter',{full:true})]},
 'gold':{contacts:[enemy('pow'),a('jump',{moving:true}),a('toss'),a('gold',{full:true})]},
 'chain':{contacts:[enemy('pow'),a('counter'),enemy('pow'),a('reflect',{full:true})]},
 'perfect':{contacts:[enemy('pow'),a('dive',{x:45}),enemy(),a('jump',{x:130}),enemy(),a('plain',{x:40}),a('pow',{dir:1,full:true}),enemy(),a('pow',{dir:2,moving:true,full:true}),enemy(),a('pow',{dir:4,full:true}),enemy(),a('pow',{dir:8,full:true})]},
 'last':{state:{hp:1,tries:1,losses:2},contacts:[enemy('pow'),a('dive',{x:40}),enemy(),a('pow',{dir:8,full:true})]},
 'twoAir':{contacts:[enemy(),a('jump',{moving:true}),enemy(),a('pow',{dir:4,full:true}),enemy(),a('pow',{dir:8,full:true})]},
 'longWall':{contacts:[enemy('pow'),a('plain',{x:45}),enemy(),a('jump',{x:145}),enemy(),a('dive',{x:55}),enemy(),a('plain',{x:135})]},
 'coin':{server:0,contacts:[a('plain'),...turns(4)],extra:{items:2}},
 'life':{state:{hp:1,tries:3,losses:2,seen:['가볍게 한 점','서비스 에이스']},contacts:[enemy('pow'),a('dive',{x:42}),enemy(),a('jump',{x:142})]},
 'mixed':{state:{prev:'서비스 에이스',prevLoss:true,losses:1,streak:0,hp:2},contacts:[enemy('pow'),a('dive',{x:45}),enemy(),a('jump',{x:145}),enemy(),a('plain',{x:45}),a('pow',{dir:1,full:true}),enemy(),a('pow',{dir:2,full:true,moving:true})],extra:{items:2,rolls:1}},
 'winStreak':{state:{streak:2,prev:'서비스 에이스',seen:['서비스 에이스']},contacts:[enemy('pow'),a('plain',{x:45}),enemy(),a('jump',{x:145}),enemy(),a('dive',{x:55}),enemy(),a('plain',{x:135})]},
};
export const RALLY_EXAMPLES=Object.freeze({
 'rally-point':[3,13,35,36,39],
 'rally-ace':[1,2,6,35,36],
 'rally-power':[24,35,36,44,56],
 'rally-toss':[15,35,39,49,51],
 'rally-dive':[25,30,39,42,75],
 'rally-air':[9,15,49,50,51],
 'rally-wall':[13,18,55,73,79],
 'rally-directions2':[20,38,44,48,80],
 'rally-long':[13,55,58,73,79],
 'rally-super':[49,67,68,53,36],
 'rally-directions3':[38,44,48,50,80],
 'rally-counter':[60,67,68,78,75],
 'rally-gold':[49,67,68,53,36],
 'rally-chain':[60,67,68,78,72],
 'rally-perfect':[73,75,80,83,72],
});
const chosen={
 'mono-hamo':'longWall','mono-ayo':'perfect','mono-nongae':'mixed','mono-oso':'coin','mono-powerduk':'mixed','mono-kimsimin':'last',
 'shape-41':'mixed','shape-32':'longWall','shape-311':'mixed','shape-221':'longWall','shape-2111':'longWall','shape-11111':'perfect',
 'grade-N':'mixed','grade-R':'mixed','grade-SR':'last','grade-UR':'longWall','grade-mix':'mixed',
 'tech-ace':'ace','tech-arrangement':'mixed','tech-air':'twoAir','tech-wall':'longWall','tech-perfect':'perfect','tech-counter':'chain','tech-last':'last','tech-coin':'coin','tech-copy':'last','tech-control':'mixed','tech-life':'life','tech-normal':'mixed','tech-small':'point',
};
export const JOKBO_SCENE_COPY={
 point:'상대 서브를 지상에서 받아 득점할 때',ace:'내 서브가 상대의 손에 닿지 않고 득점할 때',power:'공중 수신 후 하단 파워슛으로 득점할 때',toss:'점프 수신 뒤 토스와 공격을 이어 득점할 때',dive:'강타를 다이빙으로 받고 이동하여 점프 수신할 때',
 air:'이동 점프 수신 후 공중 공격 두 번으로 득점할 때',wall:'강타를 받아 세 차례 수신하고 득점할 때',directions2:'전·후방 두 방향의 파워슛으로 득점할 때',long:'양쪽 접촉 10회를 이어 득점할 때',super:'점프 수신과 토스 뒤 초필살기로 득점할 때',directions3:'세 방향의 파워슛을 성공시켜 득점할 때',counter:'상대 강타를 반격하여 득점할 때',gold:'토스 뒤 황금초필살기로 득점할 때',chain:'반격과 재반격을 이어 득점할 때',perfect:'세 종류 수신과 사방의 파워슛을 모두 성공시킬 때',
 last:'마지막 하트와 마지막 기회에 다이빙 후 파워슛으로 득점할 때',twoAir:'점프 수신 뒤 상·하단 파워슛을 성공시킬 때',longWall:'세 종류 수신을 섞어 여섯 번 이상 공을 주고받을 때',coin:'내 서브로 시작해 아이템 두 개를 얻고 긴 랠리에서 득점할 때',life:'하트 하나에서 앞선 두 종류와 다른 족보로 득점할 때',mixed:'실점 뒤 아이템 두 개·룰렛·다양한 수신과 두 방향의 파워슛을 성공시킬 때',winStreak:'두 번 연속 득점 후 여러 수신을 이어 득점할 때',
};
export function exampleSession(key,deck){
 const f=fixtures[key];if(!f)throw Error('unknown jokbo scene: '+key);
 const s=session(deck.slice(),5000,12);Object.assign(s,f.state||{});round(s,f.server??1);
 for(const c of f.contacts)contact(s.r,c);Object.assign(s.r,f.extra||{});
 return s;
}
export function jokboExample(form){
 const deck=JOKBO_RANKINGS[form.id]?.deck||RALLY_EXAMPLES[form.id]||form.example||form.needed||[];
 const scene=form.kind==='rally'?form.id.slice(6):chosen[form.id]||'mixed';
 const s=exampleSession(scene,deck),b=calculate(exampleSession(scene,[])),r=calculate(s);
 const ratio=r.score/b.score;
 return {deck,scene,sceneText:JOKBO_SCENE_COPY[scene],baseline:b.score,score:r.score,ratio,coins:r.coins,heals:r.heals,extra:r.extra,h:r.h,steps:r.steps,active:[...new Set(r.steps.map(x=>x.id).filter(Boolean))],s,r};
}

// Every example recipe that gives a non-score resource or movement advantage
// is tagged with its concrete strategic purpose. Conditional effects are
// explicitly distinguished from the actual simulated rally.
export const JOKBO_BENEFITS=Object.freeze({
 'rally-long':{title:'코인 수급형',text:'열 번 이상 공을 주고받아 #55의 접촉 배수를 쌓고 #58의 코인 +2도 챙기거라. 긴 랠리가 다음 경기의 투자금이 되느니라.'},
 'mono-oso':{title:'코인 수급형',text:'아이템을 모아 #76으로 점수와 코인을 함께 얻고, #82는 보유 코인 4개마다 배수 +2를 얻느니라. 돈을 소비하지 않으니 잔액 유지도 전술이니라.'},
 'shape-11111':{title:'점수·코인 겸용',text:'다섯 인물을 모으면 #72의 배수 ×2를 #83으로 복제할 수 있느니라. #76은 아이템당 기본 +50·코인 +1이지만 이 예시에서는 발동하지 않았다.'},
 'tech-coin':{title:'코인 수급형',text:'점수보다 코인 수급에 무게를 둔 초식이니라. 모은 코인으로 카드·강화·축복·재도전을 마련하거라.'},
 'tech-control':{title:'조작·수비 강화형',text:'직접 점수는 늘지 않으나 이동과 점프, 넓은 수비 범위, 빠른 다이빙 복귀로 공을 잇기 쉬워지고 아이템 수집 반경도 넓어지느니라.'},
 'tech-life':{title:'하트·기회 생존형',text:'회복과 추가 득점 기회를 모아 패배를 피하고 다시 점수를 올릴 기회를 만드느니라. #63의 하트 보호와 논개 부활은 별도 조건으로 발동하느니라.'},
 'grade-UR':{title:'점수·코인 겸용',text:'UR 다섯 장에서 #73·#75의 다종 수신과 #82의 잔액 배수를 조합하거라. #76은 아이템당 점수·코인을 주나 이 예시에서는 발동하지 않았다.'},
});
export function jokboBenefit(form,sample){
 const info=JOKBO_BENEFITS[form.id];if(!info)return null;
 const raw=sample.coins||0,coinCaps=raw?[2,3,5,7,9].map(coinCap=>calculate({...sample.s,coinCap,earned:0}).coins):[];
 return {...info,coinCaps,raw,heals:sample.heals||0,extra:sample.extra||0}
}

// Per-form practical guidance, authored for the exact printed example deck.
// Discovery hints remain separate (unrevealed forms only).
export const JOKBO_TACTICS=Object.freeze({
 'rally-point':'상대 서브를 받아 #3과 #13으로 기본점수를 쌓고, 무실점 #36과 뒷절반 수신 #39로 배수를 보태거라.',
 'rally-ace':'내 서브에서 #1·#6의 기본점수에 #2의 에이스 배수를 더하거라. 긴 랠리를 만들 필요가 없느니라.',
 'rally-power':'빠른 하단 파워슛으로 #24를 발동하되 내 접촉 3회 이내에 끝내 #56의 ×1.9도 챙기거라.',
 'rally-toss':'점프 수신 후 토스를 거쳐 공격하면 #15·#49의 점수와 #51의 두 동작 재합산을 함께 얻느니라.',
 'rally-dive':'다이빙만으로 끝내지 말고 한 번 더 받아 #25를 켜거라. 수비 위치와 종류까지 바꾸면 #42·#75가 살아나느니라.',
 'shape-2111':'#83 바로 오른쪽에 #67, 셋째에 #68을 두거라. 더한 배수를 복사한 뒤 곱배수로 불리는 진형이니라.',
 'grade-N':'낮은 등급만으로도 수신 위치를 바꾸고 아이템을 얻어 기본점수를 더할 수 있느니라. #18은 강타를 받아낸 뒤 배수를 보탠다.',
 'rally-air':'이동 점프 수신으로 #9를 켜고 공중 공격을 두 번 이어 #49의 기본점수와 #50의 ×1.8을 얻거라.',
 'rally-wall':'세 번의 수신을 지키며 #13·#73을 누적하거라. 강타를 맞받아 #18을 켜고, 공격을 자제하면 #79의 ×2.4를 얻는다.',
 'rally-directions2':'전방과 후방을 번갈아 쏘아 #38의 기본 +120과 #48의 방향 배수를 함께 노리거라.',
 'shape-41':'논개 네 장의 인물 집중으로 #69를 살리고, 앞의 #83으로 그 기본점수 효과를 한 번 더 받아오거라.',
 'shape-32':'세 장의 인물 집중으로 #69의 기본점수를 얻고, 여러 수신과 긴 랠리로 #75·#79의 곱배수를 연달아 켜거라.',
 'shape-311':'직전과 다른 대표 족보로 #45를 발동하고 #67의 인접 배수와 셋째 칸 #68의 곱셈을 이어가거라.',
 'shape-221':'서로 다른 두 쌍을 활용해 #67의 양옆을 맞추고, #83으로 오른쪽 #67의 배수를 복사하거라.',
 'grade-R':'다이빙 뒤 다시 받아 #25로 기본점을 높이고, 뒷절반·앞절반을 모두 지켜 #39·#42의 배수를 더하거라.',
 'mono-hamo':'하모 다섯 장은 오래 받아낼수록 빛나느니라. #55의 접촉 배수와 #73의 수신 누적을 #79의 ×2.4로 마무리하거라.',
 'mono-ayo':'아요 다섯 장은 방향과 공중 공격이 무기니라. #44로 파워슛마다 점수를 쌓고 #80의 사방 곱배수를 노려라.',
 'mono-nongae':'논개 다섯 장이면 #69가 기본 +275를 주느니라. 수신 종류를 바꾸어 #75의 ×3을 붙이는 것이 핵심이다.',
 'mono-powerduk':'룰렛을 돌려 #23과 #77을 켜고, #83 바로 오른쪽 #53의 배수 효과로 잭팟을 키우거라.',
 'mono-kimsimin':'다이빙 후 하단 파워슛을 노리되 마지막 하트에서는 #66의 수비 후 득점 ×2가 역전의 열쇠가 되느니라.',
 'grade-mix':'네 등급을 섞더라도 인접 캐릭터와 수비 종류를 맞추어라. #67의 배수와 #69의 같은 인물 집중, #75의 곱셈을 묶는 진형이다.',
 'tech-normal':'일반 카드 세 장이면 #70이 배수 +6을 보태느니라. 값싼 일반 카드도 #69의 인물 집중과 맞물릴 수 있다.',
 'tech-small':'두 장만 장착하면 #70의 빈 슬롯 세 개가 ×2.5를 주느니라. #83으로 이를 복제하면 ×2.5를 두 번 곱한다.',
 'rally-super':'기력을 충분히 채운 뒤 공중 공격과 초필살기로 #53의 배수 +6을 얻거라. #49의 수신·공격 기본점수도 함께 쌓인다.',
 'rally-directions3':'세 방향을 성공시켜 #48의 배수 +6과 #80의 ×2.5를 얻고, 공중 공격 두 번으로 #50도 발동하거라.',
 'rally-counter':'상대 강타를 반격해 득점하면 #60의 가산 배수와 #78의 곱배수가 붙느니라. 반격 한 번부터 힘을 발휘한다.',
 'grade-SR':'#69의 기본점수와 #67의 가산 배수를 앞에 놓고, 셋째 #68과 마지막 기회의 #62로 곱배수를 이어가거라.',
 'tech-ace':'#2의 가산 배수 뒤에 #74의 에이스 ×3을 놓아라. 두 효과가 동시에 발동해야 이 초식이 완성되느니라.',
 'tech-air':'#49로 공중 동작 기본점수를 모으고 #50의 ×1.8 뒤, #83이 오른쪽 #54의 상·하단 조합 ×2를 복제하도록 하거라.',
 'tech-copy':'#65 왼쪽에 #61, #83 오른쪽에 #62를 두어라. 마지막 기회에 다이빙과 파워슛을 성공시켜 덧셈과 곱셈을 모두 복제한다.',
 'rally-gold':'일반 필살보다 높은 황금초필살기 족보 200×6을 노려라. 기력 10칸에서 공중 공격을 성공시키면 #53도 발동한다.',
 'rally-chain':'반격을 연속 성공시켜 #60의 내 반격 가산 배수를 누적하고, 반격 2회 이상인 #78의 ×2.5를 얻거라.',
 'rally-perfect':'네 방향을 모두 성공시키면 대표 족보 300×10이 열린다. #80의 사방 ×4를 더해 한 랠리에서 큰 점수를 노려라.',
 'tech-arrangement':'#67의 서로 다른 양옆, 셋째 #68, 서로 다른 다섯 인물 #72를 동시에 맞추고 #83은 반드시 #72 왼쪽에 두거라.',
 'tech-wall':'#55·#73의 긴 수신 누적에 #75의 세 수신 종류 ×3과 #79의 강타 없는 랠리 ×2.4를 모두 맞추는 비법이니라.',
 'tech-perfect':'네 방향을 모두 성공하는 것에 더해 반드시 #80을 장착하거라. 대표 족보와 별개로 카드 자체의 방향 4종 ×4가 핵심이다.',
 'tech-counter':'내 반격 두 번으로 #60의 배수를 쌓고 #78의 연쇄 ×2.5를 발동하거라. #83은 #50의 공중 공격 곱배수를 복제한다.',
 'tech-last':'하트와 기회가 각각 하나일 때 다이빙으로 #61, 수비로 #66, 파워슛 마무리로 #62를 켜는 최후의 역전술이다.'
});
