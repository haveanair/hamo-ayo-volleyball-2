// Graduating players get a brief, manually-paced introduction to the actual
// main game. Source: intro/index.html, progression.js, abilities.js, and the
// official adventure rules. Does not touch rewards, decks or save progress.
export const FINALE_KEY='hamo-ayo.academy.finale-guide.v1';
export const FINALE_PAGES=5;
const copy={
 ko:{next:'다음 이야기',skip:'건너뛰기',finish:'좋아, 모험으로!',count:'이야기',pages:[
 ['진주의 다섯 무대','수료를 축하하오! 오늘 훈련은 시작에 불과하오!\n공북문에서 아요와 첫 승부를 벌이고, 남강과 중앙시장, 우리 가게를 지나 진주성 미디어아트까지 달려 보소.\n이길 때마다 새로운 친구가 기다린다오. 친구와 한 기기로 2인 대전도 해 보소!',['공북문','중앙시장','진주성 미디어아트']],
 ['한 판마다 다른 승부','방금 익힌 스파이크와 반격을 기억하시오. 기력이 차면 캐릭터마다 다른 초필살기가 나간다오!\n코트의 아이템으로 룰렛을 돌려 가속·결빙이나 황금 초필살기를 노려 보소. 실력이 늘면 체력으로 겨루는 데스매치도 열리오.',['초필살기와 반격']],
 ['128장의 추억','본편은 5점짜리 연습과 다르오. 10점 이상 정식 경기를 이기며 카드북을 채워 보소.\n캐릭터 카드 84장과 풍경·초필살기 조각 44장! 난이도 3부터는 메달과 트로피도 기다린다오. 모두 모을 수 있겠소?',['카드북과 수집 보상']],
 ['37억 가지 덱의 세계','서로 다른 캐릭터 카드 20장을 모으면 카드 대모험이 열리오.\n예를 들어 하모의 첫 서브는 서브 득점에 기본 +35, 아요의 첫 서브는 서비스 에이스에 배수 +3! 84종에서 다섯 장의 순서까지 바꿔 보면 이론상 37억 가지가 넘는 배치가 나온다오.',['하모 · 첫 서브 / 기본 +35','아요 · 첫 서브 / 배수 +3']],
 ['이제부터 진짜 모험이 시작된다!','내 가게에서 카드를 사고 강화하며 세 경기마다 보스의 도전을 넘어서 보소. 첫 초식을 익히면 족보보감이 열리고, 45가지 초식이 기다린다오.\n다섯 스테이지 너머 무한도전에서 그대만의 기록을 써 내려가시오.\n자, 진주가 그대를 기다리고 있소!',['진주의 마지막 코트, 새로운 출발']]
 ]},
 en:{next:'Next story',skip:'Skip',finish:'On to the adventure!',count:'Story',pages:[
 ['Five stages across Jinju','Congratulations on graduating! Today was only the beginning!\nFace Ayo at Gongbungmun, then travel through the Nam River, Central Market, my shop and the Jinju Fortress media-art stage.\nWin to meet new friends, or play a two-player match on one device!',['Gongbungmun','Central Market','Jinju Fortress']],
 ['Every match is different','Remember those spikes and counters? Fill your gauge to unleash each character’s special attack!\nCollect court items and spin the roulette for speed, freezing or a golden special. As your skills grow, unlock the health-based Deathmatch.',['Special attacks and counters']],
 ['128 memories to collect','The real game is more than a five-point practice match. Win proper matches of ten points or more to build your cardbook.\nCollect 84 character cards and 44 scene or special-attack fragments. Medals and trophies await from difficulty three!',['Cardbook and rewards']],
 ['Over 3.7 billion deck layouts','Collect 20 different character cards to unlock Card Adventure.\nFor example, Hamo’s First Serve adds 35 base points on a serving rally won; Ayo’s First Serve adds 3 to the multiplier on a service ace. With 84 cards, five distinct ordered cards give more than 3.7 billion theoretical layouts!',['Hamo · First Serve / Base +35','Ayo · First Serve / Multiplier +3']],
 ['The real adventure starts now!','Buy and upgrade cards at my shop and take on a boss every third match. Learn your first form to unlock the martial-arts manual, with 45 forms to discover.\nClear five stages and strive for your own record in the endless challenge.\nNow, Jinju is waiting for you!',['The final court, a new beginning']]
 ]},
 ja:{next:'次の物語',skip:'スキップ',finish:'冒険へ行こう！',count:'物語',pages:[
 ['晋州の五つの舞台','修了おめでとう！今日の練習はまだ始まりだ！\n公北門でアヨと勝負し、南江、中央市場、店を経て晋州城のメディアアートへ。\n勝つたびに新しい仲間が待っている。同じ端末で二人対戦もできるぞ！',['公北門','中央市場','晋州城メディアアート']],
 ['試合ごとに違う勝負','覚えたスパイクとカウンターを忘れるな。ゲージがたまればキャラごとの必殺技！\nアイテムルーレットで加速や凍結、黄金の必殺技を狙おう。腕を上げれば体力制のデスマッチも解放されるぞ。',['必殺技とカウンター']],
 ['128枚の思い出','本編は5点の練習試合とは違う。10点以上の本戦で勝ってカードブックを埋めよう。\nキャラカード84枚と背景・必殺技のかけら44枚。難易度3からメダルとトロフィーも待っているぞ！',['カードブックと報酬']],
 ['37億通りを超えるデッキ','異なるキャラカード20枚でカード大冒険が開く。\n例を挙げると、ハモの初サーブは自分のサーブから得点で基本点+35。アヨの初サーブはサービスエースで倍率+3。84枚から異なる5枚を順序付きで選ぶと、理論上37億通りを超える！',['ハモ・初サーブ / 基本+35','アヨ・初サーブ / 倍率+3']],
 ['本当の冒険はこれからだ！','店でカードを買って強化し、3試合ごとにボスに挑もう。最初の型を習得すると秘伝書が開き、45の型が待っている。\n5ステージを越え、無限挑戦で自分だけの記録を刻もう。\nさあ、晋州が君を待っているぞ！',['最後のコート、新しい始まり']]
 ]},
 'zh-Hans':{next:'下一段故事',skip:'跳过',finish:'开始冒险吧！',count:'故事',pages:[
 ['晋州的五个舞台','恭喜毕业！今天的训练只是开始！\n先在拱北门与阿约交锋，再经过南江、中央市场、我的店，来到晋州城媒体艺术球场。\n胜利会带来新伙伴，也能在同一设备上与朋友进行双人比赛！',['拱北门','中央市场','晋州城媒体艺术']],
 ['每场比赛都不同','记住刚练习的扣球和反击。能量满后，可以释放每个角色不同的必杀技！\n收集球场道具转动轮盘，争取加速、冻结或黄金必杀技。提升实力后，还能解锁体力制生死战。',['必杀技与反击']],
 ['收藏128份回忆','正式游戏不只是五分练习赛。赢得10分或以上的正式比赛，充实卡册吧。\n84张角色牌、44张场景与必杀技碎片。从难度3起还有奖牌和奖杯等你收集！',['卡册与奖励']],
 ['超过37亿种牌组排列','集齐20种不同角色牌即可解锁卡牌大冒险。\n例如哈莫的首次发球在发球得分时基础分+35，阿约的首次发球在直接发球得分时倍率+3。从84种牌中选出不同的5张并考虑顺序，理论排列超过37亿种！',['哈莫·首次发球 / 基础+35','阿约·首次发球 / 倍率+3']],
 ['真正的冒险现在开始！','在我的店买牌并强化，每三场挑战一个首领。掌握第一个招式就能解锁秘籍，共45种招式等你探索。\n闯过五个关卡，在无限挑战中写下自己的纪录。\n晋州正在等你！',['最后的球场，新的开始']]
 ]},
 'zh-Hant':{next:'下一段故事',skip:'跳過',finish:'開始冒險吧！',count:'故事',pages:[
 ['晉州的五個舞台','恭喜畢業！今天的訓練只是開始！\n先在拱北門與阿約交鋒，再經過南江、中央市場、我的店，來到晉州城媒體藝術球場。\n勝利會帶來新夥伴，也能在同一裝置上與朋友進行雙人比賽！',['拱北門','中央市場','晉州城媒體藝術']],
 ['每場比賽都不同','記住剛練習的扣球和反擊。能量滿後，可以釋放每個角色不同的必殺技！\n收集球場道具轉動輪盤，爭取加速、凍結或黃金必殺技。提升實力後，還能解鎖體力制生死戰。',['必殺技與反擊']],
 ['收藏128份回憶','正式遊戲不只是五分練習賽。贏得10分或以上的正式比賽，充實卡冊吧。\n84張角色牌、44張場景與必殺技碎片。從難度3起還有獎牌和獎盃等你收集！',['卡冊與獎勵']],
 ['超過37億種牌組排列','集齊20種不同角色牌即可解鎖卡牌大冒險。\n例如哈莫的首次發球在發球得分時基礎分+35，阿約的首次發球在直接發球得分時倍率+3。從84種牌中選出不同的5張並考慮順序，理論排列超過37億種！',['哈莫·首次發球 / 基礎+35','阿約·首次發球 / 倍率+3']],
 ['真正的冒險現在開始！','在我的店買牌並強化，每三場挑戰一個首領。掌握第一個招式就能解鎖秘籍，共45種招式等你探索。\n闖過五個關卡，在無限挑戰中寫下自己的紀錄。\n晉州正在等你！',['最後的球場，新的開始']]
 ]}
};
export const finaleCopy=locale=>copy[locale]||copy.en;
export const FINALE_ART=Object.freeze([
 ['intro/court177-1.webp','intro/court177-3.webp','intro/court177-5.webp'],
 ['intro/skill135.png'],['intro/album135.png'],['cards/0.png','cards/1.png'],['intro/court177-5.webp']
]);
export function finaleSeen(storage=globalThis.localStorage){try{return storage.getItem(FINALE_KEY)==='1'}catch{return false}}
export function markFinaleSeen(storage=globalThis.localStorage){try{storage.setItem(FINALE_KEY,'1')}catch{}}
