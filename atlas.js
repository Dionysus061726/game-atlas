const originById = new Map();
for (const origin of studioOrigins) {
  for (const id of origin.ids) originById.set(id,origin);
}
const extras = new Map(platformGames.map(g=>[g.id,g]));
const games = [...catalog,...platformGames.filter(g=>typeof g.id==='string')].map(g => {
  const plays = [...(extras.get(g.id)?.plays || [])];
  if (typeof g.id==='number') plays.unshift({platform:'Steam',minutes:g.minutes});
  const minutes = plays.some(p=>p.minutes!=null) ? plays.reduce((sum,p)=>sum+(p.minutes??0),0) : null;
  const lower = plays.some(p=>p.lower || p.minutes==null);
  const platforms = plays.map(p=>p.platform).join(' / ');
  const origin = originById.get(g.id) || (g.location && {basis:'据点',note:'地点来自手动补录。'});
  const stops = (origin?.locations || []).map(name => {
    const [country,lat,lon,alias] = atlasPlaces[name];
    const city = origin.basis === '国家' ? '' : name;
    return {city,country,lat,lon,search:[name,country,alias].join(' ').toLowerCase()};
  });
  if (g.location) {
    const {city,country}=g.location;
    stops.push({...g.location,search:[city,country,atlasPlaces[city]?.[3]].join(' ').toLowerCase()});
  }
  return {...g,studio:g.studio || origin?.studio || '',origin,stops,plays,minutes,lower,platforms};
}).sort((a,b)=>(b.minutes??-1)-(a.minutes??-1));
const el = selector => document.querySelector(selector);
const two = n => String(n).padStart(2,'0');
const format = n => n.toLocaleString('zh-CN');
const duration = (m,lower=false) => m==null ? '时长未知' : (lower?'至少 ':'')+
  (m >= 60 ? format(Math.floor(m/60))+' 小时 ' : '') + m%60+' 分钟';
const sumTime = list => duration(list.some(g=>g.minutes!=null) ?
  list.reduce((sum,g)=>sum+(g.minutes??0),0) : null, list.some(g=>g.lower));
const playTimes = g => g.plays.map(p=>p.platform+' '+duration(p.minutes,p.lower)).join('　·　');
const total = sumTime(games);
const dialog = el('#game-dialog');
const studioDialog = el('#studio-dialog');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const ratings = makeRatings(reduceMotion);
const ratingId = new URLSearchParams(location.search).get('rating');
const initialIndex = games.findIndex(g=>String(g.id)===ratingId);
const globe = makeGlobe(el('canvas'),el('#marker'),games[Math.max(0,initialIndex)].stops[0] || {lat:32,lon:115});
let selected = -1;
let selectedStop = 0;

const labels = {总部:'总部参考',据点:'工作室据点',研发:'开发团队',协作:'多地协作',起源:'项目起源',国家:'国家或地区',未确认:'地点待核实'};
function showStop(index) {
  selectedStop = index;
  const g = games[selected];
  const point = g.stops[index];
  const name = point?.city || point?.country || '地点待核实';
  const marker = el('#marker');
  marker.classList.toggle('approximate', !point?.city);
  marker.classList.toggle('wide-name', name.length > 6);
  el('#city').textContent = name;
  el('#country').textContent = point?.city ? point.country : '';
  el('#more-places').textContent = g.stops.length > 1 ? '+'+(g.stops.length-1) : '';
  el('.place').setAttribute('aria-label', name+'，查看工作室所在地与来源');
  el('.place').title = (labels[g.origin?.basis] || '地点待核实')+' · 点击查看详情';
  if (point?.city) {
    const {lat,lon} = point;
    el('#coordinates').textContent = Math.abs(lat).toFixed(2)+'°'+(lat<0?'S':'N')+' · '+
      Math.abs(lon).toFixed(2)+'°'+(lon<0?'W':'E');
  } else {
    el('#coordinates').textContent = point ? '仅确认国家或地区' : '尚无可靠的地理信息';
  }
  globe.focus(point);
}

el('.place').onclick = () => {
  const g = games[selected];
  const origin = g.origin;
  el('#studio-basis').textContent = '工作室所在地　/　'+(labels[origin?.basis] || '地点待核实');
  el('#studio-title').textContent = g.studio || '工作室未知';
  el('#studio-game').textContent = g.title;
  el('#studio-note').textContent = origin?.note || (origin?.basis === '总部'
    ? '采用厂商总部所在城市，具体项目的开发地点可能有所不同。'
    : origin?.basis === '国家' ? '目前只确认到国家或地区，地图不标注具体城市。'
    : origin ? '采用工作室的公开据点，坐标指向城市中心附近。' : '尚未收录这款游戏的工作室地点。');
  const stops = el('#studio-stops');
  stops.replaceChildren();
  g.stops.forEach((p,i) => {
    const label = [p.city,p.country].filter(Boolean).join(' · ');
    const option = document.createElement(g.stops.length > 1 ? 'button' : 'strong');
    option.textContent = label;
    if (g.stops.length > 1) {
      option.setAttribute('aria-pressed',String(i===selectedStop));
      option.title = '前往'+p.city;
      option.onclick = () => { studioDialog.close(); showStop(i); };
    }
    stops.append(option);
  });
  const links = el('#studio-sources');
  links.replaceChildren();
  for (const url of origin?.sources || []) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = new URL(url).hostname.replace(/^www\./,'')+' ↗';
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    links.append(link);
  }
  studioDialog.showModal();
};
el('#studio-close').onclick = () => studioDialog.close();

function poster(g) {
  const image = new Image();
  image.alt = '';
  image.loading = 'lazy';
  const fallback = document.createElement('span');
  fallback.className = 'cover-art';
  fallback.textContent = g.title;
  image.onerror = () => image.replaceWith(fallback);
  if (!g.poster) return fallback;
  image.src = 'assets/'+g.id+'-library_600x900.'+g.poster;
  return image;
}

// Four covers at a time. Keep the current group stable when clicking its covers.
function showCovers(i) {
  const nav = el('nav');
  const first = i - i%4;
  if (nav.dataset.start !== String(first)) {
    nav.replaceChildren();
    nav.dataset.start = first;
    games.slice(first,first+4).forEach((g,j) => {
      const button = document.createElement('button');
      button.title = g.title+' · '+duration(g.minutes,g.lower);
      button.setAttribute('aria-label',g.title);
      button.append(poster(g));
      button.onclick = () => select(first+j);
      nav.append(button);
    });
  }
  Array.from(nav.children).forEach((b,j) => {
    if (first+j===i) b.setAttribute('aria-current','true');
    else b.removeAttribute('aria-current');
  });
}

function showArt(g) {
  const skies = el('#skies');
  if (!g.hero) {
    skies.replaceChildren();
    return;
  }
  const image = new Image();
  image.alt = '';
  image.className = 'sky';
  image.onload = () => {
    if (games[selected] !== g) return;
    const previous = skies.lastElementChild;
    skies.replaceChildren(...(previous ? [previous,image] : [image]));
    image.getBoundingClientRect();
    image.classList.add('active');
    previous?.classList.remove('active');
    if (previous) setTimeout(() => previous.remove(),700);
  };
  image.onerror = () => { if (games[selected] === g) skies.replaceChildren(); };
  image.src = 'assets/'+g.id+'-library_hero.'+g.hero;
}

function metric(selector, value) {
  el(selector).classList.toggle('blank', value == null);
  el(selector).textContent = value ?? '—';
}

function select(index, stopIndex=0) {
  const i = (index + games.length) % games.length;
  if (i === selected) {
    if (stopIndex !== selectedStop) showStop(stopIndex);
    ratings.show(games[i]);
    return;
  }
  const initial = selected < 0;
  selected = i;
  const g = games[i];
  const review = reviews[g.id] || {};
  showCovers(i);
  showArt(g);
  globe.setGamePalette(gamePalettes[g.id]);
  const english = g.en && g.en !== g.title;
  el('#english').textContent = english ? g.en : g.platforms;
  const title = el('h1');
  title.textContent = g.title;
  const size = Array.from(g.title).reduce((n,c) => n + (c.charCodeAt(0)>255 ? 1 : .57),0);
  title.className = size > 18 ? 'long' : size > 7 ? 'medium' : '';
  el('#meta').textContent = [g.studio,g.year,english ? g.platforms : ''].filter(Boolean).join('　·　');
  const hours = el('#hours');
  hours.textContent = g.minutes==null ? '—' : (g.lower?'≥':'')+format(Math.floor(g.minutes/60));
  if (g.minutes!=null) hours.append(Object.assign(document.createElement('small'),{textContent:' h '}),
    two(g.minutes%60), Object.assign(document.createElement('small'),{textContent:' min'}));
  hours.setAttribute('aria-label',playTimes(g));
  hours.title = playTimes(g);
  ratings.show(g);
  metric('#rank',review.rank == null ? null : '#'+two(review.rank));
  el('blockquote').textContent = review.note || '';
  el('#current').textContent = two(i+1);
  showStop(stopIndex);
  if (!initial && !reduceMotion.matches) {
    el('article').animate([{opacity:.2,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'ease-out'});
  }
}

el('#summary').textContent = games.length+' 款游戏';
el('#summary').title = total;
el('#library-summary').textContent = '按游玩时长排序　·　共 '+total;
el('#total').textContent = two(games.length);
el('#prev').onclick = () => select(selected-1);
el('#next').onclick = () => select(selected+1);
document.addEventListener('keydown',event => {
  if (dialog.open || studioDialog.open || el('#rating-dialog').open || !el('#explorer').hidden || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === 'ArrowLeft') select(selected-1);
  if (event.key === 'ArrowRight') select(selected+1);
});

function filterLibrary() {
  const query = el('#game-dialog input').value.trim().toLowerCase();
  const results = el('#results');
  results.replaceChildren();
  games.forEach((g,i) => {
    const stop = query ? g.stops.findIndex(p => p.search.includes(query)) : -1;
    if (stop < 0 && ![g.title,g.en,g.studio,g.id,g.platforms].join(' ').toLowerCase().includes(query)) return;
    const row = document.createElement('button');
    const text = document.createElement('span');
    text.textContent = g.title;
    const sub = document.createElement('small');
    const locations = g.stops.map(p => p.city || p.country).join(' / ');
    sub.textContent = playTimes(g)+'　·　'+(locations || '地点待核实');
    text.append(sub);
    row.append(poster(g),text);
    if (i===selected) row.setAttribute('aria-current','true');
    row.onclick = () => {
      dialog.close();
      if (el('#explorer').hidden) select(i,Math.max(0,stop));
      else openFromWorld(i,Math.max(0,stop));
    };
    results.append(row);
  });
  const count = results.childElementCount;
  el('#matches').textContent = count+' 款';
  if (!count) results.textContent = '没有找到匹配的游戏';
  results.scrollTop = 0;
}
el('#library').onclick = () => {
  el('#game-dialog input').value = '';
  dialog.showModal();
  filterLibrary();
  el('#game-dialog input').focus();
  el('#results [aria-current]')?.scrollIntoView({block:'nearest'});
};
el('#game-dialog input').oninput = filterLibrary;
el('#close').onclick = () => dialog.close();
el('#expand').hidden = !document.fullscreenEnabled;
el('#expand').onclick = () => document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
document.onfullscreenchange = () => {
  const btn = el('#expand');
  btn.title = document.fullscreenElement ? '退出全屏' : '进入全屏';
  btn.setAttribute('aria-label', btn.title);
  el('#expand path').setAttribute('d',document.fullscreenElement ?
    'M9 3v6H3m12-6v6h6m-6 12v-6h6M9 21v-6H3' : 'M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6');
};
select(Math.max(0,initialIndex));
