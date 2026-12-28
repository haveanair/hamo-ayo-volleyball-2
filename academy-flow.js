// Independent tutorial flow. No ordinary progression writes before real final clear.
export const ACADEMY_KEY='hamo-ayo.academy.session.v1', COMPLETE_KEY='hamo-ayo.academy.complete.v1', RESUME_KEY='hamo-ayo.academy.resume.v2', TOTAL=6;
export const MINI_MODES=Object.freeze([0,2,3,4]);
export const ACADEMY_DECK_TARGET=1200, ACADEMY_DECK_RALLIES=3;
export function academyDeckGate(s){const wins=s.history.filter(r=>r.score>0).length;s.won=s.total>=ACADEMY_DECK_TARGET&&wins>=ACADEMY_DECK_RALLIES;s.over=s.won||s.hp<=0||s.tries<=0;return wins}
// Fixed introductory serve pair plus four varied but useful cards; a loaner
// draw belongs to one attempt and stays unchanged through retries/re-entry.
const PRACTICE_POOLS=Object.freeze([[6,31],[18,20,32,36,45],[4,5,16,34],[73,74,75,76,77,78,79,80,81,82,83,84]].map(a=>Object.freeze(a)));
export const PRACTICE_OFFER_COUNT=PRACTICE_POOLS.reduce((a,b)=>a*b.length,1);
function attemptHash(attempt){let hash=2166136261;for(const ch of String(attempt)){hash=Math.imul(hash^ch.charCodeAt(0),16777619)>>>0}return hash}
function offerIndex(s){return Number.isInteger(s?.offer)&&s.offer>=0&&s.offer<PRACTICE_OFFER_COUNT?s.offer:attemptHash(s?.attempt||'legacy')%PRACTICE_OFFER_COUNT}
export function academyPracticeCards(s){let ix=offerIndex(s);return [1,2,...PRACTICE_POOLS.map(pool=>{const id=pool[ix%pool.length];ix=Math.floor(ix/pool.length);return id})]}

const L={
ko:{title:'배구아카데미-튜토리얼',coach:'파워덕질 사장님',intro:'어서 오소! 공을 받는 것부터 멋진 반격까지, 한 단계씩 같이 해 보자고. 마지막엔 카드 조합으로 더 큰 점수를 만들어 보는 거야!',begin:'수업 시작',resume:'수업 이어하기',next:'다음 수업',practice:'연습 시작',retry:'다시 도전',exit:'아카데미로',pass:'잘했소! 다음 단계로!',fail:'괜찮소. 이번엔 타이밍을 조금 다르게 해 보자!',locked:'아카데미 완주 후 해금',finish:'아카데미 수료!',reward:'수료 보상 받기',home:'타이틀로',mini:'미니게임',done:'미니게임 해금! 수료 보상은 카드북에서 확인하시오.',firstDone:'첫 수료 보상은 슈퍼레어 카드 한 장이오!',repeatDone:'다시 수료했으니 일반 카드 한 장을 드리겠소!',replay:'처음부터 다시 연습',loan:'체험용 카드입니다. 카드북 소유권이나 정식 기록에 반영되지 않습니다.',deckHelp:'내가 빌려준 카드의 효과를 잘 보고 두 장 이상 골라 보소. 왼쪽부터 점수와 배수가 더해진다. 세 번 이상 득점하고 누적 1,200점을 넘겨 보소!',deckNeed:'카드를 두 장 이상 장착하세요.',goal:'목표',lesson:['연속 토스','중앙시장 다이빙','코인 표적','진주성 반격','실전 배구','덱빌딩 경기'],tip:['공의 낙하 지점을 따라 좌우로 움직이시오. 몸에 닿으면 자동으로 토스! 두 번 성공해 보소.','낮은 공은 방향과 공격 버튼을 함께 눌러 받아내시오. 다이빙 한 번이면 충분해!','점프한 뒤 안내 방향과 공격을 함께 입력하시오. 표적에 공을 보내 보소.','공이 가까워질 때 점프, 초록색 공격 안내에 맞춰 반격! 한 번 성공해 보소.','배운 조작을 한 데 모을 차례요. 아요와 5점 승부를 펼쳐 보소!','카드의 기본점수와 배수 효과가 쌓이는 걸 실제 랠리에서 느껴 보시오.']},
en:{title:'Volleyball Academy · Tutorial',coach:'Power Otaking Shopkeeper',intro:'Welcome! From receiving the ball to an amazing counter, we will learn together. Then build a deck and turn your rally into a higher score!',begin:'Start lesson',resume:'Resume lessons',next:'Next lesson',practice:'Start practice',retry:'Try again',exit:'Back to academy',pass:'Nicely done! Next lesson!',fail:'Try the timing a little differently. You can do it!',locked:'Unlock by completing the academy',finish:'Academy graduate!',reward:'Claim graduation reward',home:'Title screen',mini:'Minigames',done:'Minigames unlocked! Check your graduation reward in the cardbook.',firstDone:'Your first graduation reward is one super-rare card!',repeatDone:'Your repeat graduation reward is one normal card!',replay:'Practice from the beginning',loan:'Loaner cards. They do not enter your cardbook or official records.',deckHelp:'Choose at least two loaner cards. Base points and multipliers resolve from left to right. Win at least three rallies and score 1,200 points!',deckNeed:'Equip at least two cards.',goal:'Goal',lesson:['Continuous toss','Market dive','Coin targets','Fortress counter','Real volleyball','Deckbuilding match'],tip:['Move left and right beneath the ball. Contact automatically tosses it. Receive twice.','Receive the low ball by pressing direction and attack together. Land one dive.','Jump, then use the indicated direction and attack to send the ball to the target.','Jump as the ball approaches, then attack when the green prompt appears. Counter once.','Put your skills together in a five-point match against Ayo!','Watch the base score and multipliers build up in an actual rally.']},
ja:{title:'バレーボールアカデミー・チュートリアル',coach:'パワーオタキング店主',intro:'ようこそ！レシーブからカウンターまで練習し、最後はカードの組み合わせで高得点を目指そう！',begin:'レッスン開始',resume:'続きから',next:'次のレッスン',practice:'練習開始',retry:'再挑戦',exit:'アカデミーへ',pass:'お見事！次へ進もう！',fail:'大丈夫。少しタイミングを変えてみよう！',locked:'アカデミー修了後に解放',finish:'アカデミー修了！',reward:'修了報酬を受け取る',home:'タイトルへ',mini:'ミニゲーム',done:'ミニゲーム解放！修了報酬はカードブックで確認しよう。',firstDone:'初回修了報酬はスーパーレア1枚！',repeatDone:'再修了報酬はノーマルカード1枚！',replay:'最初から練習',loan:'体験用カードです。カードブックや正式記録には反映されません。',deckHelp:'借りたカードの効果を見て2枚以上装着しよう。基本点と倍率は左から計算するよ。3得点以上、累計1,200点を目指そう！',deckNeed:'カードを2枚以上装着してください。',goal:'目標',lesson:['連続トス','市場ダイビング','コインターゲット','城壁カウンター','実戦バレー','デッキ構築試合'],tip:['左右に動いてボールの下へ。当たると自動でトス。2回成功しよう。','低いボールは方向と攻撃を同時に押して1回ダイビング！','ジャンプして指定方向と攻撃を入力し、ターゲットを狙おう。','ボールが近づいたらジャンプ。緑の攻撃表示で1回カウンター！','アヨと5点先取の試合で練習の成果を発揮しよう。','実際のラリーで基本点と倍率が積み上がる様子を見よう。']},
'zh-Hans':{title:'排球学院·教程',coach:'POWER OTAKING 店主',intro:'欢迎！从接球到反击，一起逐步练习。最后用卡组组合打出更高分！',begin:'开始课程',resume:'继续课程',next:'下一课',practice:'开始练习',retry:'再次挑战',exit:'返回学院',pass:'干得漂亮！继续下一课！',fail:'没关系，试着调整时机！',locked:'完成学院教程后解锁',finish:'学院毕业！',reward:'领取毕业奖励',home:'返回标题',mini:'迷你游戏',done:'迷你游戏已解锁！请在卡册查看毕业奖励。',firstDone:'首次毕业奖励为一张超稀有卡牌！',repeatDone:'再次毕业奖励为一张普通卡牌！',replay:'从头练习',loan:'体验用借用卡牌，不计入卡册或正式记录。',deckHelp:'查看借用卡牌的效果并装备至少两张。基础分与倍率从左到右计算，至少赢得三个回合，累计1,200分！',deckNeed:'请装备至少两张卡牌。',goal:'目标',lesson:['连续垫球','市场鱼跃救球','金币目标','城墙反击','实战排球','卡组构筑比赛'],tip:['左右移动到球下方，身体触球会自动垫球。成功两次。','低球同时按方向和攻击键，成功鱼跃救球一次。','跳起后按提示方向和攻击键，将球打向目标。','球接近时跳起，绿色攻击提示出现时反击一次。','和阿约打一场五分制比赛，综合运用所学。','在真实回合中观察基础分与倍率如何叠加。']},
'zh-Hant':{title:'排球學院·教學',coach:'POWER OTAKING 店主',intro:'歡迎！從接球到反擊，一起逐步練習。最後用牌組組合打出更高分！',begin:'開始課程',resume:'繼續課程',next:'下一課',practice:'開始練習',retry:'再次挑戰',exit:'返回學院',pass:'做得好！繼續下一課！',fail:'沒關係，試著調整時機！',locked:'完成學院教學後解鎖',finish:'學院畢業！',reward:'領取畢業獎勵',home:'返回標題',mini:'迷你遊戲',done:'迷你遊戲已解鎖！請在卡冊查看畢業獎勵。',firstDone:'首次畢業獎勵為一張超稀有卡牌！',repeatDone:'再次畢業獎勵為一張普通卡牌！',replay:'從頭練習',loan:'體驗用借用卡牌，不計入卡冊或正式紀錄。',deckHelp:'查看借用卡牌的效果並裝備至少兩張。基礎分與倍率由左至右計算，至少贏得三個回合，累計1,200分！',deckNeed:'請裝備至少兩張卡牌。',goal:'目標',lesson:['連續墊球','市場魚躍救球','金幣目標','城牆反擊','實戰排球','牌組構築比賽'],tip:['左右移動到球下方，身體觸球會自動墊球。成功兩次。','低球同時按方向和攻擊鍵，成功魚躍救球一次。','跳起後按提示方向和攻擊鍵，將球打向目標。','球接近時跳起，綠色攻擊提示出現時反擊一次。','和阿約打一場五分制比賽，綜合運用所學。','在真實回合中觀察基礎分與倍率如何疊加。']}
};
const journey={
ko:{intro:'어서 오이소! 오늘 진주 배구 한마당에 같이 나가 보자. 아요가 코트에서 기다리고 있다. 우선 공부터 받아 보겠나?',rallies:'득점',go:'코트로 가자!',resume:'이어서 도전',next:'좋아, 가자!',pass:'좋았어!',fail:'괜찮다. 감을 잡을 때까지 다시 해 보자!',tip:['이리 와 보소. 공이 떨어지는 곳으로 움직여 몸으로 받아라. 이번엔 서로 다른 공 5개를 연속으로 받아 보자!','시장 바닥에 낮게 깔리는 공은 그냥 받기 어렵제? 방향과 공격을 함께 눌러 서로 다른 공 3개를 살려 보소.','잘 받는 것만으로는 부족하제. 점프하고 방향과 공격을 함께 눌러 위·아래·앞·뒤 네 표적을 맞혀 보소!','자, 이번엔 상대의 필살기다! 점프하고 초록색 순간에 공격을 맞춰라. 반격 3번을 성공해 보자!','이제 아요와 진짜 승부다. 방금 익힌 조작으로 먼저 5점을 따 보소!','실력으로 이겼으니 이번엔 카드의 힘을 빌려 보자. 두 장 이상 조합해서 3득점 이상, 누적 1,200점을 넘겨 보소!'],bridge:['공이 이제 손에 붙는구나! 시장 쪽으로 가면 더 까다로운 공이 있다.','그 정도면 바닥에 떨어지는 공도 살리겠소! 이제 공을 원하는 곳으로 보내 보자.','멋지다! 마지막 비장의 한 수, 상대 필살기를 되받아치는 거다.','오호, 진짜 제법인데! 아요야, 슬슬 몸 좀 풀어라. 정식 한 판이다!','아이고, 이제는 배구 선수 다 됐구나! 내 가게에서 특별한 카드도 빌려줄게.','이 정도면 진주 한 바퀴도 충분히 돌겠소! 오늘의 기념 카드다.'],finish:'진주 배구 한마당 수료!'},
en:{intro:'Welcome! Ayo is waiting at the court for the Jinju volleyball festival. Come on, let us receive a few balls first!',rallies:'Rallies won',go:'Let’s go to the court!',resume:'Continue the adventure',next:'Let’s go!',pass:'Nicely done!',fail:'No worries. Try again until you find the rhythm!',tip:['Move beneath the ball and receive it with your body. Receive five different balls without missing!','A low ball is harder to save. Press direction and attack together to dive for three different balls.','Now send the ball exactly where you want it. Jump, then attack toward each of the four targets!','Here comes a special attack! Jump, then attack on the green cue. Counter three times!','Now face Ayo for real. Use what you learned and score five points first!','You have the skills; now try the power of cards. Equip at least two and win three rallies and score 1,200 points!'],bridge:['You have the feel for it! There are trickier balls at the market.','You can even save a low ball now! Let us aim our shots.','Beautiful! One more trick: return an opponent’s special attack.','Not bad at all! Ayo, warm up. Time for a real match!','You are a volleyball player now! Let me lend you some special cards from my shop.','You are ready to tour Jinju! Here is a commemorative card.'],finish:'Jinju Volleyball Festival · Graduation!'},
ja:{intro:'ようこそ！晋州のバレー大会に出よう。アヨがコートで待っているよ。まずはボールを受けてみよう！',rallies:'得点',go:'コートへ行こう！',resume:'冒険の続きへ',next:'行こう！',pass:'お見事！',fail:'大丈夫。コツをつかむまで挑戦しよう！',tip:['落下地点へ動いて体で受けよう。違う球を5回連続で受けよう！','低い球は難しいね。方向と攻撃を同時に押し、違う球を3回ダイビングで救おう。','ジャンプして方向と攻撃を入力。4方向のターゲットを狙おう！','相手の必殺技だ！ジャンプして緑の表示で攻撃。3回カウンターしよう！','アヨと本番だ。覚えた技で5点先取しよう！','今度はカードの力も借りよう。2枚以上装着して3得点以上、累計1,200点を目指そう！'],bridge:['感覚がつかめたね！市場にはもっと難しい球があるよ。','低い球も救えたね！次は狙った場所へ打とう。','見事！最後は相手の必殺技を返してみよう。','なかなかやるね！アヨ、そろそろ本番だ！','立派な選手だね！店の特別なカードを貸すよ。','晋州を巡る準備ができたね！記念カードだ。'],finish:'晋州バレー大会・修了！'},
'zh-Hans':{intro:'欢迎！一起参加晋州排球大会吧。阿约在球场等你，先接几个球试试！',rallies:'得分回合',go:'去球场吧！',resume:'继续挑战',next:'出发吧！',pass:'太棒了！',fail:'没关系，找到手感再来！',tip:['移动到落点，用身体接球。连续接住五种不同的球！','低球不好接，同时按方向和攻击键，救起三种不同的球！','跳起后按方向和攻击键，命中四个方向的目标！','对方使出必杀技了！跳起，在绿色提示时攻击，成功反击三次！','和阿约正式比赛，用所学率先赢得五分！','现在试试卡牌的力量。装备至少两张，赢得三个回合，累计1,200分！'],bridge:['掌握手感了！市场还有更难接的球。','低球也能救起了！接下来把球打向目标。','漂亮！最后练习反击对方的必杀技。','很不错！阿约，准备正式比赛吧！','你已经是排球选手了！我借你几张店里的特别卡牌。','准备好畅游晋州了！这是纪念卡牌。'],finish:'晋州排球大会·毕业！'},
'zh-Hant':{intro:'歡迎！一起參加晉州排球大會吧。阿約在球場等你，先接幾個球試試！',rallies:'得分回合',go:'去球場吧！',resume:'繼續挑戰',next:'出發吧！',pass:'太棒了！',fail:'沒關係，找到手感再來！',tip:['移動到落點，用身體接球。連續接住五種不同的球！','低球不好接，同時按方向和攻擊鍵，救起三種不同的球！','跳起後按方向和攻擊鍵，命中四個方向的目標！','對方使出必殺技了！跳起，在綠色提示時攻擊，成功反擊三次！','和阿約正式比賽，用所學率先贏得五分！','現在試試卡牌的力量。裝備至少兩張，贏得三個回合，累計1,200分！'],bridge:['掌握手感了！市場還有更難接的球。','低球也能救起了！接下來把球打向目標。','漂亮！最後練習反擊對方的必殺技。','很不錯！阿約，準備正式比賽吧！','你已經是排球選手了！我借你幾張店裡的特別卡牌。','準備好暢遊晉州了！這是紀念卡牌。'],finish:'晉州排球大會·畢業！'}
};
export const academyCopy=locale=>({...L[locale]||L.ko,...journey[locale]||journey.ko});

// Each completion belongs to a particular attempt and the actual finished lesson.
// Old unclaimed cursors beyond the drills are ambiguous: repeat only the two real matches.
const prefixMask=step=>(1<<step)-1;
function parseAcademy(raw){
 try{
  const s=JSON.parse(raw);
  if(!s||![1,2].includes(s.v)||!Number.isInteger(s.step)||s.step<0||s.step>TOTAL)return null;
  const attempt=typeof s.attempt==='string'&&/^[a-zA-Z0-9-]{1,80}$/.test(s.attempt)?s.attempt:'legacy';
  if(s.v===2&&s.mask!==prefixMask(s.step))return null;
  const step=s.v===1&&!s.claimed?Math.min(s.step,4):s.step;
  return {...s,v:2,step,attempt,mask:prefixMask(step),offer:offerIndex({...s,attempt})};
 }catch{return null}
}
function durableStore(session,explicit){
 if(explicit!==undefined)return explicit;
 try{return session===globalThis.sessionStorage?globalThis.localStorage:null}catch{return null}
}
function persistAcademy(s,session,durable=undefined){
 session.setItem(ACADEMY_KEY,JSON.stringify(s));
 const backup=durableStore(session,durable);try{backup?.setItem(RESUME_KEY,JSON.stringify(s))}catch{}
}
export function readAcademy(storage=globalThis.sessionStorage,durable=undefined){
 try{
  const backup=durableStore(storage,durable);
  const local=parseAcademy(storage.getItem(ACADEMY_KEY)),remote=parseAcademy(backup?.getItem(RESUME_KEY));
  // The durable attempt owns progression if a second tab has explicitly
  // restarted. Within that attempt a later completed step wins, never a stale tab.
  const chosen=remote&&(!local||remote.attempt!==local.attempt||remote.step>=local.step)?remote:local;
  if(!chosen)return null;
  if(backup){try{if(!local||JSON.stringify(local)!==JSON.stringify(chosen))storage.setItem(ACADEMY_KEY,JSON.stringify(chosen));if(!remote||JSON.stringify(remote)!==JSON.stringify(chosen))backup.setItem(RESUME_KEY,JSON.stringify(chosen))}catch{}}
  return chosen
 }catch{return null}
}
export function beginAcademy(storage=globalThis.sessionStorage,durable=undefined){
 const previous=readAcademy(storage,durable);
 const s={v:2,step:0,mask:0,attempt:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)};
 s.offer=offerIndex(s);if(previous&&s.offer===previous.offer)s.offer=(s.offer+1)%PRACTICE_OFFER_COUNT;
 persistAcademy(s,storage,durable);return s
}
export function academyPassEvidence(step,p){
 if(!p||p.step!==step||p.finished!==true)return false;
 const atLeast=(n,min)=>Number.isInteger(n)&&n>=min;
 if(step<4)return p.mode===MINI_MODES[step]&&atLeast(p.count,[5,3,4,3][step]);
 if(step===4)return p.kind==='match'&&p.winner===0&&atLeast(p.points,5);
 if(step===5)return p.kind==='deck'&&atLeast(p.cards,2)&&atLeast(p.score,ACADEMY_DECK_TARGET)&&atLeast(p.wins,ACADEMY_DECK_RALLIES);
 return false
}
export function advanceAcademy(expected,evidence,storage=globalThis.sessionStorage,durable=undefined){
 const s=readAcademy(storage,durable);
 if(!s||s.step!==expected||s.claimed||evidence?.attempt!==s.attempt||!academyPassEvidence(expected,evidence))return null;
 const next={...s,step:expected+1,mask:prefixMask(expected+1)};
 persistAcademy(next,storage,durable);return next
}
export function academyUnlocked(storage=globalThis.localStorage){try{for(const key of ['hamo-ayo.album.3','hamo-ayo.album.3.backup']){const b=JSON.parse(storage.getItem(key));if(b?.first?.academyV1===true)return true;}return storage.getItem(COMPLETE_KEY)==='1'}catch{return false}}
// Only genuinely new saves must do Academy first. Prior earned matches,
// cards, quests, minigame records, or adventure records are grandfathered.
export function academyNeedsTutorial({storage=globalThis.localStorage,all=false}={}){
 if(all||academyUnlocked(storage))return false;
 const get=k=>{try{return JSON.parse(storage.getItem(k))}catch{return null}};
 const pos=n=>Number.isFinite(n)&&n>0,values=o=>o&&typeof o==='object'?Object.values(o):[];
 const progress=o=>o&&typeof o==='object'&&(pos(o.cleared)||pos(o.wins)||['routes','finishes','hardRoutes','deathmatchRoutes','masterRoutes','endingStages'].some(k=>values(o[k]).some(pos))||pos(o.miniBasic)||pos(o.miniHard)||values(o.runs).some(r=>pos(r?.next)));
 if(['hamo-ayo-web.v1','hamo-ayo-web.v1.backup'].some(k=>progress(get(k))))return false;
 const earnedBook=o=>o&&typeof o==='object'&&(Array.isArray(o.cards)&&o.cards.some(n=>Number.isInteger(n)&&n>=0&&n<128)||values(o.quests).some(q=>pos(q?.step)||pos(q?.value)||pos(q?.mask))||Array.isArray(o.endings)&&o.endings.length>0);
 if(['hamo-ayo.album.3','hamo-ayo.album.3.backup'].some(k=>earnedBook(get(k))))return false;
 const quests=get('hamo-ayo.quests');if(values(quests?.steps).some(q=>pos(q?.step)||pos(q?.value)||pos(q?.mask))||quests?.endings?.length)return false;
 const rankings=get('hamo-ayo.minigames.volleyball.top10.v3');if(values(rankings).some(r=>Array.isArray(r)&&r.length))return false;
 const journey=get('jinju.lab.card.adventure.197');if(journey&&Object.keys(journey).some(k=>k!=='records'&&k!=='version'&&journey[k])||values(journey?.records).length)return false;
 return true
}
export const academyFirstMenuCopy=locale=>({
 ko:{start:'게임 시작',resume:'이어서 연습',note:'배구아카데미 · 튜토리얼'},
 en:{start:'Start Game',resume:'Resume Practice',note:'Volleyball Academy · Tutorial'},
 ja:{start:'ゲーム開始',resume:'練習を続ける',note:'バレーアカデミー · チュートリアル'},
 'zh-Hans':{start:'开始游戏',resume:'继续练习',note:'排球学院 · 教程'},
 'zh-Hant':{start:'開始遊戲',resume:'繼續練習',note:'排球學院 · 教學'}
}[locale]||{start:'Start Game',resume:'Resume Practice',note:'Volleyball Academy · Tutorial'});
export function academyCanClaim(book,s){return s?.step===TOTAL&&!s.claimed&&!(book.first?.academyClaims||[]).includes(s.attempt)&&!(s.attempt==='legacy'&&book.first?.academyV1)}
// A deterministic pick for the same attempt lets the finale warm exactly one card before claim.
export function academyRewardCard(book,s,storage=globalThis.localStorage){
 if(!academyCanClaim(book,s))return undefined;
 const first=!academyUnlocked(storage),starts=first?[48,24,0]:[0];
 const pool=starts.map(start=>Array.from({length:24},(_,i)=>start+i).filter(i=>!book.cards.includes(i))).find(a=>a.length)||[];
 return pool.length?pool[attemptHash(s.attempt)%pool.length]:undefined;
}
export function markAcademyBonus(book,{session=globalThis.sessionStorage,storage=globalThis.localStorage}={}){
 const s=readAcademy(session);
 if(s?.step!==TOTAL)return {error:true,ids:[]};
 // Re-read persistent claims in case the same completed attempt is opened in another tab.
 try{const saved=JSON.parse(storage.getItem('hamo-ayo.album.3'));if(saved?.first?.academyClaims?.includes(s.attempt))return {ids:[],already:true,book};}catch{}
 if(!academyCanClaim(book,s))return {ids:[],already:true,book};
 const first=!academyUnlocked(storage),n=academyRewardCard(book,s,storage);
 const next={...book,first:{...book.first,academyV1:true,academyClaims:[...(book.first?.academyClaims||[]),s.attempt]},cards:n===undefined?book.cards.slice():[...book.cards,n]};
 try{const data=JSON.stringify(next);storage.setItem('hamo-ayo.album.3',data);try{storage.setItem('hamo-ayo.album.3.backup',data);storage.setItem(COMPLETE_KEY,'1')}catch{}try{persistAcademy({...s,claimed:true},session)}catch{}return {ids:n===undefined?[]:[n],book:next,first}}catch{return {error:true,ids:[]}}
}
export function academyHref(step){return step<TOTAL-2?'minigames/?academy=1&v=15':step<TOTAL?'./?academy='+ (step===4?'match':'deck')+'&v=15':'academy.html?v=15'}
