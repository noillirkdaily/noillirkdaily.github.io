/* Original forest sprites and procedural sky, drawn on a low-resolution canvas. */
const World=(()=>{
 const canvas=document.getElementById('sky'),ctx=canvas.getContext('2d',{alpha:false});
 let W=0,H=0,alt=0,displayAlt=0,mode='home',frame=0,last=0,birdX=0,birdY=0,burst=[],motion=true,lowPower=false,skin='gold',speed=0,zone=-1,tweenStart=0,tweenFrom=0,tweenPlan={hold:0,travel:3000},poseStart=0,poseFromX=0,poseFromY=0,poseDuration=600,poseDelay=0,frameDt=1/60,cameraShift=0,cameraFrom=0,cameraTo=0,cameraStart=0,cameraDuration=3000,journey=false,landStart=null,chipFollow=null;
 const METRES=2/3;
 const SEASONS = {
  sakura: {sky: ['f7c8da', 'ae779a', '644963'], ground: ['a87591', '79506d', '48344d']},
  spring: {sky: ['afd9a3', '517d61', '1b4333'], ground: ['729e72', '326744', '174734']},
  summer: {sky: ['9de5f0', '569ec7', '386b88'], ground: ['3caaaa', '4bbab8', 'e5be78']},
  autumn: {sky: ['f3cea0', 'b67c59', '623c38'], ground: ['a8784a', '805437', '573e2c']},
  winter: {sky: ['c6e4f0', '7393b8', '435e7d'], ground: ['9bbdc9', 'c5dde0', 'e9f3f3']},
 };
 const southernZones = /^(Australia\/(?!Darwin|Lindeman)|Antarctica\/|America\/(?:Argentina\/|Santiago$|Punta_Arenas$|Montevideo$|Buenos_Aires$)|Africa\/Johannesburg$|Pacific\/(?:Auckland|Chatham)$|NZ(?:-CHAT)?$)/;
 const tropicalZones = /^(Asia\/(?:Singapore|Kuala_Lumpur|Kuching|Jakarta|Pontianak|Makassar|Jayapura|Manila|Phnom_Penh|Vientiane|Ho_Chi_Minh|Saigon|Colombo)|Australia\/(?:Darwin|Lindeman)|Pacific\/(?:Guam|Fiji|Honolulu|Port_Moresby|Tahiti)|Africa\/(?:Nairobi|Dar_es_Salaam|Kampala)|America\/(?:Lima|Bogota|Guayaquil|Panama|Manaus|Belem|Fortaleza|Recife|Bahia|Costa_Rica))$/;
 function sceneryRegion() {
  if (['north', 'south', 'thailand', 'tropical'].includes(regionPreference)) return regionPreference;
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
  if (zone === 'Asia/Bangkok') return 'thailand';
  if (tropicalZones.test(zone)) return 'tropical';
  return southernZones.test(zone) ? 'south' : 'north';
 }
 function seasonFor(month, region) {
  if (region === 'thailand') return month >= 3 && month <= 5 ? 'summer' : 'spring';
  if (region === 'tropical') return 'spring';
  if (region === 'south') month = (month + 5) % 12 + 1;
  if (month === 12 || month <= 2) return 'winter';
  if (month <= 5) return 'spring';
  if (month <= 8) return 'summer';
  return 'autumn';
 }
 const layerGeometry = [[52, -28, .37], [72, -9, .66], [108, 15, 1]];
 const forestSprites = {
  sakura: ['assets/forest/sakuradistant.png', 'assets/forest/sakuracanopy.png', 'assets/forest/sakuraforeground.png'],
  spring: ['assets/forest/springdistant.png', 'assets/forest/springcanopy.png', 'assets/forest/springforeground.png'],
  summer: ['assets/forest/summerdistant.png', 'assets/forest/summercanopy.png', 'assets/forest/summerforeground.png'],
  autumn: ['assets/forest/autumndistant.png', 'assets/forest/autumncanopy.png', 'assets/forest/autumnforeground.png'],
  winter: ['assets/forest/winterdistant.png', 'assets/forest/wintercanopy.png', 'assets/forest/winterforeground.png'],
 };
 let month, occasion, season, forestLayers, santaStart = null;
 let regionPreference = 'auto', sceneDate, sceneOverride, tropicalRain = false;
 let skyMinute = null, localLight = {night: 0, twilight: 0, sunset: false};
 function skyLight() {
  if (occasion === 'fireworks') return {night: 1, twilight: 0, sunset: false};
  const now = Date.now(), minute = Math.floor(now / 60000);
  if (minute === skyMinute) return localLight;
  skyMinute = minute;
  const local = new Date(now);
  const hour = local.getHours() + local.getMinutes() / 60;
  const dawn = Motion.ease((hour - 5) / 3);
  const dusk = Motion.ease((hour - 17) / 3);
  const daylight = dawn * (1 - dusk);
  localLight = {night: 1 - daylight,
   twilight: Math.max(0, 1 - Math.min(Math.abs(hour - 6.5), Math.abs(hour - 18.5)) / 1.5),
   sunset: hour >= 12};
  return localLight;
 }
 function refreshSeason(archiveDate, override) {
  const now = archiveDate || new Date();
  const manual = ['spring', 'summer', 'autumn', 'winter'].includes(override);
  month = manual ? null : now.getUTCMonth() + 1;
  const day = now.getUTCDate();
  occasion = month === 2 && day === 14 ? 'valentine'
   : month === 10 && day === 31 ? 'halloween'
   : month === 12 && day === 31 ? 'fireworks' : null;
  const region = sceneryRegion();
  const seasonMonth = (archiveDate ? now.getUTCMonth() : now.getMonth()) + 1;
  tropicalRain = !manual && region === 'thailand' && seasonMonth >= 6 && seasonMonth <= 10;
  const next = manual ? override : occasion === 'valentine' ? 'sakura' : seasonFor(seasonMonth, region);
  if (next === season) return;
  season = next;
  forestLayers = forestSprites[season].map((src, index) => {
   const image = typeof Image === 'function' ? new Image() : null;
   if (image) image.src = src;
   const [ground, offset, parallax] = layerGeometry[index];
   return {ground, offset, parallax, color: SEASONS[season].ground[index], image};
  });
 }
 function resetFlight(date, override) {
  santaStart = null;
  sceneDate = date ? new Date(date + 'T00:00:00Z') : undefined;
  sceneOverride = override;
  refreshSeason(sceneDate, sceneOverride);
 }
 refreshSeason();
 const colors={gold:['#f8d879','#e89c65','#fff0b3'],blue:['#86d9ec','#4b98c3','#d0f5ff'],rose:['#f08bad','#c55489','#ffe0e9']};
 const stars=Array.from({length:150},(_,i)=>({x:random(i+4),y:random(i*13+5),s:random(i+83)>.85?2:1,a:.15+random(i+900)*.35}));
 const clouds=Array.from({length:65},(_,i)=>({alt:100+i*110+random(i+72)*90,x:random(i*9+11),s:.5+random(i+30)*1.1,layer:i%3}));
 const altitudeFacts = [
  [0, 'Takeoff', 'Your flight starts here.'],
  [330, 'Eiffel Tower', 'The antenna reaches this high.'],
  [828, 'Burj Khalifa', 'You’re level with its tip.'],
  [1345, 'Ben Nevis', 'Britain’s highest summit.'],
  [2917, 'Mount Olympus', 'The height of Mytikas, its highest peak.'],
  [3776, 'Mount Fuji', 'Japan’s highest peak.'],
  [5895, 'Kilimanjaro', 'Africa’s highest summit.'],
  [6190, 'Denali', 'North America’s highest peak.'],
  [7000, 'Perfect flight', 'Seven top answers get you here.'],
 ];
 function random(n){return Math.abs(Math.sin(n*127.1+311.7)*43758.5453)%1;}
 function rect(c,x,y,w,h){ctx.fillStyle=c;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
 function polygon(c,pts){ctx.fillStyle=c;ctx.beginPath();pts.forEach(([x,y],i)=>i?ctx.lineTo(Math.round(x),Math.round(y)):ctx.moveTo(Math.round(x),Math.round(y)));ctx.closePath();ctx.fill();}
 function mix(a,b,t){let ac=a.match(/\w\w/g).map(h=>parseInt(h,16)),bc=b.match(/\w\w/g).map(h=>parseInt(h,16));return '#'+ac.map((c,i)=>Math.round(c+(bc[i]-c)*t).toString(16).padStart(2,'0')).join('');}
 function resize(){const box=canvas.getBoundingClientRect();W=Math.max(1,Math.ceil(box.width/3));H=Math.max(1,Math.ceil(box.height/3));canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;if(!birdX){birdX=W*.14;birdY=H*.66;poseFromX=birdX;poseFromY=birdY;poseStart=performance.now()-900;}}
 function cloud(x,y,s,layer,night){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);ctx.globalAlpha=layer===0?.22:layer===1?.35:.55;const dark=mix(displayAlt>3300?'7f9dbd':'c5dbb4','293654',night),light=mix(displayAlt>3300?'a7bbd5':'f1f6da','7183a4',night);polygon(dark,[[0,14],[4,14],[4,9],[11,9],[11,5],[19,5],[19,1],[27,1],[27,5],[33,5],[33,10],[43,10],[43,14],[50,14],[50,18],[0,18]]);rect(light,11,9,7,2);rect(light,20,5,6,2);rect(light,5,14,34,1);ctx.restore();}
 function feather(x,y,s,color){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);polygon(color,[[0,0],[3,1],[5,4],[4,8],[2,11],[0,10],[-1,7],[-1,4]]);rect('#d1e9ec',1,3,1,9);ctx.restore();}
 function drawBird(c,x,y,s,time,palette=colors[skin],type=0){c.save();c.translate(Math.round(x),Math.round(y));c.scale(s,s);const [body,wing,light]=palette;const f=Math.floor(time*7)%3;c.fillStyle='#101c30';c.fillRect(-8,-2,3,5);c.fillRect(-6,-5,13,11);c.fillRect(-2,-8,10,7);c.fillRect(4,3,2,4);c.fillStyle=body;c.fillRect(-5,-3,11,8);c.fillRect(-1,-7,8,7);c.fillStyle=light;c.fillRect(0,0,6,4);c.fillRect(1,-6,5,2);c.fillStyle=wing;if(f===0){c.fillRect(-5,-9,3,10);c.fillRect(-8,-12,3,8);}else if(f===1){c.fillRect(-7,-3,7,5);c.fillRect(-10,-2,4,3);}else{c.fillRect(-5,0,4,8);c.fillRect(-8,5,4,5);}c.fillStyle='#ec856d';c.fillRect(7,-4,4,2);c.fillStyle='#101c30';c.fillRect(4,-5,2,2);c.fillStyle='#f9f0d3';c.fillRect(4,-6,1,1);if(type>=3){c.fillStyle=light;c.fillRect(0,-10,2,3);c.fillRect(3,-11,2,4);c.fillRect(6,-10,2,3);}c.restore();}
 function silhouette(x,y,s,t){ctx.save();ctx.translate(Math.round(x),Math.round(y));ctx.scale(s,s);const a=Math.sin(t*3)>0?1:-1;rect('#102940',0,0,3,1);rect('#102940',-3,a,3,1);rect('#102940',3,a,3,1);rect('#102940',-5,2*a,2,1);rect('#102940',6,2*a,2,1);ctx.restore();}
 const mountainRanges = {
  spring: {face:'#769675', shade:'#537b68', peaks:[[.04,.38,.22],[.23,.43,.29],[.56,.50,.23],[.86,.46,.32]], rounded:true},
  autumn: {face:'#a27266', shade:'#704b55', peaks:[[.07,.28,.29],[.33,.37,.42],[.61,.32,.23],[.91,.46,.34]]},
  winter: {face:'#758fae', shade:'#465f80', snow:'#edf7ff', peaks:[[.03,.34,.33],[.30,.38,.49],[.56,.32,.35],[.85,.40,.45]]},
  sakura: {face:'#ad88ad', shade:'#765d8e', snow:'#f8dceb', peaks:[[.03,.32,.21],[.29,.38,.26],[.61,.62,.51],[.91,.34,.25]]},
 };
 function drawMountains() {
  const range = mountainRanges[season];
  if (!range) return;
  const opacity = Motion.ease((displayAlt - 220) / 540) *
   (1 - Motion.ease((displayAlt - 4300) / 2200));
  if (opacity <= 0) return;
  const baseline = H * .83 + Math.min(displayAlt, 4500) * .006 + cameraShift * .06;
  ctx.globalAlpha = opacity * .82;
  for (const [center, widthFraction, heightFraction] of range.peaks) {
   const width = widthFraction * W, height = heightFraction * H;
   const peak = center * W, left = peak - width/2, right = peak + width/2;
   const y = baseline - height;
   const shoulder = range.rounded ? width * .19 : width * .08;
   polygon(range.face, [[left,H],[left,baseline],[peak-shoulder,y+height*.20],[peak,y],[peak+shoulder,y+height*.11],[right,baseline],[right,H]]);
   polygon(range.shade, [[peak,y],[peak+shoulder,y+height*.11],[right,baseline],[right,H],[peak+width*.12,H]]);
   if (range.snow) {
    const snow = height * .29;
    polygon(range.snow, [[peak,y],[peak+shoulder,y+height*.11],[peak+width*.16,y+snow],[peak+width*.04,y+snow*.75],[peak-width*.05,y+snow],[peak-width*.15,y+snow]]);
   }
  }
  ctx.globalAlpha = 1;
 }
 function drawSeasonalAircraft(t) {
  if (season === 'summer') {
   for (let i = 0; i < 2; i++) {
    const span = W + 70;
    const x = (W * (.22 + i*.54) + t * (9 + i*4)) % span - 25;
    const y = H * (.19 + i*.18);
    ctx.globalAlpha = i ? .66 : .9;
    rect('#d5f3f6',x-24,y,19,1);
    polygon('#f7f3e6', [[x-12,y],[x-16,y-5],[x-12,y-5],[x-7,y],[x+3,y],[x-2,y-6],[x+2,y-6],[x+8,y],[x+15,y],[x+19,y+2],[x+16,y+4],[x+5,y+4],[x-1,y+9],[x-5,y+9],[x-2,y+4],[x-12,y+4]]);
    rect('#4a87aa',x+7,y+1,7,1);
   }
  }
  if (season === 'spring') {
   const envelopes = [['#d57584','#ffc397'],['#7b75b2','#cdb7ec'],['#b9824a','#fadd83']];
   for (let i = 0; i < envelopes.length; i++) {
    const [base, stripe] = envelopes[i];
    const x = W * (.17 + i*.32) + Math.sin(t*.19+i) * 11;
    const y = H * (.22 + i*.11) + Math.sin(t*.37+i) * 4;
    ctx.save();
    ctx.translate(Math.round(x),Math.round(y));
    const scale = .68 + i*.12;
    ctx.scale(scale,scale);
    polygon(base,[[-10,1],[-10,-5],[-6,-10],[5,-10],[10,-5],[10,1],[7,6],[3,10],[-3,10],[-7,6]]);
    polygon(stripe,[[-4,-10],[3,-10],[5,-5],[5,2],[2,10],[-2,10],[-4,3]]);
    rect('#725747',-3,10,1,4);
    rect('#725747',2,10,1,4);
    rect('#936847',-4,14,8,4);
    ctx.restore();
   }
  }
  ctx.globalAlpha = 1;
 }
 function drawWeather(t) {
  if (tropicalRain && occasion !== 'halloween') {
   ctx.globalAlpha = .28;
   for (let i = 0; i < (lowPower ? 12 : 34); i++) {
    const y = (random(i + 80) * H + t * (30 + random(i + 920) * 40)) % H;
    const x = (random(i + 997) * W + y * .22) % W;
    rect('#aad8cf', x, y, 1, 3);
   }
   ctx.globalAlpha = 1;
  }
  if (season !== 'winter' && season !== 'autumn' && occasion !== 'halloween') return;
  const winter = season === 'winter' && occasion !== 'halloween';
  const leafColors = ['#f2bd51', '#f18039', '#d94d3b'];
  ctx.globalAlpha = winter ? .67 : .8;
  for (let i = 0; i < (lowPower ? 16 : winter ? 65 : 36); i++) {
   const seed = random(i + 410), depth = random(i + 201);
   const y = (seed * H + t * (winter ? 3 + depth * 10 : 5 + depth * 12)) % (H + 8) - 4;
   const x = random(i + 600) * W + Math.sin(t * (.7 + depth) + i) * (winter ? 5 : 14);
   if (winter) rect('#effcff', x, y, depth > .75 ? 2 : 1, depth > .75 ? 2 : 1);
   else {
    const tilt = Math.sin(t * 3 + i) > 0 ? 1 : -1;
    polygon(leafColors[i % 3], [[x-2,y], [x+tilt,y-2], [x+3,y], [x,y+2]]);
   }
  }
  ctx.globalAlpha = 1;
 }
 function drawOccasion(t) {
  if (occasion === 'halloween') {
   for (let i = 0; i < 4; i++) {
    const y = H * (.12 + .63 * (1 - ((i * .29 + t * .072) % 1)));
    const x = W * (.18 + i * .20) + Math.sin(t * 1.3 + i) * 10;
    ctx.globalAlpha = .68;
    polygon('#ddd4fa', [[x-7,y+7],[x-7,y],[x-4,y-5],[x+4,y-5],[x+7,y],[x+7,y+7],[x+4,y+5],[x+1,y+8],[x-2,y+5],[x-5,y+8]]);
    rect('#3d294d', x-3, y, 2, 2);
    rect('#3d294d', x+2, y, 2, 2);
   }
  }
  if (occasion === 'fireworks') {
   const colors = ['#ffd573', '#f799c7', '#88dfec', '#c9b0ff'];
   for (let i = 0; i < (lowPower ? 3 : 5); i++) {
    const time = t + i * .74, period = 3.2 + i * .16;
    const cycle = Math.floor(time / period);
    const phase = motion ? (time % period) / period : .47 + i * .06;
    const x = W * (.14 + .72 * random(i + cycle * 31 + 18));
    const y = H * (.13 + .28 * random(i + cycle * 23 + 91));
    if (phase < .22) {
     rect(colors[i % 4], x, y + (1 - phase / .22) * H * .44, 1, 4);
     continue;
    }
    const age = (phase - .22) / .78;
    ctx.globalAlpha = (1 - age) ** 1.5;
    const radius = Motion.out(age) * Math.min(W, H) * (.12 + i * .012);
    for (let j = 0; j < (lowPower ? 14 : 26); j++) {
     const angle = j * 2.39996;
     const reach = radius * (.45 + random(j + 200) * .55);
     rect(colors[i % 4], x + Math.cos(angle) * reach,
      y + Math.sin(angle) * reach + age ** 2 * 11, j % 5 === 0 ? 2 : 1, 1);
    }
    ctx.globalAlpha = 1;
   }
  }
  ctx.globalAlpha = 1;
 }
 function drawSanta(t) {
  if (month !== 12 || !motion || mode === 'home' || mode === 'finish') return;
  if (santaStart === null && displayAlt >= 3000) santaStart = t;
  if (santaStart === null) return;
  const progress = (t - santaStart) / 7;
  if (progress >= 1) return;
  const scale = W < 150 ? .8 : 1.2;
  const y = H * .24 + Math.sin(progress * Math.PI * 4) * 4;
  const x = -104 * scale + (W + 108 * scale) * progress;
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(scale, scale);
  rect('#ecc582', 0, 10, 22, 2);
  rect('#a62b38', 2, 3, 18, 7);
  rect('#e84c4a', 3, -3, 8, 7);
  rect('#f5e8d8', 8, -5, 5, 4);
  rect('#e84c4a', 6, -9, 8, 3);
  rect('#ce8a51', 1, -1, 5, 5);
  rect('#cba878', 19, 5, 77, 1);
  for (let i = 0; i < 4; i++) {
   const dx = 29 + i * 18, hoof = Math.sin(t * 17 + i) > 0 ? 1 : -1;
   rect('#b78155', dx, 1, 10, 5);
   rect('#c99565', dx + 8, -2, 5, 5);
   rect('#e4b880', dx + 9, -5, 1, 4);
   rect('#e4b880', dx + 11, -6, 1, 5);
   rect('#744a38', dx + 1 + hoof, 6, 2, 4);
   rect('#744a38', dx + 7 - hoof, 6, 2, 4);
   if (i === 3) rect('#ff5252', dx + 13, 0, 2, 2);
  }
  ctx.restore();
 }
 function drawLand() {
  const scale = Math.max(.62, W / 384);
  for (const layer of forestLayers) {
   const ground = Math.round(H * .72 + layer.offset + (displayAlt * METRES + cameraShift) * layer.parallax);
   const top = ground - Math.round(layer.ground * scale);
   if (top >= H) continue;
   const image = layer.image;
   rect(layer.color, 0, ground, W, H - ground);
   if (!image?.naturalWidth) continue;
   const tileWidth = Math.ceil(image.width * scale);
   const start = Math.round((W - tileWidth) / 2);
   ctx.drawImage(image, start, top, tileWidth, Math.ceil(image.height * scale));
  }
 }
 function altitudeY(metres) {
  return H * .40 + (displayAlt - metres) * METRES;
 }
 function drawAltitudeFacts() {
  if (mode !== 'play' && mode !== 'result') return;
  const inset = 5;
  const maxWidth = Math.max(19, Math.min(68, Math.floor(W * .32) - 5));
  ctx.save();
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  altitudeFacts.forEach(([metres, name, fact], index) => {
   const y = Math.round(altitudeY(metres));
   if (y < H * .18 || y > H * .77) return;

   const right = index % 2 === 1;
   const x = right ? W - maxWidth - 15 : inset;
   const textX = x + 3;
   ctx.font = '6px VT323';
   const lines = [];
   let line = '';
   for (const word of fact.split(' ')) {
    const candidate = line ? line + ' ' + word : word;
    if (line && ctx.measureText(candidate).width > maxWidth - 6) {
     lines.push(line);
     line = word;
    } else line = candidate;
   }
   if (line) lines.push(line);

   const height = 19 + lines.length * 6;
   const top = Math.min(y - 7, Math.floor(H * .86) - height);
   ctx.globalAlpha = Math.min(1, (y - H * .18) / 12, (H * .77 - y) / 12);
   rect('#122338d9', x, top, maxWidth, height);
   rect('#9edbb9', right ? x + maxWidth - 1 : x, top, 1, height);
   rect('#9edbb9', right ? x + maxWidth : x - 3, y, 3, 1);
   ctx.fillStyle = '#b6e5c7';
   ctx.fillText(metres.toLocaleString('en-US') + ' m', textX, top + 2, maxWidth - 6);
   ctx.font = '8px VT323';
   ctx.fillStyle = '#fff3d7';
   ctx.fillText(name, textX, top + 8, maxWidth - 6);
   ctx.font = '6px VT323';
   ctx.fillStyle = '#d7e6ee';
   lines.forEach((text, i) => ctx.fillText(text, textX, top + 17 + i * 6, maxWidth - 6));
  });
  ctx.restore();
 }
 function drawRuler(t){let anchor=H*.40;const x=W-10;rect('#88abc84a',x,0,1,H);ctx.font='4px VT323';ctx.textAlign='right';for(let m=Math.floor((displayAlt-(H-anchor)/METRES)/20)*20;m<displayAlt+anchor/METRES+20;m+=20){if(m<0)continue;let y=altitudeY(m),major=m%100===0;rect('#8da4c35b',x-(major?5:2),y,major?6:3,1);if(major){ctx.fillStyle='#9bb0cd88';ctx.fillText(m.toLocaleString()+'m',x-7,y+1);}}ctx.textAlign='left';rect('#ef7b9b',x-8,anchor,8,1);polygon('#ef7b9b',[[x+1,anchor-2],[x+5,anchor],[x+1,anchor+2]]);ctx.fillStyle='#e983a2';ctx.font='4px VT323';ctx.fillText('YOU',x-16,anchor+1);}
 function draw(t) {
  const amount = Math.min(displayAlt / 7000, 1);
  const {night, twilight, sunset} = skyLight();
  const sky = SEASONS[season].sky;
  const daylightTop = mix(sky[0], '9382a7', twilight * .65).slice(1);
  const daylightBottom = mix(sky[1], sunset ? 'ee9467' : 'f3ae94', twilight * .85).slice(1);
  const top = mix(mix(daylightTop, '101e30', amount).slice(1), '080d26', night);
  const bottom = mix(mix(daylightBottom, '314c56', amount).slice(1), '201d49', night);
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, top);
  g.addColorStop(.6, bottom);
  g.addColorStop(1, mix(mix(sky[2], '142d37', amount).slice(1), '30224a', night));
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  stars.forEach((p,i)=>{
   if(lowPower&&i>55)return;
   const y = (p.y * H + displayAlt * .04 * (i%2 ? 1 : .5)) % (H+4);
   ctx.globalAlpha = (.06 + night*.79) * p.a * (motion ? .7+.3*Math.sin(t+i) : 1);
   rect('#d3e4ee', p.x*W, y, 1, 1);
  });
  if (night < 1 && displayAlt < 1500) {
   const x=W*(sunset?.22:.78), y=H*(.14+twilight*.25)+displayAlt*.12+cameraShift*.25;
   ctx.globalAlpha=(1-night)*Math.max(0,1-displayAlt/1500);
   polygon('#ecdb9f',[[x-12,y-8],[x-8,y-12],[x+8,y-12],[x+12,y-8],[x+12,y+8],[x+8,y+12],[x-8,y+12],[x-12,y+8]]);
  }
  if (night > .12) {
   const x=W*.78,y=H*.17;
   ctx.globalAlpha=night*.88;
   polygon('#c3d3e0',[[x+5,y-6],[x+2,y-2],[x+2,y+4],[x+6,y+8],[x+11,y+8],[x+7,y+12],[x,y+12],[x-4,y+8],[x-5,y],[x-1,y-5]]);
  }
  ctx.globalAlpha=1;
 clouds.forEach((p,i)=>{if(lowPower&&i%2)return;let y=H*.40+(displayAlt-p.alt)*METRES+cameraShift;if(y<-25||y>H+25)return;let drift=motion?t*(p.layer+1)*.35:0;let x=((p.x*(W+100)+drift)%(W+100))-50;cloud(x,y,p.s,p.layer,night);});
 ctx.save();
 if (night > .02) ctx.filter = `brightness(${1 - night * .58}) saturate(${1 - night * .22})`;
 drawMountains();
 drawLand();
 ctx.restore();
 drawSeasonalAircraft(t);
 drawWeather(t);
 drawOccasion(t);
 drawSanta(t);
 for(let i=0;i<9;i++){let y=(random(i+890)*H+displayAlt*.04)%(H*.8)+10;let x=((random(i+309)*W+(motion?t*(i%2?2:-1):0))%(W+30)+W+30)%(W+30)-15;ctx.globalAlpha=.2;silhouette(x,y,.7+random(i+44)*.5,t+i);ctx.globalAlpha=1;}
 for(let i=0;i<(lowPower?8:24);i++){let y=(random(i+33)*H+(motion?t*2:0)+displayAlt*.08)%(H+10)-5,x=random(i+771)*W+Math.sin(t*.2+i)*3;ctx.globalAlpha=.15;rect('#d6e8ef',x,y,1,1);}ctx.globalAlpha=1;
 drawAltitudeFacts();
 const elapsed=performance.now()-tweenStart,p=Motion.progress(elapsed,tweenPlan),enter=(performance.now()-poseStart)/1000;
 let targetX=mode==='result'?Math.max(16,W*.125):mode==='finish'?W*.84:mode==='home'?Math.max(16,W*.14):Math.max(16,W*.035),targetY=mode==='result'?(tweenPlan.golden?Math.min(H*.16,68):H*.23):mode==='finish'?H*.17:mode==='home'?H*.66:H*.85,pitch=0;
 if(!motion){birdX=targetX;birdY=targetY;}else if(journey&&landStart===null){
  const gather=Motion.out(Math.min(1,elapsed/1000));
  targetX=poseFromX+((chipFollow?Math.max(16,chipFollow.x/3-60):W*.233)-poseFromX)*gather;
  const arc=chipFollow?Math.min(H-18,chipFollow.y/3+20):H*(.43+(tweenPlan.golden?.20:.14)*Math.sin(Math.PI*p));
  targetY=poseFromY+(arc-poseFromY)*gather;
  pitch=-(.18+.28*Math.sin(Math.PI*p));
  birdX=targetX;birdY=targetY;
 }else if(mode==='result'&&landStart!==null){
  const landedFor=(performance.now()-landStart)/1000,settle=1-Math.exp(-Math.max(0,landedFor)*4.2);
  const finalX=tweenPlan.golden?W*.5-14:Math.max(16,W*.125);
  birdX=poseFromX+(finalX-poseFromX)*settle;const finalY=tweenPlan.golden?Math.min(H*.16,68):H*.23;birdY=poseFromY+(finalY-poseFromY)*settle;
  pitch=-.45*(1-settle);
  if(tweenPlan.golden&&landedFor>.55&&landedFor<2.4){const loop=(landedFor-.55)/1.85;birdX+=Math.sin(loop*Math.PI*2)*W*.045;birdY-=Math.sin(loop*Math.PI*2)*H*.055;}
 }else if(mode==='play'&&motion){
  if(enter<2){const gather=1-Math.exp(-enter*4.2);birdX=poseFromX+(W*.233-poseFromX)*gather;birdY=poseFromY+(H*.42-poseFromY)*gather;}
  else{const settle=1-Math.exp(-(enter-2)*4.2);birdX=W*.233+(Math.max(16,W*.035)-W*.233)*settle;birdY=H*.42+(H*.85-H*.42)*settle;}
 }else{const settle=motion?Motion.out(Math.max(0,Math.min(1,(performance.now()-poseStart)/900))):1;birdX=poseFromX+(targetX-poseFromX)*settle;birdY=poseFromY+(targetY-poseFromY)*settle;}
 const by=birdY+(motion?Math.sin(t*Math.PI*2/(Motion.characterPeriod/1000))*1.5:0);
 ctx.save();ctx.translate(Math.round(birdX),Math.round(by));ctx.rotate(motion?pitch:0);ctx.shadowColor=colors[skin][0];ctx.shadowBlur=tweenPlan.golden&&landStart!==null?8:3;drawBird(ctx,0,0,.82,motion?t:0);ctx.restore();
 if(motion&&journey&&landStart===null&&Math.random()<.10)burst.push({x:birdX-6,y:by+4,vx:-.35,vy:.7,life:65,c:colors[skin][0],feather:true});
 burst=burst.filter(p=>p.life>0);burst.forEach(p=>{const step=frameDt*60;p.x+=p.vx*step;p.y+=p.vy*step;p.vy+=.004*step;p.life-=step;ctx.globalAlpha=Math.min(p.life/30,1);if(p.feather)feather(p.x,p.y,.45,p.c);else rect(p.c,p.x,p.y,1,1);});ctx.globalAlpha=1;
 if(mode!=='home')drawRuler(t);
 }
 function loop(ms){requestAnimationFrame(loop);if(document.hidden)return;const dt=Math.min((ms-last)/1000,.06);if(lowPower&&ms-frame<65)return;frame=ms;last=ms;frameDt=dt;const diff=alt-displayAlt;const progress=Motion.progress(ms-tweenStart,tweenPlan);displayAlt=motion?tweenFrom+(alt-tweenFrom)*(mode==='finish'?Motion.out(Motion.progress(ms-tweenStart,tweenPlan)):Motion.travelProgress(ms-tweenStart,tweenPlan)):alt;if(progress>=1)displayAlt=alt;const cameraP=mode==='result'&&journey?Motion.travelProgress(ms-tweenStart,tweenPlan):Motion.ease(Math.min(1,(ms-cameraStart)/cameraDuration));cameraShift=motion?cameraFrom+(cameraTo-cameraFrom)*cameraP:cameraTo;if(chipFollow&&mode==='result'){const release=landStart===null?1:1-Motion.out(Math.min(1,(ms-landStart)/600));cameraShift+=chipFollow.cameraY/3*release;}speed=diff;draw(motion?ms/1000:0);}
 function setAltitude(m,instant=false,plan=(mode==='finish'?{hold:0,travel:8000,curve:'cubic'}:Motion.plan(30)),elapsed=0){if(instant)zone=Math.floor(m/1000);tweenFrom=displayAlt;tweenStart=performance.now()-elapsed;tweenPlan=plan;alt=m;if(mode==='result'&&!instant){journey=true;landStart=null;poseStart=performance.now()-elapsed;poseFromX=birdX;poseFromY=birdY;cameraFrom=cameraShift;cameraTo=-H*.20;cameraStart=performance.now()-elapsed;cameraDuration=plan.travel;}if(instant||!motion){displayAlt=m;tweenFrom=m;}}
 function land(elapsed=0){if(landStart!==null)return;landStart=performance.now()-Math.max(0,elapsed);poseFromX=birdX;poseFromY=birdY;}
 function celebrate(pts){if(!motion)return;for(let i=0;i<18+pts/3;i++)burst.push({x:W*.5,y:H*.3,vx:(random(i+pts*2)-.5)*1.4,vy:(random(i+pts*3)-.5)*1.4,life:35+random(i+999)*50,c:i%3?'#f3cc7d':'#87dfeb'});const z=Math.floor(alt/1000);if(z>zone&&z>0){zone=z;const el=document.getElementById('zone-name');el.textContent=z>=7?'THE SUMMIT':z>=5?'THE UPPER BLUE':z>=3?'ABOVE THE CLOUDS':'THE OPEN SKY';el.classList.remove('show');void el.offsetWidth;el.classList.add('show');}}
 function setMode(m){if(m!==mode){chipFollow=null;poseFromX=birdX;poseFromY=birdY;poseStart=performance.now();poseDuration=m==='play'?3000:900;poseDelay=0;cameraFrom=cameraShift;cameraTo=m==='result'?-H*.20:0;cameraStart=performance.now();cameraDuration=3000;journey=false;landStart=null;}mode=m;}
 function settings(o){
  if (regionPreference !== (o.sceneryRegion || 'auto')) {
   regionPreference = o.sceneryRegion || 'auto';
   refreshSeason(sceneDate, sceneOverride);
  }
  motion=o.motion!==false&&!matchMedia('(prefers-reduced-motion: reduce)').matches;lowPower=!!o.lowPower;skin=o.skin||'gold';}
 function tier(canvas,pts){const c=canvas.getContext('2d');c.clearRect(0,0,80,80);if(pts===0){c.fillStyle='#7d8ba4';c.fillRect(23,49,33,4);c.fillRect(27,53,25,4);c.fillStyle='#b0bfd1';c.fillRect(39,22,4,28);c.fillRect(34,26,4,15);c.fillRect(43,26,4,12);c.fillRect(30,30,4,7);return;}const color=pts===100?['#f8d985','#df9b68','#fff0bc']:pts>=85?['#9d7bff','#7952b2','#e4cfff']:pts>=60?['#f18a8c','#c25177','#ffd4b0']:pts>=30?['#4de3ff','#467fc0','#d5eaff']:pts>0?['#8fa3c4','#687686','#e0e5eb']:['#7a8ba5','#55617d','#b0bbca'];if(pts>=60){c.save();c.fillStyle=color[1];c.fillRect(9,29,12,5);c.fillRect(15,34,12,5);c.fillRect(21,39,12,5);c.fillRect(49,34,12,5);c.fillRect(55,29,12,5);c.fillRect(61,24,7,5);c.restore();}drawBird(c,40,42,2,0,color,pts>=85?3:0);}
 new ResizeObserver(resize).observe(canvas);resize();requestAnimationFrame(loop);
 function preview(canvas,skin){const c=canvas.getContext('2d');c.clearRect(0,0,80,80);drawBird(c,40,42,2,0,colors[skin]);}
 return {resetFlight,followChip:follow=>{chipFollow=follow;},setAltitude,setMode,land,celebrate,settings,tier,preview,getAltitude:()=>displayAlt};
})();
