import {jokboExample,jokboBenefit,JOKBO_TACTICS} from './jokbo-examples.js?v=r91';
import {scoreLabelCopy} from './score-copy.js';
import {abilityCopy} from './card-copy.js';
import {bindBookSwipe,clampBookPage,rightBoundTurnPlan} from './book-interactions.js?v=r84';
import {JOKBO_FORMS,JOKBO_CHAPTERS,deckShape} from './jokbo.js?v=r91';
import {JOKBO_CLASSIFICATION,JOKBO_RANKINGS} from './jokbo-classification.js?v=r91';
import {cards} from './abilities.js?v=20261223-r22';
import {t,message} from './i18n.js';
const PAGE_INK={rally:'M11 61 Q46 6 91 36 M11 61 Q52 62 97 18 M76 20l21 -2 -8 16',mono:'M13 26h14v34H13z M32 22h14v34H32z M51 18h14v34H51z M70 22h14v34H70z M89 26h14v34H89z',shape:'M15 48 Q53 5 93 48 Q55 83 15 48Z M56 17V72 M28 39l55 19 M28 59l55 -20',grade:'M52 7L65 32l29 4 -22 20 6 29 -26 -13 -26 13 6 -29 -22 -20 29 -4z',gradeMix:'M52 9l40 40 -40 40 -40 -40 40 -40Z M52 23l26 26 -26 26 -26 -26 26 -26Z',tech:'M16 70 Q53 8 91 70 M20 31 L83 31 M20 45 L83 45 M20 59 L83 59 M52 9V83',match:'M52 10L87 24v33L52 86 17 57V24z M35 48l12 13 24 -28'};
function node(doc,tag,cls,text){const el=doc.createElement(tag);if(cls)el.className=cls;if(text!=null)el.textContent=text;return el}
const RALLY_INK={
 'rally-point':'M32 65 Q72 12 126 62 Q152 93 176 69',
 'rally-ace':'M29 75 Q67 3 166 68 M149 65l17 3 -4 -15',
 'rally-power':'M28 46 Q69 20 103 38 L174 87 M163 69l11 18 -19 -2',
 'rally-toss':'M39 68 Q45 17 70 46 Q85 76 99 45 Q122 16 175 79',
 'rally-dive':'M17 87 Q46 51 81 83 M47 44 Q91 13 167 75',
 'rally-air':'M42 77 Q62 6 87 50 Q104 99 128 40 L175 75 M49 53V20 M117 62V20',
 'rally-wall':'M45 25l31 14v28L45 88 14 67V39z M105 22l28 21 -28 21 M105 48l28 21 -28 21',
 'rally-directions2':'M99 55 L35 18 M35 18l18 3 -5 12 M99 55l65 38 M164 93l-14 -4 4 -14',
 'rally-long':'M20 75Q50 8 100 72Q125 10 178 76 M178 76Q152 22 100 42Q64 98 20 33',
 'rally-super':'M31 63L79 20 94 48 121 14 112 53 177 84 M159 63l18 21 -27 -2',
 'rally-directions3':'M98 54L40 16 M98 54L169 26 M98 54L161 87',
 'rally-counter':'M15 36L97 66 66 16 M97 66L176 38 M160 35l16 3 -9 13',
 'rally-gold':'M98 18l10 23 26 4 -20 18 5 25 -21 -12 -22 12 5 -25 -20 -18 26 -4z M29 20l13 19 M157 18l-13 24',
 'rally-chain':'M18 23L72 54 32 87 M72 54L128 21 175 53 132 86 M128 21l-6 20 21 -5',
 'rally-perfect':'M98 54L35 13 M98 54L162 13 M98 54L35 95 M98 54L162 95 M98 28a26 26 0 1 0 .01 0',
 'tech-arrangement':'M16 30h25v45H16z M50 20h25v56H50z M84 12h25v64H84z M118 20h25v56h-25z M152 30h25v45h-25z M131 16Q163 2 163 25',
 'tech-copy':'M24 28h42v60H24z M84 13h42v60H84z M144 28h42v60h-42z M84 30Q58 3 42 22 M126 30Q153 3 168 22',
 'tech-coin':'M30 48a20 20 0 1 0 0 .01 M80 25a20 20 0 1 0 0 .01 M140 49a20 20 0 1 0 0 .01 M30 43v12 M80 20v12 M140 42v12',
 'tech-last':'M98 100Q38 65 62 35Q85 55 98 15Q132 49 139 64Q160 93 98 100 M98 87Q82 64 98 50Q117 73 98 87',
 'tech-life':'M98 83Q31 34 56 19Q80 5 98 34Q122 5 141 19Q166 34 98 83 M98 30v42 M79 51h38',
 'tech-small':'M30 32h35v56H30z M138 32h35v56h-35z M75 47h53v40H75z M83 56h37v23H83z M88 95h26',
 'tech-control':'M18 56l33 -23 33 23 -33 23z M117 23h19v21h23v20h-23v23h-19V64H95V44h22z',
};
function icon(doc,form){const svg=doc.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','jokboInk');const special=RALLY_INK[form.id];svg.setAttribute('viewBox',special?'0 0 196 104':'0 0 116 96');const path=doc.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',special||PAGE_INK[form.kind]||PAGE_INK.tech);svg.append(path);if(special){const floor=doc.createElementNS(svg.namespaceURI,'path');floor.setAttribute('class','jokboInkGround');floor.setAttribute('d','M5 101 Q98 94 191 101');svg.append(floor)}return svg}
export function jokboDetail(form,locale){return message(form.detail,{hero:form.names?t(form.names,locale,{strict:true}):'',shape:form.shape||'',grade:form.grade||''},locale,{strict:true})}
// Stitched ochre paper cover modeled after the traditional Korean seonjang.
export function jokboCover(doc,ui,back,action){
 const cover=node(doc,'button','jokboCover'+(back?' backCover':''));cover.type='button';cover.onclick=action;
 cover.setAttribute('aria-label',ui(back?'뒷표지 열기':'앞표지 열기'));
 const spine=node(doc,'div','jokboBinding');for(let i=0;i<5;i++)spine.append(node(doc,'i'));
 if(!back){const plate=node(doc,'div','jokboCoverPlate');plate.append(node(doc,'strong','',ui('족보보감')));cover.append(plate,node(doc,'small','jokboCoverSubtitle',ui('진주 배구 비급')),node(doc,'span','jokboCoverSeal','晉州'))}
 else cover.append(node(doc,'span','jokboBackSeal',ui('파워덕질')));
 cover.append(spine);return cover;
}
// Each chapter index is a real entry, followed by its forms exactly once.
// Original numeric form IDs and discovery keys never move.
export function jokboEntries(){return JOKBO_CHAPTERS.flatMap((_,chapter)=>[{kind:'chapter',chapter,key:'chapter-'+chapter},...JOKBO_FORMS.map((form,formIndex)=>({kind:'form',chapter:form.chapter,formIndex,key:String(formIndex)})).filter(e=>e.chapter===chapter)])}
export function openJokboBook({doc=document,locale='ko',book,deck=[],sound,onChange,onClose,fullscreen,renderCard,inspectCard,all=false}){
 const ui=s=>t(s,locale,{strict:true}),msg=(s,p)=>message(s,p,locale,{strict:true});
 if(doc.getElementById('jokbo-book')?.open)return null;
 const dialog=node(doc,'dialog','jokboBook');dialog.id='jokbo-book';dialog.setAttribute('aria-label',ui('족보보감'));doc.body.append(dialog);let index=-1;const entries=jokboEntries(),last=entries.length;
 const count=()=>Object.keys(book.records).length;const visibleCount=()=>all?JOKBO_FORMS.length:count();
 const button=(s,cls,action)=>{const b=node(doc,'button',cls,ui(s));b.type='button';b.onclick=action;return b};
 const header=node(doc,'header','jokboHeader');const close=button('닫기','close jokboClose',()=>dialog.close());const heading=node(doc,'h2','',ui('족보보감'));const progress=node(doc,'b','jokboProgress');header.append(close,heading,progress);if(fullscreen){const full=doc.getElementById('fullscreen')?.cloneNode(true);if(full){full.id='jokbo-full';full.classList.add('jokboFull');full.onclick=fullscreen;const sync=()=>{full.title=ui(doc.fullscreenElement?'전체 화면 해제':'전체 화면');full.setAttribute('aria-label',full.title);full.querySelector('path')?.setAttribute('d',doc.fullscreenElement?'M4 9H9V4 M15 4V9H20 M4 15H9V20 M15 20V15H20':'M9 4H4V9 M15 4H20V9 M4 15V20H9 M15 20H20V15')};sync();doc.addEventListener('fullscreenchange',sync);dialog.addEventListener('close',()=>doc.removeEventListener('fullscreenchange',sync),{once:true});dialog.append(full)}}
 const spread=node(doc,'main','jokboSpread'),footer=node(doc,'nav','jokboFooter');dialog.append(header,spread,footer);bindBookSwipe(spread,delta=>step(-delta));
 function step(delta){turn(index+delta)}
 function leaf(type,side){const l=node(doc,'section','jokboLeaf '+type);l.dataset.side=side;return l}
 // Fit typography and card photographs inside a physical two-page spread.
 // The content is never clipped, split into continuation pages, or scrolled.
 function fitLeaf(page){
  const content=page.firstElementChild;if(!content||page.classList.contains('jokboChapterTitle'))return;
  const width=page.clientWidth,height=page.clientHeight,style=getComputedStyle(page);
  const availableH=height-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
  const availableW=width-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  if(!availableH||!availableW)return;
  const isIndex=page.classList.contains('jokboIndex');
  const maxSize=Math.max(11,Math.min(26,Math.round(Math.min(availableW/(isIndex?8.2:12.5),availableH/(isIndex?11.5:17)))));
  let used=maxSize;
  for(;used>=8;used--){
   page.style.setProperty('--leaf-font',used+'px');
   page.style.setProperty('--leaf-art',Math.round(Math.min(availableH*(width<250?.15:.24),availableW/(width<250?3:5)*1.38,used*6.2))+'px');
   if(content.scrollHeight<=availableH+1&&content.scrollWidth<=availableW+1)break;
  }
  page.dataset.fit=String(content.scrollHeight<=availableH+1&&content.scrollWidth<=availableW+1);
  page.dataset.fontSize=String(Math.max(8,used));
 }
 function keyFor(i){return i<0?'-1':i===last?String(JOKBO_FORMS.length):entries[i].key}
 function goKey(key){if(key==='-1')turn(-1);else if(key===String(JOKBO_FORMS.length))turn(last);else{const i=entries.findIndex(x=>x.key===key);if(i>=0)turn(i)}}
 function cardBlocks(ids,label){
  if(!ids.length)return [];
  const group=node(doc,'div','jokboRecipe');group.append(node(doc,'b','jokboRecipeTitle',ui(label)));
  const row=node(doc,'div','jokboCards');row.dataset.count=String(ids.length);
  for(const id of ids){
   const c=cards[id],card=node(doc,'button','jokboCard');card.type='button';card.dataset.grade=c.grade;card.dataset.cardId=String(id);card.setAttribute('aria-label',ui(c.name));
   card.onclick=()=>inspectCard?.(id,card,ids,j=>row.querySelector('[data-card-id="'+j+'"]'));
   const canvas=node(doc,'canvas','jokboCardArt');canvas.width=150;canvas.height=216;canvas.setAttribute('aria-hidden','true');card.append(canvas);
   if(renderCard)Promise.resolve(renderCard(canvas,id)).then(()=>{if(canvas.isConnected)canvas.dataset.ready='true'}).catch(()=>{canvas.dataset.failed='true'});
   card.append(node(doc,'small','jokboCardNumber',c.grade+' · #'+id),node(doc,'span','jokboCardName',ui(c.name)));row.append(card);
  }
  group.append(row);return [group];
 }
 function recordedDeck(ids,label){
  const line=node(doc,'div','jokboRecordDeck');line.append(node(doc,'small','',ui(label)));
  const links=node(doc,'div','jokboRecordLinks');
  for(const id of ids){const b=node(doc,'button','jokboRecordCard','#'+id);b.type='button';b.dataset.cardId=String(id);b.setAttribute('aria-label',ui(cards[id].name));b.onclick=()=>inspectCard?.(id,b,ids,j=>links.querySelector('[data-card-id="'+j+'"]'));links.append(b)}
  line.append(links);return line;
 }
 function chapterSheets(chapter){
  const category=JOKBO_CLASSIFICATION[chapter],forms=JOKBO_FORMS.map((form,i)=>({form,i})).filter(x=>x.form.chapter===chapter);
  const rows=forms.map(({form,i})=>{const r=all||book.records[form.id],b=button(r?form.title:'미발견','jokboEntry',()=>goKey(String(i)));
   b.replaceChildren(node(doc,'span','jokboIndexTitle',String(i+1).padStart(2,'0')+' · '+ui(r?form.title:'미발견')),node(doc,'i','jokboTinySeal',r?'✓':''));b.dataset.known=String(!!r);return b});
  const status=node(doc,'small','jokboChapterProgress',msg(all?'해금 {count} / {total}':'습득 {count} / {total}',{count:forms.filter(x=>all||book.records[x.form.id]).length,total:forms.length}));
  const list=node(doc,'div','jokboIndexList');list.append(...rows);
  const indexRules={base:'기본 점수 순',mean:'평균 배율 순',peak:'검증 최고점 순',secret:'검증 최고점 순',utility:'경제 · 조작 · 생존'};
  const index=[status,node(doc,'p','jokboChapterRule',ui(indexRules[category.kind])),list];
  if(chapter===0){const note=node(doc,'aside','jokboReadingNote');note.append(node(doc,'p','jokboSynergyNote',ui('강화·축복·보스 보정 없이 같은 랠리를 비교한 예시니라.')));index.push(note)}
  if(chapter===1){const note=node(doc,'aside','jokboReadingNote');note.append(node(doc,'p','jokboSynergyNote',ui('족보 자체의 별도 배율은 없고, 카드의 효과가 서로 맞물리느니라.')),node(doc,'p','jokboSynergyNote',ui('22가지 랠리는 같은 조건의 비교 예시이며, 모든 조합의 최강이나 실제 승률을 뜻하지 않느니라.')));index.push(note)}
  if(category.kind==='utility'){const note=node(doc,'aside','jokboReadingNote');note.append(node(doc,'p','jokboSynergyNote',ui('카드 코인 보상은 경기당 난이도 1~5에서 2·3·5·7·9개가 상한이며, 승리 보상은 별도니라.')));index.push(note)}
  return [[node(doc,'h3','jokboChapterHeading',ui(JOKBO_CHAPTERS[chapter]))],index];
 }
 function formSheets(form,i){
  const record=book.records[form.id],known=all||!!record;
  const stamp=node(doc,'div','jokboPageTop');stamp.append(node(doc,'span','',msg('제 {number}초식',{number:i+1})),node(doc,'b','jokboStamp',ui(record?'습득':all?'해금':'미발견')));
  const textBlocks=[stamp,node(doc,'h3','jokboFormName',known?ui(form.title):'？ ？ ？'),icon(doc,form)];let recipe=[];
  if(!known){const illustration=textBlocks.splice(2,1)[0];textBlocks.push(node(doc,'p','jokboHint',ui(form.hint)));return [textBlocks,[illustration,node(doc,'p','jokboLockedText',ui('실전에서 초식을 완성하면 상세 비법이 드러납니다.'))]]}
  textBlocks.push(node(doc,'p','jokboDetail',jokboDetail(form,locale)));
  const sample=jokboExample(form),benefit=jokboBenefit(form,sample),num=n=>Number(n).toLocaleString(locale,{maximumFractionDigits:2});
  const summary=node(doc,'div','jokboSynergySummary');summary.append(node(doc,'p','jokboSynergyTotal',msg('카드 없이 {base}점 → 장착 후 {score}점',{base:num(sample.baseline),score:num(sample.score)})));
  if(sample.ratio>1)summary.append(node(doc,'p','jokboSynergyRatio',msg('점수가 약 {ratio}배가 되느니라.',{ratio:num(sample.ratio)})));
  else if(!benefit)summary.append(node(doc,'p','jokboSynergyRatio',ui('점수보다 조작과 생존에 도움이 되는 비법이니라.')));
  textBlocks.splice(2,0,summary);
  if(benefit){
   const block=node(doc,'div','jokboBenefit');
   block.append(node(doc,'b','jokboBenefitTitle',msg('주요 이득 · {type}',{type:ui(benefit.title)})),node(doc,'p','jokboBenefitWhy',ui(benefit.text)));
   if(benefit.raw){
    block.append(node(doc,'p','jokboBenefitActual',msg('예시 코인 +{coins}개 (상한 적용 전)',{coins:benefit.raw})));
    if(benefit.coinCaps.some(n=>n!==benefit.raw))block.append(node(doc,'p','jokboBenefitActual',msg('난이도 1~5 (이전 획득 0): {coins}코인',{coins:benefit.coinCaps.join(' / ')})));
   }
   if(form.id==='tech-life')block.append(node(doc,'p','jokboBenefitActual',ui('부활은 부활 카드 한 장을 희생해 대모험 전체에서 1회만 가능하니라.')));
   if(benefit.heals||benefit.extra)block.append(node(doc,'p','jokboBenefitActual',msg('예시 하트 +{heals}개 · 득점 기회 +{extra}회',{heals:benefit.heals,extra:benefit.extra})));
   textBlocks.push(block);
  }else if(JOKBO_TACTICS[form.id]){
   const tactic=node(doc,'div','jokboBenefit');tactic.append(node(doc,'b','jokboBenefitTitle',ui('운용 핵심')),node(doc,'p','jokboBenefitWhy',ui(JOKBO_TACTICS[form.id])));textBlocks.push(tactic);
  }
  textBlocks.push(node(doc,'p','jokboSynergyScene',msg('예시 상황 · {scene}',{scene:ui(sample.sceneText)})));
  if(!benefit&&(sample.coins||sample.heals||sample.extra))textBlocks.push(node(doc,'p','jokboSynergyResource',msg('코인 {coins}개 · 하트 회복 {heals}개 · 추가 기회 {extra}회',{coins:sample.coins,heals:sample.heals,extra:sample.extra})));

  if(record){
   const stats=node(doc,'div','jokboStats');stats.append(node(doc,'span','',ui(record.bestLevel===5?'금장':record.bestLevel>=3?'은장':'동장')),node(doc,'span','',msg('최고 {score}점',{score:num(record.bestScore)})),node(doc,'span','',msg('최고 난이도 {level}',{level:record.bestLevel})),node(doc,'span','',msg('달성 {times}회',{times:record.count})));
   textBlocks.push(stats,node(doc,'small','jokboDate',msg('최초 습득 {date}',{date:new Date(record.firstAt).toLocaleDateString(locale)})));
   if(record.firstDeck.join(',')!==record.bestDeck.join(','))textBlocks.push(node(doc,'p','jokboFirstDeck',msg('최초 달성 조합 {deck}',{deck:record.firstDeck.map(id=>'#'+id).join(' → ')})));
  }
  recipe=cardBlocks(sample.deck,'예시 조합 · 왼쪽부터');
  // Keep exact triggered effects directly under the aligned card photographs.
  const effects=sample.steps.filter(x=>x.id),effectLines=[];
  for(const id of sample.deck){
   const labels=effects.filter(x=>x.id===id).map(x=>scoreLabelCopy(x.label,locale));
   if(labels.length)effectLines.push(node(doc,'p','jokboEffectLine','#'+id+' · '+labels.join(' · ')));
   else if(form.id==='tech-control')effectLines.push(node(doc,'p','jokboEffectLine','#'+id+' · '+abilityCopy(cards[id],locale).effect));
  }
  if(effectLines.length){const first=node(doc,'div','jokboEffectsStart');first.append(node(doc,'b','jokboEffectHeading',ui('예시에서 발동한 효과')),effectLines.shift());recipe.push(first,...effectLines)}
  const rank=JOKBO_RANKINGS[form.id],category=JOKBO_CLASSIFICATION[form.chapter];
  if(['mean','peak','secret'].includes(category.kind))recipe.push(node(doc,'p','jokboBenchmark',msg('22가지 랠리 · 평균 ×{average} · 최고 {peak}점',{average:num(rank.average),peak:num(rank.peak)})));
  if(category.kind==='secret'){
   const evidence=rank.peak>=90000?msg('비전 근거 · 검증 최고 {peak}점',{peak:num(rank.peak)}):rank.ratio>=100?msg('비전 근거 · 발동 예시 ×{ratio}',{ratio:num(rank.ratio)}):msg('비전 근거 · 평균 ×{average}',{average:num(rank.average)});
   recipe.push(node(doc,'p','jokboBenchmarkSecret',evidence));
  }
  if(record?.bestDeck?.length&&record.bestDeck.join(',')!==sample.deck.join(','))recipe.push(recordedDeck(record.bestDeck,'최고 기록의 실제 조합'));
  if(deck.length&&form.needed?.length){const have=form.needed.filter(id=>deck.includes(id)).length;textBlocks.push(node(doc,'small','jokboCompare',msg('현재 장착 핵심 카드 {have} / {total}',{have,total:form.needed.length})))}
  return [textBlocks,recipe];
 }
 function drawPage(){
  progress.textContent=msg(all?'해금 {count} / {total}':'습득 {count} / {total}',{count:visibleCount(),total:JOKBO_FORMS.length});spread.replaceChildren();footer.replaceChildren();
  const closed=index<0||index===last;
  dialog.dataset.cover=String(closed);dialog.dataset.page=keyFor(index);dialog.dataset.entry=String(index);dialog.dataset.complete=String(count()===JOKBO_FORMS.length);dialog.dataset.mastery=String(Math.floor(count()/10));
  const prev=button('이전','',()=>step(-1)),next=button('다음','',()=>step(1));prev.disabled=index===-1;next.disabled=index===last;
  const select=node(doc,'select','jokboPageSelect');select.setAttribute('aria-label',ui('쪽 선택'));
  const option=(key,label)=>{const opt=node(doc,'option','',label);opt.value=key;select.append(opt)};
  option('-1',ui('앞표지'));for(const entry of entries)option(entry.key,entry.kind==='chapter'?ui(JOKBO_CHAPTERS[entry.chapter]):msg('제 {number}초식',{number:entry.formIndex+1}));option(String(JOKBO_FORMS.length),ui('뒷표지'));select.value=keyFor(index);select.onchange=()=>goKey(select.value);footer.append(next,select,prev);
  if(closed){dialog.dataset.part='0';dialog.dataset.parts='1';spread.append(jokboCover(doc,ui,index>=0,()=>step(index<0?1:-1)));return;}
  const entry=entries[index],sheets=entry.kind==='chapter'?chapterSheets(entry.chapter):formSheets(JOKBO_FORMS[entry.formIndex],entry.formIndex);
  dialog.dataset.part='0';dialog.dataset.parts='1';dialog.dataset.chapter=String(entry.chapter);
  const types=entry.kind==='chapter'?['jokboChapterTitle','jokboIndex']:['jokboTechnique','jokboRecipeLeaf'];
  for(const [offset,side] of [[0,'right'],[1,'left']]){
   const page=leaf(types[offset],side),content=node(doc,'div','jokboLeafContent');
   if(entry.kind==='form')page.dataset.known=String(all||!!book.records[JOKBO_FORMS[entry.formIndex].id]);
   content.append(...sheets[offset]);page.append(content);spread.append(page);fitLeaf(page)
  }
 }
 function turn(i){
  const to=clampBookPage(i,last);if(to===index||spread.inert)return;
  const plan=rightBoundTurnPlan(index,to,last),old=Array.from(spread.children);index=to;sound?.cardPaper?.('page');drawPage();
  if(!old.length||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const {next,oldClosed,newClosed,oldSide,newSide,oldHinge,newHinge,oldAngle,newAngle,oldShift,newShift}=plan;
  const findSide=(root,side)=>root.querySelector('[data-side="'+side+'"]');
  const leaf=newClosed?spread.querySelector('.jokboCover'):findSide(spread,newSide);
  const ghost=node(doc,'div','jokboTurnGhost');for(const child of old)ghost.append(child);spread.append(ghost);
  const oldLeaf=oldClosed?ghost.querySelector('.jokboCover'):findSide(ghost,oldSide);
  if(!leaf||!oldLeaf){ghost.remove();return}
  spread.inert=footer.inert=true;spread.dataset.turnDirection=next?'left-to-right':'right-to-left';
  oldLeaf.style.transformOrigin=oldHinge;oldLeaf.style.zIndex='8';leaf.style.transformOrigin=newHinge;leaf.style.zIndex='9';
  const transform=(shift,angle)=>'translateX('+shift+'%) perspective(1500px) rotateY('+angle+'deg)';
  const oldFrames=oldClosed?[
   {transform:transform(0,0)},{transform:transform(oldShift,0),offset:.30},{transform:transform(oldShift,oldAngle),filter:'brightness(.72)'}
  ]:[{transform:transform(0,0)},{transform:transform(0,oldAngle),filter:'brightness(.72)'}];
  const newFrames=newClosed?[
   {transform:transform(newShift,newAngle),filter:'brightness(.72)'},{transform:transform(newShift,0),filter:'none',offset:.70},{transform:transform(0,0)}
  ]:[{transform:transform(0,newAngle),filter:'brightness(.72)'},{transform:transform(0,0),filter:'none'}];
  const duration=oldClosed||newClosed?960:840,half=duration/2;
  oldLeaf.animate(oldFrames,{duration:half,fill:'forwards',easing:'ease-in'});
  if(newClosed)ghost.animate([{opacity:1},{opacity:1,offset:.76},{opacity:0,offset:.9},{opacity:0}],{duration,fill:'forwards'});
  const animation=leaf.animate(newFrames,{delay:half,duration:half,fill:'backwards',easing:'ease-out'});
  const cleanup=()=>{ghost.remove();spread.inert=footer.inert=false;delete spread.dataset.turnDirection;leaf.style.transformOrigin='';leaf.style.zIndex=''};
  animation.onfinish=cleanup;animation.oncancel=cleanup;
 }
 dialog.onkeydown=e=>{if(e.target.tagName==='SELECT')return;if(e.key==='ArrowLeft'){e.preventDefault();step(1)}else if(e.key==='ArrowRight'){e.preventDefault();step(-1)}};
 let resizeTimer;function reflow(){clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(!dialog.open||index<0||index===last)return;if(spread.inert||doc.querySelector('dialog.card-popup.view[open]')){reflow();return}drawPage()},150)}
 window.addEventListener('resize',reflow);doc.addEventListener('fullscreenchange',reflow);doc.fonts?.ready.then(()=>{if(dialog.open)reflow()});
 dialog.addEventListener('close',()=>{clearTimeout(resizeTimer);window.removeEventListener('resize',reflow);doc.removeEventListener('fullscreenchange',reflow);dialog.remove();onClose?.()},{once:true});drawPage();dialog.showModal();close.focus({preventScroll:true});return dialog;
}
let sealTimer;
export function showJokboAcquisition({doc=document,locale='ko',found,host=doc.body,sound}){
 if(!found?.fresh?.length)return;const ui=s=>t(s,locale,{strict:true}),msg=(s,p)=>message(s,p,locale,{strict:true});doc.getElementById('jokbo-acquisition')?.remove();clearTimeout(sealTimer);
 const toast=node(doc,'aside','jokboAcquisition');toast.id='jokbo-acquisition';toast.setAttribute('role','status');toast.classList.toggle('grand',found.unlocked||found.completed);const seal=node(doc,'div','jokboAcqSeal',ui('습득'));const inner=node(doc,'div','jokboAcqCopy');inner.append(node(doc,'small','',ui(found.completed?'완성 · 무공대성':found.unlocked?'족보보감 해금':'새 초식 습득')),node(doc,'strong','',ui(found.fresh[0].title)));if(found.fresh.length>1)inner.append(node(doc,'span','',msg('그 외 {count}초식',{count:found.fresh.length-1})));toast.append(seal,inner);host.append(toast);sound?.jokboLearn?.(found.unlocked||found.completed);sealTimer=setTimeout(()=>toast.remove(),2350);
}
