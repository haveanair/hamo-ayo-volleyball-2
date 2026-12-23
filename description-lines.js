// Author one semantic unit per line on narrow portrait screens. Desktop keeps
// the same original inline copy. No clipping, ellipsis or mid-word breaks.
export const ADVENTURE_RULE_LINES=[
 '한 코트 3경기',
 '경기마다 득점 기회 5회',
 '난이도가 높을수록 목표 점수가 증가합니다.'
];
export function setDescriptionLines(node,lines,separator=' '){
 if(!node||!lines.length)return;
 const doc=node.ownerDocument;
 const nodes=[];
 lines.forEach((line,i)=>{
  if(i){const gap=doc.createElement('span');gap.className='description-separator';gap.textContent=separator;nodes.push(gap)}
  const unit=doc.createElement('span');unit.className='description-line';unit.textContent=line;nodes.push(unit)
 });
 node.replaceChildren(...nodes);node.classList.add('semantic-description')
}
export function sentenceLines(text){
 // Punctuation followed by whitespace ends a sentence. Decimal numbers,
 // rank labels, ellipses without a following space and inline markup stay intact.
 return String(text).trim().split(/(?<=[.!?])\s+|(?<=[。！？])\s*/u).filter(Boolean)
}
export function formatDescriptionParagraphs(root){
 if(!root)return;
 for(const node of root.querySelectorAll('p')){
  if(node.childElementCount||node.closest('.shopSpeech,.shopTicker,.ending-roll,.rollFinal'))continue;
  const lines=sentenceLines(node.textContent);
  if(lines.length>1)setDescriptionLines(node,lines)
 }
}
