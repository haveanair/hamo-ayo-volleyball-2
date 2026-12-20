const bytes=fetch(new URL('./assets/audio/reward-reveal.wav',import.meta.url)).then(r=>r.arrayBuffer()).catch(()=>null);
let decoded,playing,serial=0;
export async function rewardChime(ctx,volume){
 const request=++serial;
 if(!ctx||!volume)return;
 try{
  const data=await bytes;if(!data)return;
  decoded??=ctx.decodeAudioData(data.slice(0));const buffer=await decoded;
  if(request!==serial||!document.querySelector('#prize-show[open]')||document.hidden)return;
  playing?.stop();const source=ctx.createBufferSource(),gain=ctx.createGain();
  source.buffer=buffer;gain.gain.value=.78*volume;source.connect(gain);gain.connect(ctx.destination);
  source.onended=()=>{gain.disconnect();source.disconnect();if(playing===source)playing=null};
  playing=source;source.start()
 }catch{decoded=null}
}
