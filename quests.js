export const tracks=[
 ['진주 한 바퀴',['첫 코트에서 승리하기','서로 다른 코트 3곳 승리','다섯 코트에서 승리','난이도 4 이상으로 3승','난이도 5로 5승'],'남강의 별'],
 ['컴퓨터 대전',['첫 승리','서로 다른 코트 3곳 승리','초필살기를 쓰고 승리','난이도 4 이상으로 3승','난이도 5로 5승'],'코트의 지배자'],
 ['미니게임',['한 종목 클리어','세 종목 클리어','다섯 종목 클리어','어려움으로 3회 클리어','엔들리스 5단계 돌파'],'오락실의 전설'],
 ['데스매치',['첫 승리','서로 다른 코트 3곳 승리','진주 한 바퀴 순서대로 완주','난이도 4 이상으로 3승','난이도 5로 5승'],'진주성의 수호자']
];
export function loadQuests(raw,all=false){
 return {steps:tracks.map((_,i)=>all?{step:5,value:0,mask:0}:{step:0,value:0,mask:0,...raw?.steps?.[i]}),runs:raw?.runs||{},endings:all?['hamo','ayo','nongae','oso','powerduk','kimsimin']:raw?.endings||[]};
}
const target=(i,s)=>[1,3,i===0||i===2?5:1,3,i===2?1:5][s];
export function goalText(book,i){
 const q=book.steps[i];
 return q.step===5?'칭호 획득 · '+tracks[i][2]:tracks[i][1][q.step]+'   '+q.value+' / '+target(i,q.step);
}
export function progress(book,{track,stage,level,hero,superUsed,endless=false,clear=true}){
 const q=book.steps[track],s=q.step;
 let ending=false,notice='';
 if(track===3&&hero){
  if(stage===0||book.runs[hero]===stage)book.runs[hero]=stage+1;
  if(book.runs[hero]===5){book.runs[hero]=0;ending=true;if(!book.endings.includes(hero))book.endings.push(hero)}
 }
 if(s<5){
  const unique=s===1||s===2&&(track===0||track===2);
  const ok=clear&&(s===0||unique||s===2&&(track===1?superUsed:ending)||s===3&&level>=4)||s===4&&(track===2?endless:level===5);
  if(ok){
   if(unique){q.mask|=1<<stage;q.value=q.mask.toString(2).split('1').length-1}else q.value++;
   if(q.value>=target(track,s)){
    q.step++;q.mask=q.value=0;
    notice=tracks[track][0]+' '+q.step+'단계 달성 · '+(q.step===5?goalText(book,track):'다음 의뢰  '+goalText(book,track));
   }
  }
 }
 return {ending,notice};
}
export function webQuests(reset=false){
 let data;
 try{if(reset)localStorage.removeItem('hamo-ayo.quests');data=JSON.parse(localStorage.getItem('hamo-ayo.quests'))}catch{}
 return loadQuests(data,document.documentElement.hasAttribute('data-all-practice'));
}
export function webProgress(event){
 const book=webQuests(),result=progress(book,event);
 try{localStorage.setItem('hamo-ayo.quests',JSON.stringify(book))}catch{result.notice+=' 저장 실패'}
 return result
}
