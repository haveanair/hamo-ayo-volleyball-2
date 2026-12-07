export const characters={
 hamo:{name:'하모',tag:'남강의 긍정 에너지',color:'#69aace',ink:'#285778',file:'hamo-atlas.png',base:1,skill:'남강 파도 스파이크'},
 ayo:{name:'아요',tag:'작지만 뜨거운 승부욕',color:'#f3aa4b',ink:'#a85420',file:'ayo-atlas.png',base:-1,skill:'불꽃 스파이크'},
 nongae:{name:'논개',tag:'남강을 닮은 단단한 마음',color:'#7195db',ink:'#385ea5',file:'nongae-atlas.png',fallback:'nongae_jade.webp',base:-1,skill:'옥빛 스파이크'},
 oso:{name:'오소',tag:'중앙시장의 반가운 친구',color:'#f2d641',ink:'#7c650d',file:'oso-atlas.png',fallback:'oso.webp',base:-1,skill:'어서오소 스파이크'},
 powerduk:{name:'파워덕질',tag:'승부는 아직 GAME OVER 아님!',color:'#d16aaa',ink:'#8c3470',file:'powerduk.png',static:true,base:-1,skill:'코인 러시'},
 kimsimin:{name:'김시민 장군',tag:'진주성의 든든한 마지막 수비',color:'#caa260',ink:'#785830',file:'kimsimin-atlas.png',base:-1,skill:'진주성 철벽 스파이크'}
};
export const stages=[
 {court:'진주성 공북문',opponent:'ayo',title:'공북문 앞, 첫 서브!',subtitle:'성문처럼 든든하게, 불꽃처럼 신나게',music:1},
 {court:'남강 하모 벚꽃',opponent:'nongae',title:'남강에 띄우는 응원',subtitle:'물빛은 잔잔하게, 승부는 씩씩하게',music:2},
 {court:'진주중앙시장',opponent:'oso',title:'어서오소, 승부도 반갑소!',subtitle:'장보기 전에, 배구 한 판',music:3},
 {court:'파워덕질 매장',opponent:'powerduk',title:'INSERT COIN? 오늘은 하모!',subtitle:'레트로 매장에서 만난 네 번째 도전자',music:4},
 {court:'진주성 미디어아트',opponent:'kimsimin',title:'빛나는 진주, 마지막 수비',subtitle:'오늘의 마지막 공도 끝까지',music:5}
];
// Fiction written for this game, inspired by Jinju places and history. These are not historical quotations.
export const encounters=[
 [
 ['ayo','하모! 공북문 앞에서 만났으니까… 오늘 첫 승부는 성문 열기 대결이야!','excited'],
 ['hamo','성문을 연다고? 배구공으로 문을 두드리면 안 되는데!','surprised'],
 ['ayo','진짜 문 말고! 네 철벽 수비를 열겠다는 뜻이지!','proud'],
 ['hamo','아하! 그럼 나는 진주성처럼 든든하게 받아낼게.','ready'],
 ['ayo','난 불꽃처럼 팡팡! 오늘은 내가 먼저 앞서간다!','ready'],
 ['hamo','하모~! 대신 진 사람도 다음 장소까지 같이 가기야.','happy'],
 ['ayo','좋아! 진주 한 바퀴, 배구 한 판씩! 출발 서브다!','excited']
 ],
 [
 ['nongae','어서 와요, 하모. 오늘 남강은 유난히 반짝이네요.','happy'],
 ['hamo','벚꽃도 반짝, 물빛도 반짝… 내 목걸이도 반짝!','proud'],
 ['nongae','후후. 제 옥가락지도 질 수 없겠는데요?','happy'],
 ['hamo','혹시 옥가락지로 공을 꼭 잡아 버리는 건 아니죠?','surprised'],
 ['nongae','그건 반칙이지요. 공 대신 마음을 단단히 잡을 거예요.','ready'],
 ['hamo','나도요! 남강처럼 오래오래 이어지는 랠리를 해 봐요.','ready'],
 ['nongae','좋아요. 물가 쪽으로 날아간 공은 둘이 함께 주워 오기로 해요.','happy'],
 ['hamo','하모~! 뛰어들지는 않고, 안전한 길로 돌아갈게요!','happy']
 ],
 [
 ['oso','어서오소~! 중앙시장에 온 걸 환영하소!','excited'],
 ['hamo','반가워! 그런데 네 가방… 벌써 장 본 거야?','surprised'],
 ['oso','맛있는 걸 보면 가방이 먼저 열리소. 배구는 손이 먼저 움직여야 하는데!','happy'],
 ['hamo','1884년부터 이어 온 시장이라며? 골목마다 이야기도 많겠다!','happy'],
 ['oso','하모! …앗, 네 이름을 부른 게 아니라, 맞다는 뜻이소!','excited'],
 ['hamo','하모가 하모라고 하니까 나도 하모~!','happy'],
 ['oso','웃느라 공 놓치면 안 되소. 승부 끝나면 맛있는 냄새 따라 한 바퀴 돌자소!','ready'],
 ['hamo','좋아! 공은 코트 안으로, 장바구니는 코트 밖으로!','ready']
 ],
 [
 ['powerduk','띠링! 새로운 도전자 하모 님이 입장했습니다!','excited'],
 ['hamo','우와, 매장에 게임이 가득해! …배구공 넣는 투입구는 어디야?','surprised'],
 ['powerduk','공을 동전 투입구에 넣으면 안 돼! 오늘은 코인 대신 실력으로 도전!','surprised'],
 ['hamo','그럼 준비됐어. 왼쪽, 오른쪽, 점프, 스파이크!','ready'],
 ['powerduk','좋아! 옛 게임도, 오늘 배구도 중요한 건 타이밍이지!','proud'],
 ['hamo','혹시 내가 지면 화면에 GAME OVER가 뜨는 거야?','surprised'],
 ['powerduk','아니! 여기선 TRY AGAIN. 한 판 더 할 용기만 있으면 돼!','happy'],
 ['hamo','하모~! 그럼 내 최고 기록, 지금부터 새로 쓴다!','excited']
 ],
 [
 ['hamo','진주성이 빛으로 반짝반짝… 마지막 상대는 장군님이네요!','surprised'],
 ['kimsimin','잘 왔네, 하모. 진주 한 바퀴를 돌며 좋은 친구들을 만났는가?','happy'],
 ['hamo','네! 아요의 불꽃도, 논개의 단단한 마음도, 시장의 웃음도 배웠어요.','happy'],
 ['kimsimin','나는 1592년 진주성을 지켰지. 함께 지키려는 마음은 작은 힘도 크게 만든다네.','ready'],
 ['hamo','그 마음으로 오늘은 코트를 지켜 볼게요. 공 한 개도 쉽게 포기하지 않고요!','ready'],
 ['kimsimin','좋은 자세로군. 하지만 혼자 다 받으려 애쓰지는 말게. 친구의 응원도 힘이 된다네.','happy'],
 ['hamo','하모~! 여기까지 함께 온 친구들 몫까지, 씩씩하게!','excited'],
 ['kimsimin','자, 마지막 승부일세. 승패보다 끝까지 즐기는 마음을 보여 주게!','ready'],
 ['hamo','진주 한 바퀴의 마지막 서브… 갑니다!','excited']
 ]
];
export const victories=[
 [['ayo','으으, 첫 판은 졌다! 그래도 다음 장소까지 같이 가기로 했지?'],['hamo','하모~! 남강 바람 쐬러 같이 가자!']],
 [['nongae','끝까지 놓지 않는 좋은 랠리였어요. 다음 길도 씩씩하게 가요.'],['hamo','고마워요! 이번에는 중앙시장 쪽에서 반가운 소리가 들려요.']],
 [['oso','멋진 승부였소! 배구도 장보기도 혼자보다 함께가 좋소!'],['hamo','하모~! 다음엔 가방 들 힘도 남겨 둘게!']],
 [['powerduk','NEW RECORD! 승리 기록 저장 완료! 다음 코트로 CONTINUE?'],['hamo','물론이지! 빛나는 진주성으로 한 번 더!']],
 [['kimsimin','훌륭했네. 오늘 지킨 건 점수만이 아니라, 친구들과 함께한 즐거움이로군.'],['hamo','진주에서 만나고, 웃고, 끝까지 이어 받은 공… 모두 고마워!']]
];
