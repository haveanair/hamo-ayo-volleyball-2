// The actual card artwork is left untouched. Only the existing caption bands
// are rendered afresh for non-Korean locales, so every edition keeps its art,
// foil, card ID, grade and portrait. Korean draws the original bitmap exactly.
import {localeFont,t} from './i18n.js';
const courtNames=['공북문','남강','진주중앙시장','파워덕질','진주성'];
function gradient(c,a,b,x,y,X,Y){
 const g=c.createLinearGradient(x,y,X,Y);g.addColorStop(0,a);g.addColorStop(1,b);return g;
}
export function fittedCardText(c,text,x,y,size,width,color,locale,align='center',outline){
 c.save();c.textAlign=align;c.textBaseline='middle';c.lineJoin='round';
 const family=localeFont(locale);
 c.font=size+'px '+family;
 const measured=c.measureText(text).width;
 const safe=Math.min(size,size*width/Math.max(1,measured));
 c.font=safe+'px '+family;
 if(outline){c.lineWidth=Math.max(1,safe*.11);c.strokeStyle=outline;c.strokeText(text,x,y)}
 c.fillStyle=color;c.fillText(text,x,y);c.restore();return safe;
}
export function wrapCardText(c,text,maxWidth,size,locale,maxLines=2){
 c.save();c.font=size+'px '+localeFont(locale);
 const spaced=text.includes(' '),tokens=spaced?text.split(/\s+/u):Array.from(text),join=spaced?' ':'';
 const lines=[];let line='';
 for(const word of tokens){
  const next=line?line+join+word:word;
  if(line&&c.measureText(next).width>maxWidth&&lines.length<maxLines-1){lines.push(line);line=word}
  else line=next;
 }
 if(line)lines.push(line);c.restore();return lines;
}
function rect(c,x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function line(c,x,y,w,color){rect(c,x,y,w,1,color)}
export function paintLocalizedSampleCaptions(c,d,hero,title,locale,source){
 if(locale==='ko')return;
 const {tier,stage,num,line:quote}=d,rare=tier===1,superRare=tier===2;
 const ink=superRare?'#fff8ee':rare?'#74301c':'#14496a';
 c.save();
 if(superRare){
  // Cover the original name and footer lettering, not the illustration.
  rect(c,16,15,138,33,gradient(c,'#632f69','#502352',15,15,154,48));
  fittedCardText(c,hero.name,20,32,26,130,ink,locale,'left','#3b173f');
  // Match the SR dark enamel caption area, preserving the surrounding border.
  rect(c,16,315,268,103,gradient(c,'#653365','#3e1648',16,315,16,418));
  fittedCardText(c,title,150,332,28,252,'#ffe4a1',locale,'center','#492048');
  line(c,29,355,242,'#a588d2');
  const rows=wrapCardText(c,quote,246,15,locale);
  rows.forEach((row,i)=>fittedCardText(c,row,150,373+(i-(rows.length-1)/2)*16,15,248,ink,locale));
  line(c,22,391,256,'#cfb8d9');
  fittedCardText(c,'JINJU   /   VOLLEY  02',22,406,11,126,ink,locale,'left');
  fittedCardText(c,num,278,406,12,130,ink,locale,'right');
 }else{
  const pale=rare?'#fff3c2':'#f5f9df',deep=rare?'#ffaf61':'#b2e4e8';
  if(source&&typeof c.drawImage==='function'){const sx=source.width/300,sy=source.height/432; c.drawImage(source,16*sx,10*sy,143*sx,3*sy,16,15,143,36)}else rect(c,16,15,143,36,gradient(c,pale,deep,16,15,159,51));
  fittedCardText(c,hero.name,20,32,26,134,ink,locale,'left','#fff8da');
  rect(c,16,258,268,22,ink);
  fittedCardText(c,t(courtNames[stage],locale,{strict:true}),150,269,13,250,'#fff8ec',locale);
  rect(c,12,281,276,140,gradient(c,pale,deep,12,281,288,421));
  fittedCardText(c,title,150,307,25,260,ink,locale,'center','#fffbe4');
  line(c,29,326,242,rare?'#903d20':'#c58c3f');
  const rows=wrapCardText(c,quote,250,15,locale);
  rows.forEach((row,i)=>fittedCardText(c,row,150,347+(i-(rows.length-1)/2)*15,15,250,ink,locale));
  fittedCardText(c,hero.skill,150,374,15,253,ink,locale);
  line(c,22,391,256,ink);
  fittedCardText(c,'JINJU   /   VOLLEY  02',22,406,11,126,ink,locale,'left');
  fittedCardText(c,num,278,406,12,130,ink,locale,'right');
 }
 c.restore();
}
