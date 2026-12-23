// Shared card book and adventure shop descriptions. One set covers four fragments.
export const BOOST_NAMES=Object.freeze(['공북문','남강','중앙시장','파워덕질','진주성','하모','아요','논개','오소','파워덕질','김시민 장군']);
export const BOOST_POWER=Object.freeze([0,.2,.4,.6,1]);
export const boostCardCost=i=>i<0?0:i<5?2:3;
// The choice is made once at the start of a three-match stage. The purchased
// pair is locked through both shops, the boss and any retries; no mid-stage
// refunds or purchases. Awake itself remains once per individual match.
export const stageBoostEditable=run=>!!(run&&run.leg===0&&!run.shop&&!run.boostLocked);
export function toggleStageBoost(run,i,power){
 if(!stageBoostEditable(run)||!Number.isInteger(i)||i<0||i>=BOOST_NAMES.length||!power||!Array.isArray(run.boost))return false;
 const j=Number(i>=5),old=run.boost[j],next=old===i?-1:i,cost=boostCardCost(next)-boostCardCost(old);
 if(run.coins<cost)return false;
 run.coins-=cost;run.boost[j]=next;return true;
}
export function lockStageBoost(run){
 if(!stageBoostEditable(run))return false;
 run.boostLocked=true;return true;
}

export function boostSetForCard(n){return Number.isInteger(n)&&n>=84&&n<128?Math.floor((n-84)/4):-1}
export function boostFragmentCount(i,cards=[]){
 if(!Number.isInteger(i)||i<0||i>=BOOST_NAMES.length)return 0;
 const first=84+i*4;
 return new Set(cards.filter(n=>Number.isInteger(n)&&n>=first&&n<first+4)).size;
}
export const boostCardPower=(i,cards)=>BOOST_POWER[boostFragmentCount(i,cards)];
export function boostEffectText(i,x){
 const times=k=>'×'+Number((1+k*x).toFixed(2));
 const pct=Math.round(x*100),amount=Number(x.toFixed(2));
 return ['첫 기본점수 보너스 '+times(1),'연속 득점마다 배수 +'+amount,'카드 코인 +'+pct+'% (올림)'+(x===1?' · 상점 첫 갱신 무료':''),'카드 3종 발동 '+times(.5),'마지막 기회 '+times(2),'첫 실점 뒤 득점 '+times(1)+(x===1?' · 첫 실점 보호':''),'파워슛 득점 '+times(1),'하트 1개로 득점 '+times(1)+(x===1?' · 하트 +1':''),'다이빙·강타 수비 후 +'+Math.round(100*x),'카드 4종 발동 '+times(1.5),'반격 득점 '+times(3)][i]||'';
}
const conditions=[
 '득점한 랠리의 첫 번째 기본점수 카드 보너스를 강화합니다.',
 '연속으로 득점할 때 현재 연승 수만큼 가산 배수 효과가 커집니다.',
 '카드 효과로 코인을 얻었을 때 추가 코인을 받습니다.',
 '득점한 랠리에서 서로 다른 카드 3종 이상이 발동하면 최종 배수를 강화합니다.',
 '남은 득점 기회가 하나일 때 득점하면 최종 배수를 강화합니다.',
 '실점한 뒤 처음 득점할 때 발동합니다. 완성 시 첫 실점의 하트 손실도 막습니다.',
 '파워슛으로 득점하면 발동합니다.',
 '하트가 1개 남은 상태에서 득점하면 발동합니다. 완성 시 하트도 1개 회복합니다.',
 '다이빙 또는 상대 강타 수비를 한 뒤 득점하면 기본점수가 추가됩니다.',
 '득점한 랠리에서 서로 다른 카드 4종 이상이 발동하면 최종 배수가 강화됩니다.',
 '반격으로 마무리해 득점하면 최종 배수가 강화됩니다.'
];
export function boostCardDetails(n,cards=[]){
 const i=boostSetForCard(n);if(i<0)return null;
 const count=boostFragmentCount(i,cards),kind=i<5?'배경 카드 · 축복':'초필살기 카드 · 각성';
 return {index:i,name:BOOST_NAMES[i],kind,count,cost:boostCardCost(i),condition:conditions[i],
  current:count?boostEffectText(i,BOOST_POWER[count]):'조각 미보유',
  timing:i<5?'스테이지당 장착 · 3경기 유지 · 조건 충족 시 발동':'스테이지당 장착 · 3경기 유지 · 선수와 관계없이 경기당 1회 자동 발동',
  levels:BOOST_POWER.slice(1).map((power,j)=>({count:j+1,percent:Math.round(power*100),effect:boostEffectText(i,power)}))};
}
