/* Recorded from the playable Unlimited game=1 reference.
   Times start when an answer has been accepted; network latency is excluded.
   10/30/60/100-point journeys were observed. 85 was verified by the full replay; only the zero-score fallback is estimated. */
const Motion=Object.freeze({
 titlePeriod:5000,letterPeriod:3200,letterStagger:180,characterPeriod:2600,
 landmarkFade:600,sceneDim:900,vignetteFade:2000,hudEntrance:600,
 plan(points,reduced=false){
  if(reduced)return {hold:0,travel:0,resultAt:0,scoreAt:0,scoreMs:100,depthAt:0,depthMs:100,total:100,golden:false,curve:'cubic'};
  const golden=points===100,travel=golden?4600:points>=85?4300:points>=60?3400:points>=30?3000:points>0?3400:1200;
  const scoreAt=travel+(golden?1000:0),scoreMs=golden?1000:600,depthAt=golden?travel+1400:0,depthMs=golden?1000:travel;
  return {hold:0,travel,resultAt:travel,scoreAt,scoreMs,depthAt,depthMs,total:Math.max(scoreAt+scoreMs,depthAt+depthMs),golden,curve:points===10?'sine':'cubic'};
 },
 followChip(chip,origin,height,width,boxWidth,boxHeight,progress){
  const angle=chip.angle*Math.PI/180;
  const halfHeight=(Math.abs(Math.sin(angle))*boxWidth+Math.abs(Math.cos(angle))*boxHeight)/2;
  const halfWidth=(Math.abs(Math.cos(angle))*boxWidth+Math.abs(Math.sin(angle))*boxHeight)/2;
  const top=Math.min(112,height*.28)+12,bottom=height-24;
  const target=origin+boxHeight/2+(height*.46-origin-boxHeight/2)*this.out(Math.min(1,progress/.3));
  const y=Math.max(top+halfHeight,Math.min(bottom-halfHeight,target));
  const x=Math.max(16+halfWidth,Math.min(width-16-halfWidth,width/2+chip.x));
  return {x,y,cameraY:y-(origin+chip.y+boxHeight/2),offsetY:y-origin-boxHeight/2,offsetX:x-width/2};
 },
 chip(elapsed,plan,points,height){
  const p=this.progress(elapsed,plan), envelope=Math.sin(Math.PI*p);
  const amplitude=points===10?34:points===30?18:points===60?8:points===85?12:10;
  const x=amplitude*Math.sin(p*Math.PI*4)*Math.pow(Math.max(0,envelope),.7);
  // Mirror the observed falling tag into an upward flight. The camera catches
  // up near landing, so the tag's screen path crests before the reveal.
  const lift=points<=10?-20*p:height*((points/100)*.48*Math.pow(envelope,2)+.25*this.ease(p));
  return {x,y:-lift,angle:-x*(points===10?.55:points===60?.4:.5),visible:p<1};
 },
 progress(elapsed,plan){return plan.travel?Math.max(0,Math.min(1,elapsed/plan.travel)):1;},
 ease(t){t=Math.max(0,Math.min(1,t));return t<.5?4*t*t*t:1-(-2*t+2)**3/2;},
 out(t){t=Math.max(0,Math.min(1,t));return 1-(1-t)**3;},
 travelProgress(elapsed,p){const t=this.progress(elapsed,p);return p.curve==='sine'?(1-Math.cos(Math.PI*t))/2:this.ease(t);},
 scoreProgress(elapsed,p){return this.out((elapsed-p.scoreAt)/p.scoreMs);},
 depthProgress(elapsed,p){return p.golden?this.out((elapsed-p.depthAt)/p.depthMs):this.travelProgress(elapsed,p);}
});
