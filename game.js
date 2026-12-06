'use strict';
const $=id=>document.getElementById(id);
const memory={};
const Storage={get(k,fallback=null){try{const v=localStorage.getItem(k);return v===null?fallback:JSON.parse(v);}catch{return memory[k]??fallback;}},set(k,v){memory[k]=v;try{localStorage.setItem(k,JSON.stringify(v));}catch{}}};
const options=Object.assign({sound:false,motion:true,lowPower:false,colorblind:false,corrections:true,clearRejected:false,shareLink:false,skin:'gold',practiceSeason:'auto',sceneryRegion:'auto'},Storage.get('noillirk-settings',{}));
const dateKey=()=>new Date().toISOString().slice(0,10);
const dayNum=d=>Math.floor(Date.parse(d+'T00:00:00Z')/86400000);
const firstFlightDay = dayNum('2026-11-20');
const dateFromDay = number => new Date(number * 86400000).toISOString().slice(0,10);
const flightNumber = date => dayNum(date) - firstFlightDay + 1;
let day=dateKey(),session=null,tickHandle=null,lastSecond=-1,audio=null,countFinish=null,toastHandle=null,exitHandle=null;
function reducedMotion(){return !options.motion||matchMedia('(prefers-reduced-motion: reduce)').matches;}
function revealPlan(){return session.revealPlan?.resultAt!==undefined?session.revealPlan:Motion.plan(session.results.at(-1).points,reducedMotion());}
function normalize(value){let n=value.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 &]/g,'').trim().replace(/\s+/g,' ').replace(/^(a|an|the) /,'');return (aliases[n]||n).replace(/^(a|an|the) /,'');}
function rank(p,value){const raw=normalize(value),n=christmasPrompts.some(index=>bank[index]===p) ? (christmasAliases[raw]||raw) : raw,answers=p.a.map(normalize);let i=answers.indexOf(n);if(i<0&&n.endsWith('s'))i=answers.indexOf(n.slice(0,-1));if(i<0)i=answers.indexOf(n+'s');return i;}
function points(index){return index<0?0:index===0?100:index<=2?85:index<=5?60:index<=9?30:10;}
function tier(pts){return pts===100?{name:'ONE IN A FLOCK',note:'The answer everyone was thinking. Perfect.',color:'#ffd166'}:pts>=85?{name:'FLOCK FAVOURITE',note:'Great minds think alike. You belong up here.',color:'#9d7bff'}:pts>=60?{name:'HIGH FLYER',note:'A familiar favourite. A very good climb.',color:'#ff5252'}:pts>=30?{name:'ON THE WING',note:'A little less obvious. Still some lift.',color:'#4de3ff'}:pts>0?{name:'RARE BIRD',note:'Too original for this flock. Think more obvious.',color:'#8fa3c4'}:{name:'GROUNDED',note:'No answer this time. The next wind is yours.',color:'#93a3b9'};}
function pickPrompts(seed,pool=everydayPrompts){let a=[...pool],n=seed>>>0;for(let i=a.length-1;i>0;i--){n=(Math.imul(n,1664525)+1013904223)>>>0;let j=n%(i+1);[a[i],a[j]]=[a[j],a[i]];}return a.slice(0,7);}
function score(){return session?.results.reduce((sum,r)=>sum+r.points,0)||0;}
function save(){if(session?.mode==='daily')Storage.set('noillirk-v2-'+session.date,session);}
function validSaved(s){return s&&s.version===2&&Array.isArray(s.indices)&&s.indices.length===7&&s.indices.every(i=>Number.isInteger(i)&&i>=0&&i<bank.length)&&Array.isArray(s.results)&&s.results.length<=7;}
function setState(state){const leaving=$('game').dataset.state==='result'&&state==='play';clearTimeout(exitHandle);$('result').classList.remove('exiting');$('result').inert=false;$('game').dataset.state=state;if(state!=='result')$('game').classList.remove('gilding');['home','play','result','finish'].forEach(id=>$(id).hidden=id!==state);if(leaving&&!reducedMotion()){$('result').hidden=false;$('result').classList.add('exiting');$('result').inert=true;exitHandle=setTimeout(()=>{if($('game').dataset.state==='play'){$('result').hidden=true;$('result').classList.remove('exiting');$('result').inert=false;}},600);}$('hud').hidden=state==='home'||state==='finish';document.querySelectorAll('.home-tool').forEach(el=>el.hidden=state!=='home'&&state!=='finish');World.setMode(state);}
function paintHud(value=score(),altitude=value*10){$('altitude').textContent=Math.round(altitude).toLocaleString()+'m';$('score').textContent=Math.round(value);const n=session?.results.length||0;$('round-label').textContent=n===7?'FLIGHT COMPLETE':`PROMPT ${n+1} OF 7`;$('progress').innerHTML=Array.from({length:7},(_,i)=>`<span class="pip ${i<n?'done':i===n?'current':''}" aria-label="Round ${i+1}${i<n?', completed':''}"></span>`).join('');}
function applySettings(){World.settings(options);$('game').classList.toggle('colorblind',options.colorblind);$('game').classList.toggle('reduced-motion',!options.motion);$('sound-icon').innerHTML='<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 7h4l5-4v14l-5-4H2z" fill="currentColor"/>'+(options.sound?'<path d="M14 6v8m3-11v14" stroke="currentColor" stroke-width="1.5"/>':'<path d="M14 8l4 4m0-4-4 4" stroke="currentColor" stroke-width="1.5"/>')+'</svg>';$('sound').setAttribute('aria-label',options.sound?'Turn sound off':'Turn sound on');Storage.set('noillirk-settings',options);}
function sound(kind,pts=100){if(!options.sound)return;try{audio ||= new(window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume();const now=audio.currentTime;const notes=kind==='tick'?[450]:kind==='start'?[330,440,660]:pts? [440,554,660,880]:[220,165];notes.forEach((f,i)=>{const o=audio.createOscillator(),g=audio.createGain();o.type='sine';o.frequency.setValueAtTime(f,now+i*.08);o.frequency.exponentialRampToValueAtTime(f*1.08,now+i*.08+.13);g.gain.setValueAtTime(0,now+i*.08);g.gain.linearRampToValueAtTime(.035,now+i*.08+.015);g.gain.exponentialRampToValueAtTime(.001,now+i*.08+.24);o.connect(g);g.connect(audio.destination);o.start(now+i*.08);o.stop(now+i*.08+.25);});}catch{}}
const lunarDate = new Intl.DateTimeFormat('en-u-ca-chinese', {
 timeZone: 'UTC', month: 'numeric', day: 'numeric',
});
function dailyPool(date) {
 const monthDay = date.slice(5);
 const fixed = ['01-01', '12-25'].includes(monthDay)
  ? celebrationPacks.find(([key]) => key === monthDay)
  : null;
 if (fixed) return fixed[2];
 const parts = lunarDate.formatToParts(new Date(date + 'T12:00:00Z'));
 // Published HKO date corrects a one-day discrepancy in some browser calendars.
 const isLunarNewYear = date.startsWith('2027-') ? date === '2027-02-06' : parts.some(p => p.type === 'month' && p.value === '1') &&
  parts.some(p => p.type === 'day' && p.value === '1');
 return isLunarNewYear ? celebrationPacks.find(([key]) => key === 'lunar')[2] : everydayPrompts;
}
function start(mode='daily',date=day,pool){clearInterval(tickHandle);day=dateKey();if(mode==='daily')date=day;World.resetFlight(mode==='archive'?date:undefined,mode==='practice'?options.practiceSeason:undefined);const saved=(mode==='daily'||mode==='archive')?Storage.get('noillirk-v2-'+date):null;const existing=validSaved(saved)?saved:null;session=mode==='daily'&&existing?existing:{version:2,mode,date,indices:mode==='archive'&&existing?[...existing.indices]:pickPrompts(mode==='practice'||mode==='pack'?Math.floor(Math.random()*2147483647):dayNum(date),pool ?? ((mode==='daily'||mode==='archive') ? dailyPool(date) : everydayPrompts)),results:[],phase:'countdown',readyAt:Date.now()+3000,deadline:0};$('modal').close();$('answer').value='';World.setAltitude(score()*10,true);paintHud();lastSecond=-1;if(session.results.length===7&&session.phase==='finished'){finish();return;}if(session.phase==='reveal'||session.phase==='result'){showResult();const plan=revealPlan(),elapsed=Date.now()-session.revealAt,r=session.results.at(-1);if(elapsed<plan.total){World.setAltitude((score()-r.points)*10,true);World.setAltitude(score()*10,false,plan,elapsed);if(session.phase==='result')World.land(elapsed-plan.resultAt);updateJourney();}else{World.setAltitude(score()*10,true,plan);World.land(3000);}}else showPrompt();save();tickHandle=setInterval(tick,100);tick();}
function showPrompt(){setState('play');$('game').classList.remove('gilding');const n=session.results.length,p=bank[session.indices[n]];$('prompt-number').textContent=`PROMPT ${n+1} OF 7`;$('question').textContent=p.q;$('feedback').textContent='';$('answer-form').hidden=session.phase!=='answering';$('countdown').hidden=session.phase!=='countdown';$('answer').disabled=session.phase!=='answering';$('submit').disabled=!$('answer').value.trim();$('prompt-card').classList.remove('reject');if(session.phase==='answering')$('answer').focus();}
function updateJourney(now=Date.now()){
 const r=session.results.at(-1),plan=revealPlan(),elapsed=now-session.revealAt,base=score()-r.points;
 let altitude=(base+r.points*Motion.depthProgress(elapsed,plan))*10;
 if(plan.golden&&elapsed<plan.total)altitude=Math.round(altitude/50)*50;
 paintHud(base+r.points*Motion.scoreProgress(elapsed,plan),altitude);
 $('game').classList.toggle('gilding',plan.golden&&elapsed>=plan.scoreAt&&elapsed<plan.total);
 if(session.phase==='reveal'&&elapsed>=plan.resultAt){session.phase='result';$('game').dataset.revealing='false';$('next').disabled=false;$('next').hidden=false;World.land();sound('result',r.points);save();}
}
function tick(){if(!session)return;const now=Date.now();if(session.phase==='countdown'){const left=Math.ceil((session.readyAt-now)/1000);$('countdown-num').textContent=Math.max(1,left);if(now>=session.readyAt){session.phase='answering';session.deadline=session.readyAt+25000;save();$('countdown').hidden=true;$('answer-form').hidden=false;$('answer').disabled=false;$('answer').focus();sound('start');}}if(session.phase==='answering'){const remain=Math.max(0,Math.ceil((session.deadline-now)/1000));$('seconds').textContent=remain;$('time-bar').style.width=Math.max(0,(session.deadline-now)/250)+'%';$('timer-arc').style.strokeDashoffset=157.08*(1-Math.max(0,(session.deadline-now)/25000));$('timer').classList.toggle('urgent',remain<=5);if(remain!==lastSecond&&remain<=5&&remain>0)sound('tick');lastSecond=remain;if(now>=session.deadline){if($('modal').open)$('modal').close();acceptAnswer('',true);}}else if(session.phase==='reveal'||session.phase==='result')updateJourney(now);}
function editDistance(a,b){if(Math.abs(a.length-b.length)>1)return 2;let prev=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){let curr=[i];for(let j=1;j<=b.length;j++)curr[j]=Math.min(curr[j-1]+1,prev[j]+1,prev[j-1]+(a[i-1]!==b[j-1]));prev=curr;}return prev[b.length];}
function submit(){if(session?.phase!=='answering')return;if(Date.now()>=session.deadline){acceptAnswer('',true);return;}const value=$('answer').value.trim();if(!value)return;const p=bank[session.indices[session.results.length]],i=rank(p,value);if(i>=0){acceptAnswer(value);return;}const n=normalize(value),suggestion=n.length>=4?p.a.find(a=>editDistance(n,normalize(a))===1):null;if(suggestion){if(!options.corrections){acceptAnswer(suggestion);return;}openModal('<p class="eyebrow">SPELLING CHECK</p><h2>Did you mean...</h2><p id="suggestion-name"></p><button class="outline" id="use-suggestion">USE THIS ANSWER</button><button class="outline" id="keep-typing">KEEP TYPING</button><p>Your 25-second clock is still running.</p>');$('suggestion-name').textContent=suggestion;$('use-suggestion').onclick=()=>{$('modal').close();if(session.phase==='answering'&&Date.now()<session.deadline)acceptAnswer(suggestion);};$('keep-typing').onclick=()=>{$('modal').close();$('answer').focus();};return;}reject();}
function reject(){$('feedback').textContent='Not in this answer list. Try another.';$('prompt-card').classList.remove('reject');void $('prompt-card').offsetWidth;$('prompt-card').classList.add('reject');if(options.clearRejected)$('answer').value='';else $('answer').select();$('answer').focus();$('submit').disabled=!$('answer').value.trim();sound('result',0);}
function animateSubmittedAnswer(){
 if(session?.phase!=='reveal')return;
 const r=session.results.at(-1),plan=revealPlan(),elapsed=Date.now()-session.revealAt;
 const h=$('game').clientHeight||window.innerHeight||720,w=$('game').clientWidth||window.innerWidth||1280;
 const chip=Motion.chip(elapsed,plan,r.points,h),origin=session.chipOrigin||{top:.4,bottom:.55};
 const el=$('submitted-answer'),p=Motion.progress(elapsed,plan);
 const follow=Motion.followChip(chip,origin.bottom*h,h,w,el.offsetWidth||160,el.offsetHeight||56,p);
 el.style.top=(origin.bottom*h)+'px';
 el.style.transform=`translate3d(calc(-50% + ${follow.offsetX}px),${follow.offsetY}px,0) rotate(${chip.angle}deg)`;
 World.followChip(follow);
 const prompt=$('submitted-prompt');
 prompt.style.top=(origin.top*h)+'px';prompt.style.transform=`translate(-50%,${Math.min(r.points*20,h*2)*Motion.travelProgress(elapsed,plan)+follow.cameraY}px)`;
 prompt.style.opacity=String(Math.max(0,1-p*2.6));
 if(chip.visible){const revealAt=session.revealAt;requestAnimationFrame(()=>{if(session?.revealAt===revealAt)animateSubmittedAnswer();});}
}
function acceptAnswer(value,timeout=false){if(session?.phase!=='answering')return;const p=bank[session.indices[session.results.length]],i=timeout?-1:rank(p,value);if(i<0&&!timeout){reject();return;}const r={answer:timeout?'Time ran out':p.a[i],typed:value,prompt:p.q,index:i,points:points(i),bankIndex:session.indices[session.results.length]};const rect=$('prompt-card').getBoundingClientRect(),height=window.innerHeight||720;session.chipOrigin={top:Number.isFinite(rect.top)?rect.top/height:.24,bottom:Number.isFinite(rect.bottom)?rect.bottom/height:.44};session.results.push(r);session.phase='reveal';session.revealAt=Date.now();session.revealPlan=Motion.plan(r.points,reducedMotion());save();$('answer').blur();$('answer').disabled=true;$('feedback').textContent='';showResult();paintHud(score()-r.points);World.setAltitude(score()*10,false,session.revealPlan);World.celebrate(r.points);}
function showResult(){setState('result');$('game').dataset.revealing=String(session.phase==='reveal');const r=session.results.at(-1),t=tier(r.points);$('game').style.setProperty('--accent',t.color);$('tier-name').textContent=t.name;$('given-answer').textContent=r.answer;$('submitted-answer').textContent='“'+r.answer.toUpperCase()+'”';$('submitted-answer').classList.toggle('gold',r.points===100);$('submitted-question').textContent=r.prompt;$('submitted-prompt-number').textContent='PROMPT '+session.results.length+' OF 7';if(session.phase==='reveal')animateSubmittedAnswer();$('points-earned').textContent='+'+r.points+' PTS';$('metres-earned').textContent='climb '+(r.points*10).toLocaleString()+'m';$('tier-note').textContent=t.note;World.tier($('tier-bird'),r.points);$('answer-rankings').hidden=true;$('ranking-toggle').setAttribute('aria-expanded','false');$('ranking-toggle').textContent='SHOW ANSWER RANKINGS';$('next').textContent=session.results.length===7?'FLIGHT LOG':'ASCEND ▲';$('next').disabled=session.phase==='reveal';$('next').hidden=session.phase==='reveal';paintHud();}
function next(){if(session?.phase!=='result')return;$('game').classList.remove('gilding');paintHud();if(session.results.length===7){session.phase='finished';save();finish();return;}session.phase='countdown';session.readyAt=Date.now()+3000;session.deadline=0;$('answer').value='';lastSecond=-1;save();showPrompt();}
function rankings(container,p){container.replaceChildren();p.a.forEach((answer,i)=>{let row=document.createElement('div');row.className='rank-row';row.style.setProperty('--rank-color',tier(points(i)).color);let name=document.createElement('span'),pts=document.createElement('span');name.textContent=(i+1)+'. '+answer;pts.textContent=points(i)+' pts';row.append(name,pts);container.append(row);});}
function toggleRankings(){const open=$('answer-rankings').hidden;$('answer-rankings').hidden=!open;$('ranking-toggle').setAttribute('aria-expanded',String(open));$('ranking-toggle').textContent=open?'HIDE ANSWER RANKINGS':'SHOW ANSWER RANKINGS';if(open)rankings($('answer-rankings'),bank[session.results.at(-1).bankIndex]);}
function home(){clearInterval(tickHandle);save();World.resetFlight();setState('home');World.setAltitude(0);$('game').style.setProperty('--accent','var(--pink)');refreshHome();}
function history(){return Storage.get('noillirk-history',{});}
function streak(){const h=history();let n=0;for(let i=0;i<366;i++){const d=new Date((dayNum(day)-i)*86400000).toISOString().slice(0,10);if(h[d]!==undefined)n++;else if(i>0)break;}return n;}
function refreshHome(){day=dateKey();$('flight-id').textContent='FLIGHT #'+(flightNumber(day));$('streak').textContent='STREAK '+streak();const s=Storage.get('noillirk-v2-'+day);$('start').textContent=validSaved(s)?s.phase==='finished'?'VIEW YOUR FLIGHT':'▲ RESUME ASCENT ▲':'▲ BEGIN ASCENT ▲';}
function finish(){clearInterval(tickHandle);setState('finish');const total=score();World.setAltitude(0);if(session.mode==='daily'){const h=history();h[session.date]=total;Storage.set('noillirk-history',h);}const h=history(),vals=Object.values(h).filter(Number.isFinite),best=vals.length?Math.max(...vals):0,avg=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):0;const name=total>=600?'ONE WITH THE FLOCK':total>=450?'HEAD IN THE CLOUDS':total>=250?'A BIRD IN THE BLUE':'ROOM TO SPREAD YOUR WINGS';$('finish').innerHTML=`<div class="finish-inner"><p class="eyebrow">NOILLIRK · ${session.mode==='daily'?'DAILY FLIGHT':session.mode==='archive'?'ARCHIVE FLIGHT':'FREE FLIGHT'} COMPLETE</p><h2>${name}</h2><div class="finish-altitude">${(total*10).toLocaleString()}m</div><p class="finish-caption">${total} / 700 POINTS · ${session.date}</p><div class="flight-chart" id="flight-chart"></div><p class="eyebrow log-heading">FLIGHT LOG <span>HIGHER = MORE COMMON</span></p><div id="flight-log"></div><div class="bearing"><p class="eyebrow">THE BEARING</p><p>0–249 &nbsp; A little lift. Think more obvious.</p><p>250–449 &nbsp; On the wing. Finding your flock.</p><p>450–599 &nbsp; High flyer. Well above the clouds.</p><p>600–700 &nbsp; One with the flock. A sky-high flight.</p></div><button class="outline" id="copy-result">COPY RESULT</button><div class="finish-actions"><button id="share-result">SHARE</button><button id="keep-flying">KEEP FLYING ∞</button><button id="go-home">HOME</button></div><p class="next-flight" id="next-flight"></p><p class="finish-caption">LOGBOOK · STREAK ${streak()} · PLAYED ${vals.length}<br>AVG ${avg} · BEST ${best}</p><p class="method-note">Curated answer rankings. No global player counts or percentiles.<br>Daily reset: midnight UTC. Saved on this browser.</p></div>`;drawChart();session.results.forEach((r,i)=>{const det=document.createElement('details');det.className='log-round';const summary=document.createElement('summary');const label=document.createElement('span'),pts=document.createElement('strong');label.textContent=(i+1)+'. '+r.answer;pts.textContent=r.points;summary.append(label,pts);const question=document.createElement('p');question.className='log-question';question.textContent=r.prompt;const ranks=document.createElement('div');ranks.className='log-ranks';rankings(ranks,bank[r.bankIndex]);det.append(summary,question,ranks);$('flight-log').append(det);});$('copy-result').onclick=copyResult;$('share-result').onclick=shareResult;$('keep-flying').onclick=()=>start('practice');$('go-home').onclick=home;clearInterval(countFinish);updateReset();countFinish=setInterval(updateReset,1000);}
function drawChart(){const total=score();const labels=[100,75,50,25,0];let svg='<svg viewBox="0 0 560 180" role="img" aria-label="Points earned on each of the seven prompts, shown as upward flight paths">';labels.forEach(p=>{let y=145-p*1.2;svg+=`<line x1="36" x2="548" y1="${y}" y2="${y}" stroke="#3b526b" stroke-dasharray="2 4" opacity=".4"/><text x="26" y="${y+3}" fill="#7894aa" font-size="8" text-anchor="end" font-family="VT323">${p}</text>`;});session.results.forEach((r,i)=>{let x=66+i*74,y=145-r.points*1.2,c=tier(r.points).color;svg+=`<line x1="${x}" x2="${x}" y1="145" y2="${y}" stroke="${c}" opacity=".65"/><path d="M ${x-6} ${y} h4 v-3 h4 v3 h4 v3 h-5 v3 h-3 v-3 h-4z" fill="${c}"/><text x="${x}" y="167" fill="#92aac0" font-size="10" text-anchor="middle" font-family="VT323">${i+1}</text>`;});$('flight-chart').innerHTML=svg+'</svg>';}
function updateReset(){if(!$('next-flight'))return;const now=Date.now(),today=dateKey(),next=Date.parse(today+'T00:00:00Z')+86400000;const secs=Math.max(0,Math.floor((next-now)/1000));$('next-flight').textContent='NEXT FLIGHT IN '+[Math.floor(secs/3600),Math.floor(secs/60)%60,secs%60].map(n=>String(n).padStart(2,'0')).join(':');}
function shareText(){const total=score(),emoji=session.results.map(r=>r.points>=85?'🟨':r.points>=60?'🟥':r.points>=30?'🟦':r.points>0?'🟪':'⬛').join('');return `NOILLIRK · ${session.date}\n${(total*10).toLocaleString()}m ▲ ${total}/700\n${emoji}\nThink common. Fly higher.${options.shareLink&&location.protocol!=='file:'?'\n'+location.origin:''}`;}
async function copyResult(){try{await navigator.clipboard.writeText(shareText());toast('FLIGHT RESULTS COPIED');}catch{openModal('<p class="eyebrow">YOUR FLIGHT</p><h2>Copy your result.</h2><textarea id="share-text" readonly aria-label="Flight results"></textarea><p>Select the text to copy it.</p>');$('share-text').value=shareText();$('share-text').select();}}
async function shareResult(){if(navigator.share){try{await navigator.share({title:'Noillirk · the daily ascent',text:shareText()});}catch(e){if(e.name!=='AbortError')copyResult();}}else copyResult();}
function toast(text){clearTimeout(toastHandle);toastHandle=setTimeout(()=>$('toast').classList.remove('show'),3000);$('toast').textContent=text;$('toast').classList.remove('show');void $('toast').offsetWidth;$('toast').classList.add('show');}
function openModal(html){$('modal-content').innerHTML=html;if(!$('modal').open)$('modal').showModal();}
function menu(){openModal('<p class="eyebrow">NOILLIRK</p><h2>FLIGHT DECK</h2><button class="outline" id="menu-home">DAILY ASCENT</button><button class="outline" id="menu-practice">UNLIMITED FREE FLIGHT</button><button class="outline" id="menu-settings">SETTINGS</button><button class="outline" id="menu-help">HOW TO PLAY</button><p>An independent daily game. Think with the flock.</p>');$('menu-home').onclick=()=>{$('modal').close();home();};$('menu-practice').onclick=()=>start('practice');$('menu-settings').onclick=settings;$('menu-help').onclick=help;}
function help(){openModal('<p class="eyebrow">THE DAILY ASCENT</p><h2>THINK WITH THE FLOCK</h2><ol><li>Seven prompts. Twenty-five seconds to name one thing.</li><li>The more common your answer, the higher your bird flies.</li><li>Every point lifts you 10 metres. A perfect flight reaches 7,000m.</li><li>Unlisted answers can be retried while the clock runs. Spelling suggestions also use your time.</li><li>One daily flight. Unlimited free flights for practice.</li></ol><p>Rankings are curated estimates. They do not measure live player choices. Closing the game does not pause an active answer timer.</p>');}
function settings(){openModal('<p class="eyebrow">YOUR FLIGHT</p><h2>SETTINGS</h2><div id="settings-rows"></div>');[['sound','SOUND'],['motion','ANIMATIONS'],['lowPower','LOW-POWER MODE'],['colorblind','COLOURBLIND MODE'],['corrections','SPELLING PREVIEW'],['clearRejected','CLEAR UNLISTED ANSWERS'],['shareLink','INCLUDE SHARE LINK']].forEach(([key,label])=>{const row=document.createElement('div');row.className='modal-row';const txt=document.createElement('span');txt.textContent=label;const b=document.createElement('button');b.textContent=options[key]?'ON':'OFF';b.setAttribute('aria-pressed',String(options[key]));b.onclick=()=>{options[key]=!options[key];b.textContent=options[key]?'ON':'OFF';b.setAttribute('aria-pressed',String(options[key]));applySettings();if(key==='sound')sound('start');};row.append(txt,b);$('settings-rows').append(row);});
 addSceneryRegionSetting();
 if (session?.mode === 'practice' && $('game').dataset.state !== 'home') addPracticeSeasonSetting();
}
function addSceneryRegionSetting() {
 const row = document.createElement('div');
 row.className = 'modal-row';
 const label = document.createElement('label');
 label.htmlFor = 'scenery-region';
 label.textContent = 'SCENERY REGION';
 const select = document.createElement('select');
 select.id = 'scenery-region';
 select.className = 'season-select';
 const regions = [['auto', 'Automatic'], ['north', 'Northern Hemisphere'],
  ['south', 'Southern Hemisphere'], ['thailand', 'Thailand'], ['tropical', 'Tropical']];
 for (const [value, name] of regions) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = name;
  select.append(option);
 }
 select.value = regions.some(([value]) => value === options.sceneryRegion) ? options.sceneryRegion : 'auto';
 select.onchange = () => {
  options.sceneryRegion = select.value;
  applySettings();
 };
 row.append(label,select);
 $('settings-rows').append(row);
}
function addPracticeSeasonSetting() {
 const row = document.createElement('div');
 row.className = 'modal-row';
 const label = document.createElement('label');
 label.textContent = 'SEASON';
 label.htmlFor = 'practice-season';
 const select = document.createElement('select');
 select.id = 'practice-season';
 select.className = 'season-select';
 const choices = [['auto','Automatic (local region)'],['spring','Spring'],['summer','Summer'],
  ['autumn','Autumn'],['winter','Winter']];
 for (const [value, name] of choices) {
  const option = document.createElement('option');
  option.value = value;
  option.textContent = name;
  select.append(option);
 }
 select.value = choices.some(([value]) => value === options.practiceSeason) ? options.practiceSeason : 'auto';
 select.onchange = () => {
  if (session?.mode !== 'practice' || $('game').dataset.state === 'home') return;
  options.practiceSeason = select.value;
  Storage.set('noillirk-settings',options);
  World.resetFlight(undefined,select.value);
 };
 row.append(label,select);
 $('settings-rows').append(row);
}
function wardrobe(){openModal('<p class="eyebrow">A FRIEND FOR THE FLIGHT</p><h2>CHOOSE YOUR BIRD</h2><div class="bird-choices" id="bird-choices"></div><p>A different coat. The same little optimist.</p>');[['gold','SUNBIRD'],['blue','BLUEBIRD'],['rose','ROSEFINCH']].forEach(([skin,name])=>{const b=document.createElement('button');b.className='bird-choice'+(options.skin===skin?' selected':'');const c=document.createElement('canvas');c.width=80;c.height=80;World.preview(c,skin);const txt=document.createElement('span');txt.textContent=name;b.append(c,txt);b.onclick=()=>{options.skin=skin;applySettings();wardrobe();};$('bird-choices').append(b);});}
function archive() {
 const latest = dayNum(dateKey()) - 1;
 if (latest < firstFlightDay) {
  openModal('<h2>ARCHIVE</h2><p>Past Daily Flights will appear here after launch day.</p>');
  return;
 }
 const total = latest - firstFlightDay + 1;
 const pageSize = 24;
 let offset = 0;
 openModal('<h2>ARCHIVE</h2><p>Replay any past Daily Flight. Archive scores are separate from your daily streak.</p><form id="archive-jump" class="archive-controls"><label for="archive-date">Date (UTC)</label><input id="archive-date" type="date" required><button type="submit">Replay</button></form><div class="archive-controls"><button type="button" id="archive-newer">Newer</button><span id="archive-range" aria-live="polite"></span><button type="button" id="archive-older">Older</button></div><div class="archive-grid" id="archive-grid"></div>');
 const picker = $('archive-date');
 picker.min = dateFromDay(firstFlightDay);
 picker.max = dateFromDay(latest);
 picker.value = picker.max;
 $('archive-jump').onsubmit = event => {
  event.preventDefault();
  const selected = dayNum(picker.value);
  if (selected >= firstFlightDay && selected <= latest) start('archive', picker.value);
 };
 function renderPage() {
  const grid = $('archive-grid');
  grid.replaceChildren();
  const count = Math.min(pageSize, total - offset);
  for (let index = 0; index < count; index++) {
   const date = dateFromDay(latest - offset - index);
   const number = flightNumber(date);
   const button = document.createElement('button');
   button.type = 'button';
   button.textContent = '#' + number + ' · ' + date;
   button.setAttribute('aria-label', 'Replay flight ' + number + ' from ' + date);
   button.onclick = () => start('archive', date);
   grid.append(button);
  }
  $('archive-range').textContent = (offset + 1) + '–' + (offset + count) + ' of ' + total;
  $('archive-newer').disabled = offset === 0;
  $('archive-older').disabled = offset + count >= total;
 }
 $('archive-newer').onclick = () => {offset = Math.max(0, offset - pageSize);renderPage();};
 $('archive-older').onclick = () => {if (offset + pageSize < total) offset += pageSize;renderPage();};
 renderPage();
}
function packs(){openModal('<p class="eyebrow">A CHANGE OF SCENERY</p><h2>THEMED PACKS</h2><div class="pack-list" id="pack-list"></div>');[['NATURE & WORLD',[0,1,9,14,16,20,29],'Animals, places and the great outdoors.'],['EVERYDAY THINGS',[4,7,8,13,17,30,31],'The ordinary answers hiding in plain sight.'],['THE MIXED BAG',[3,6,10,21,23,24,25],'Culture, games and a little of everything.'],...celebrationPacks.map(([,label,indices])=>[label.toUpperCase(),indices,'Seven celebration prompts'])].forEach(([name,pool,caption])=>{const b=document.createElement('button'),s=document.createElement('small');b.textContent=name;s.textContent=caption;b.append(s);b.onclick=()=>start('pack',day,pool);$('pack-list').append(b);});}
$('start').onclick=()=>start();$('practice').onclick=()=>start('practice');$('archive').onclick=archive;$('packs').onclick=packs;$('menu').onclick=menu;$('settings').onclick=settings;$('wardrobe').onclick=wardrobe;$('answer-form').onsubmit=e=>{e.preventDefault();submit();};$('answer').oninput=()=>{$('submit').disabled=!$('answer').value.trim()||session?.phase!=='answering';$('feedback').textContent='';};$('next').onclick=next;$('ranking-toggle').onclick=toggleRankings;$('sound').onclick=()=>{options.sound=!options.sound;applySettings();sound('start');};$('close').onclick=()=>$('modal').close();$('modal').addEventListener('click',e=>{if(e.target===$('modal'))$('modal').close();});$('about').onclick=()=>openModal('<p class="eyebrow">NOILLIRK · VERSION 2</p><h2>THE DAILY ASCENT</h2><p>A common-answer game inspired by Krillion’s daily dive format. This is an independent project, unaffiliated with Krillion.</p><p>Bird sprites, scenery and sounds were created for Noillirk. Typography uses VT323 by The VT323 Project Authors, licensed under the SIL Open Font License 1.1. No account or network connection is needed.</p><p>Scores use curated rankings. They are not survey results. Progress and preferences stay on this browser.</p>');
function viewport(){
 const vv=window.visualViewport,scale=vv?.scale||1;
 const h=Math.round(scale===1?(vv?.height||window.innerHeight):window.innerHeight);
 const w=Math.round(window.innerWidth||document.documentElement?.clientWidth||1280);
 $('game').style.height=h+'px';$('game').style.setProperty('--view-h',h+'px');
 $('game').style.setProperty('--view-w',w+'px');
 $('game').classList.toggle('compact',h<500);
 $('game').classList.toggle('landscape',w>h*1.35&&h<600);
 $('game').classList.toggle('keyboard-open',document.activeElement?.id==='answer'&&h<window.innerHeight*.8);
}
window.visualViewport?.addEventListener('resize',viewport);window.visualViewport?.addEventListener('scroll',viewport);$('answer').addEventListener('focus',viewport);$('answer').addEventListener('blur',viewport);window.addEventListener('resize',viewport);window.addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(!document.hidden&&$('game').dataset.state==='play')tick();});
applySettings();viewport();refreshHome();
