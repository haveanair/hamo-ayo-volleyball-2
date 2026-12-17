export const chainSeeds=[32,24,16,12,10,8,6,4,3,2];
export const chainMultipliers=[6,5,5,4,4,4,3,3,2,2];
export function compareRecords(a,b){
 const x=String(a.score),y=String(b.score);
 return y.length-x.length||(x===y?0:x<y?1:-1)||(b.bestChain||0)-(a.bestChain||0)||(b.bestCombo||0)-(a.bestCombo||0);
}
export function chainAward(count){return (1n<<BigInt(Math.max(0,count-1))).toString()}
export function settleChain(g,winner){
 const points=chainAward(g.chain);
 if(g.tossPair){
  const earned=g.chain?points:'0';
  g.score=(BigInt(g.score)+BigInt(earned)).toString();
  return '협동 +'+earned+'점'
 }
 g.board[winner]=(BigInt(g.board[winner])+BigInt(points)).toString();
 g.score=g.tossPair&&BigInt(g.board[1])>BigInt(g.board[0])?g.board[1]:g.board[0];
 return (winner?(g.tossPair?'2P':g.counterOpponent[1]):'1P')+' +'+points+'점';
}
export function counterHud(g,text,w){
 if(g.chainGame){
  const score=g.tossPair?'2인 협동  '+g.score+'점':'1P  '+g.board[0]+'  :  '+g.board[1]+'  '+(g.tossPair?'2P':g.counterOpponent[1]+'  '+g.round+(g.endless?'전':' / 5'));
  text(score,w/2,32,Math.min(30,535/score.length),'#ffdf73');
  text(g.chain+'연쇄  /  최고 '+(g.bestChain||0)+'회',w/2,64,18,'#fffadb');
  if(g.tossPair)text('이번 공 '+(g.chain?chainAward(g.chain):0)+'점',85,68,16,'#83ffcf');else text((g.resolved?'득점 ':'이번 공 ')+chainAward(g.chain)+'점',w/2,90,20,'#83ffcf');
  text('기력 MAX',650,68,16,'#ffe069');
 }else{
  const count=g.counterSaves%3||(g.counterDefeat?3:0);
  text(g.counterOpponent[1]+'  '+count+' / 3',w/2,59,18,'#fffadb');
  text(g.combo+'콤보  /  최대 '+(g.bestCombo||0)+'콤보',w/2,86,19,g.combo>=3?'#ffde53':'#90ffed');
 }
}
