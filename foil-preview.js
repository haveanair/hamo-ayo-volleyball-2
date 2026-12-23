import {localeFont,t as localize} from './i18n.js';
export function face(c,art,d,hero,title,t,prism,locale='ko'){
const {tier:k,id,pose,stage,num}=d,F=k>=2,U=k===3,ink=['#14496a','#74301c','#471549','#191844'][k],gold=['#a25a22','#fff4a1','#f3ab45','#fff9d4','#ae5c18'],silver=['#23528a','#faffff','#7cbaff','#ffefff','#335997']
const grad=(a,x=0,y=0,X=300,Y=432)=>{let g=c.createLinearGradient(x,y,X,Y);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
const box=(x,y,w,h,f,r=0,b,l=1)=>{c.beginPath();c.roundRect(x,y,w,h,r);if(f){c.fillStyle=f;c.fill()}if(b){c.strokeStyle=b;c.lineWidth=l;c.stroke()}}
const txt=(s,x,y,z,f,a='left',b,l=3)=>{c.font=z+'px '+(locale==='ko'?'Jua':localeFont(locale));if(locale!=='ko'){const width=a==='left'&&y===34?134:a==='right'&&y===406?130:264;z*=Math.min(1,width/Math.max(1,c.measureText(s).width));c.font=z+'px '+localeFont(locale)}c.textBaseline='middle';c.textAlign=a;c.lineJoin='round';if(b){c.strokeStyle=b;c.lineWidth=l;c.strokeText(s,x,y)}c.fillStyle=f;c.fillText(s,x,y)}
function star(x,y,r,f,m=4){c.beginPath();for(let i=0;i<2*m;i++){let a=i*Math.PI/m-1.57,v=i%2?r*(m===4?.19:.5):r;c.lineTo(x+v*Math.cos(a),y+v*Math.sin(a))}c.fillStyle=f;c.fill()}
let rim=grad(U?gold:k?silver:['#ffc450','#ffe9a0','#dc8925'],0,0,100,230)
box(0,0,300,432,rim,16);box(6,6,288,420,grad(k?['#fff4b3','#ff8b38','#fffad6','#ffbf61']:['#a1e4fa','#fffce6','#a7dfea']),11,ink,1.5)
c.save()
if(F)box(6,6,288,420,null,11);else box(15,58,270,202,null,5,ink,5)
c.clip()
const pic=art.images.get('cards/court-'+(stage+1)+'.webp'),h=F?420:202,w=pic.width*h/pic.height
c.drawImage(pic,150-w*(.5+(pose%4-1.5)*.036),F?6:58,w,h)
if(F)box(0,0,300,432,grad([ink+'eb','#ffd0ee11','#ffa4e633',ink+'fa'],0,0,0,406))
if(U)prism(c,t);if(k)for(let i=0;i<28;i++){c.beginPath();c.ellipse(150,206,184+i*2,76+i*1.6,-.62,0,6.29);c.strokeStyle=i%7?'#fff9bf44':'#fff9c9ba';c.lineWidth=i%7?.7:2;c.stroke()}
c.save();c.shadowColor=F?'#fffde5':'#35153266';c.shadowBlur=F?16:5
art.actor(c,id,150,F?337:254,(id==='nongae'&&pose%6===3?.9:1)*Math.min((F?261:178)/art.actorScale(id),(F?255:240)/art.actorAspect(id)),pose%6,{facing:pose>=6?-1:1,tilt:id==="powerduk"?(pose%4-1.5)*.075:0,statue:false});c.restore()
if(k===2)for(let i=0;i<39;i++){let x=i*77%300,y=i*173%430;if(x>72&&x<228&&y<270)continue;c.save();c.translate(x,y);c.rotate(i);c.beginPath();c.ellipse(0,0,3+i%4,8+i%5,0,0,6.29);c.fillStyle=i%2?'#ffb1d9':'#fff1f9';c.fill();c.restore()}
if(F){box(0,280,300,160,grad(['#17052d00',ink+'dc',ink],0,285,0,435))
if(!art.noMark)for(let i=0;i<65;i++){let x=(i*127)%300,y=(i*71+45)%420;if(x>68&&x<232&&y>64&&y<302)continue;star(x,y,2+11*Math.pow(.5+.5*Math.sin(t*3+i),4),i%3?'#fff':'#ffdb69')}}
c.restore()
if(!F){box(15,58,270,202,null,5,rim,2);for(let i=0;i<1300;i++)box(9+i*179%282,263+i*i*19%154,.9,.9,'#241b1220')}

let fg=F?'#fff':ink
txt(hero.name,20,34,29,fg,'left',F?ink:'#fff9dd',4)
if(!k)box(232,18,49,29,ink,14,rim,2);if(!k)txt(['N','R','SR','UR'][k],256,33,19,'#fff5b1','center')
for(let i=0;i<=k;i++)star(195-i*15,33,7,F?'#ffdf77':ink,5)
if(F){box(11,11,278,410,null,8,rim,1.1);for(let x of [14,286])for(let y of [16,416])star(x,y,10,'#ffe9a4')}
else{box(15,258,270,22,ink,4);txt(localize(['공북문','남강','진주중앙시장','파워덕질','진주성'][stage],locale,{strict:true}),150,269,13,'white','center')}
txt(title,150,F?332:307,F?32:24,F?grad(gold,0,315,0,355):ink,'center',F?ink:'#fff9dc',4)
box(29,F?354:326,242,1.5,rim)
c.font='16px '+(locale==='ko'?'Jua':localeFont(locale))
txt(d.line,150,F?373:349,Math.min(16,16*264/c.measureText(d.line).width),fg,'center')
if(!F)txt(hero.skill,150,374,15,ink,'center')
box(22,391,256,1,fg);txt('JINJU   /   VOLLEY  02',22,406,11,fg);txt(num,278,406,12,fg,'right')
}


