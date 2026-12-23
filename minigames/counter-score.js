export const chainSeeds=[32,24,16,12,10,8,6,4,3,2];
export const chainMultipliers=[6,5,5,4,4,4,3,3,2,2];
export function compareRecords(a,b){
 const x=String(a.score),y=String(b.score);
 return y.length-x.length||(x===y?0:x<y?1:-1)||(b.bestChain||0)-(a.bestChain||0)||(b.bestCombo||0)-(a.bestCombo||0);
}
export function chainAward(count){return (1n<<BigInt(Math.max(0,count-1))).toString()}
const sourceOnly=source=>source;
const formatSource=(source,params)=>source.replace(/\{([a-zA-Z_][a-zA-Z_0-9]*)\}/g,(_,key)=>String(params[key]));
export function settleChain(g,winner,ui=sourceOnly,fmt=formatSource){
 const points=chainAward(g.chain);
 if(g.tossPair){
  const earned=g.chain?points:'0';
  g.score=(BigInt(g.score)+BigInt(earned)).toString();
  return fmt('협동 +{score}점',{score:earned})
 }
 g.board[winner]=(BigInt(g.board[winner])+BigInt(points)).toString();
 g.score=g.tossPair&&BigInt(g.board[1])>BigInt(g.board[0])?g.board[1]:g.board[0];
 return fmt('{player} +{score}점',{player:winner?(g.tossPair?'2P':ui(g.counterOpponent[1])):'1P',score:points});
}
export function counterHud(g,text,w,ui=sourceOnly,fmt=formatSource){
 if(g.chainGame){
  const score=g.tossPair?ui('2인 협동')+'  '+fmt('{score}점',{score:g.score}):'1P  '+g.board[0]+'  :  '+g.board[1]+'  '+(g.tossPair?'2P':ui(g.counterOpponent[1])+'  '+(g.endless?fmt('{round}전',{round:g.round}):g.round+' / 5'));
  text(score,w/2,32,Math.min(30,535/score.length),'#ffdf73');
  text(fmt('{chain}연쇄  /  최고 {best}회',{chain:g.chain,best:g.bestChain||0}),w/2,64,18,'#fffadb');
  if(g.tossPair)text(fmt('이번 공 {score}점',{score:g.chain?chainAward(g.chain):0}),85,68,16,'#83ffcf');else text(fmt(g.resolved?'득점 {score}점':'이번 공 {score}점',{score:chainAward(g.chain)}),w/2,90,20,'#83ffcf');
  text(ui('기력 MAX'),650,68,16,'#ffe069');
 }else{
  const count=g.counterSaves%3||(g.counterDefeat?3:0);
  text(ui(g.counterOpponent[1])+'  '+count+' / 3',w/2,59,18,'#fffadb');
  text(fmt('{combo}콤보  /  최대 {best}콤보',{combo:g.combo,best:g.bestCombo||0}),w/2,86,19,g.combo>=3?'#ffde53':'#90ffed');
 }
}
