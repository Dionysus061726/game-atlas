// A city owns references to games, never copies of their hours or reviews.
const regions = {
  亚洲: ['日本','韩国','中国','中国台湾'],
  欧洲: ['法国','英国','波兰','爱沙尼亚','奥地利','西班牙','马耳他','乌克兰','丹麦','德国','比利时','荷兰','瑞典','捷克','立陶宛','俄罗斯','保加利亚','芬兰'],
  北美洲: ['美国','加拿大'],
  南美洲: ['巴西'],
  大洋洲: ['澳大利亚']
};
const cities = new Map();
games.forEach((g,gameIndex) => {
  g.stops.forEach((p,stopIndex) => {
    const key = p.city || p.country;
    if (!cities.has(key)) {
      const region = Object.keys(regions).find(r => regions[r].includes(p.country));
      cities.set(key,{...p,key,region,entries:[]});
    }
    const place = cities.get(key);
    if (!place.entries.some(e=>e.gameIndex===gameIndex)) {
      place.entries.push({gameIndex,stopIndex,g});
    }
  });
});
const bySize = (a,b) => b.entries.length-a.entries.length || a.key.localeCompare(b.key,'zh-CN');
const places = [...cities.values()].sort((a,b) => Number(!a.city)-Number(!b.city) || bySize(a,b));
const orb = el('#orb'), sphere = el('.world'), explorer = el('#explorer');
const queryBox = el('#city-query'), regionBox = el('#continent');
const resetView = () => ({lat:32,lon:111});
let visiblePlaces = places, activePlace = null, lastProjection;

function visitButton(name,action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = name;
  button.onclick = action;
  return button;
}
function tag(name,value) {
  const part = document.createElement(name);
  part.textContent = value;
  return part;
}

for (const p of places) {
  p.searchText = [p.search,...p.entries.map(({g})=>[g.title,g.en,g.studio].join(' '))].join(' ').toLowerCase();
  if (!p.city) continue;
  const pin = visitButton('',() => openCity(p));
  pin.className = 'map-pin';
  pin.setAttribute('aria-label',p.city+'，'+p.entries.length+' 款游戏');
  pin.style.setProperty('--pin-size',Math.min(13,6+Math.sqrt(p.entries.length)*1.7)+'px');
  pin.append(tag('span',p.city));
  pin.hidden = true;
  el('#pins').append(pin);
  p.pin = pin;
}
const citiesTotal = places.filter(p=>p.city).length;
el('#world-totals').textContent = citiesTotal+' 座城市　·　'+
  new Set(places.map(p=>p.country)).size+' 个国家和地区';
for (const region of Object.keys(regions)) regionBox.add(new Option(region,region));

// Keep city positions accurate. Cull labels first, then let neighboring
// markers share a single hit area when they project onto the same pixels.
function drawPins(project,w,h,zoom) {
  lastProjection = [project,w,h,zoom];
  el('#minus').disabled = zoom <= 1;
  el('#plus').disabled = zoom >= 5;
  const points = [];
  for (const p of places) {
    if (!p.pin) continue;
    const pos = visiblePlaces.includes(p) && project(p);
    const show = pos && pos.x > 5 && pos.y > 5 && pos.x < w-5 && pos.y < h-5;
    if (p.pin.hidden !== !show) p.pin.hidden = !show;
    if (show) points.push({...pos,p});
  }
  points.sort((a,b) => Number(b.p===activePlace)-Number(a.p===activePlace));
  const markers = [], labels = [];
  for (const {p,x,y} of points) {
    const pin = p.pin;
    pin.style.transform = 'translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,0)';
    pin.classList.toggle('chosen',p===activePlace);
    const close = markers.some(m=>Math.hypot(m.x-x,m.y-y)<16);
    pin.classList.toggle('near',close);
    if (!close) markers.push({x,y});
    const width = p.city.length*13+15;
    let side = '';
    if (!close && (labels.length < (w<500 ? 7 : 13) || p===activePlace)) {
      for (const dir of [1,-1]) {
        const x1 = dir===1 ? x+10 : x-10-width, x2 = x1+width;
        if (x1<2 || x2>w-2 || y<13 || y>h-13) continue;
        if (labels.some(l=>Math.abs(y-l.y)<26 && x1<l.x2+5 && x2>l.x1-5)) continue;
        if (p!==activePlace && points.some(other=>other.p!==p && Math.abs(y-other.y)<14 &&
            other.x>x1-6 && other.x<x2+6 && Math.abs(other.x-x)>14)) continue;
        labels.push({x1,x2,y});
        side = dir===1 ? 'east' : 'west';
        break;
      }
    }
    const direction = side || (x+width+12>w ? 'hover-west' : 'hover-east');
    if (pin.dataset.side !== direction) pin.dataset.side = direction;
  }
}

function filterPlaces(move=true) {
  const term = queryBox.value.trim().toLowerCase();
  const region = regionBox.value;
  visiblePlaces = places.filter(p=>(!region || p.region===region) && p.searchText.includes(term));
  const count = visiblePlaces.filter(p=>p.city).length;
  const countryOnly = visiblePlaces.filter(p=>!p.city).reduce((n,p)=>n+p.entries.length,0);
  const summary = el('#place-count');
  summary.textContent = count+' 座城市';
  const list = el('#places');
  if (countryOnly) {
    const jump = visitButton(countryOnly+' 款仅定位到国家 ↓',()=>{
      list.children[count].focus({preventScroll:true});
      list.scrollTop = list.scrollHeight;
    });
    summary.append('　·　',jump);
  }
  list.replaceChildren();
  for (const p of visiblePlaces) {
    const row = visitButton('',()=>openCity(p));
    row.append(tag('span',p.key),tag('small',p.city ? p.country : '仅定位到国家'),tag('b',p.entries.length));
    row.onpointerenter = () => p.pin?.classList.add('highlight');
    row.onpointerleave = () => p.pin?.classList.remove('highlight');
    list.append(row);
  }
  list.scrollTop = 0;
  if (!list.childElementCount) list.append(tag('p','没有匹配地点，试试其他名称或大洲。'));
  if (lastProjection) drawPins(...lastProjection);
  if (move && visiblePlaces.length) {
    const destination = visiblePlaces[0];
    globe.focus(term || region ? destination : resetView(), !term);
  }
}

function nearby(p,other) {
  const dy = p.lat-other.lat;
  const dx = (p.lon-other.lon)*Math.cos((p.lat+other.lat)*Math.PI/360);
  return Math.hypot(dx,dy);
}

function openCity(p) {
  activePlace = p;
  p.pin?.classList.remove('highlight');
  el('#all-cities').hidden = true;
  el('#city-details').hidden = false;
  el('#city-heading').textContent = p.key;
  el('#city-stats').textContent = [p.city ? p.country : '仅定位到国家',p.entries.length+' 款游戏',
    sumTime(p.entries.map(e=>e.g))].join('　·　');
  const neighbors = el('#neighbors');
  neighbors.replaceChildren();
  if (p.city) {
    const around = places.filter(c=>c.city && c!==p && nearby(p,c)<4).sort((a,b)=>nearby(p,a)-nearby(p,b));
    if (around.length) {
      neighbors.append(tag('small','附近'));
      for (const c of around) neighbors.append(visitButton(c.key,()=>{
        if (!visiblePlaces.includes(c)) {
          queryBox.value = regionBox.value = '';
          filterPlaces(false);
        }
        openCity(c);
      }));
    }
  }
  const list = el('#city-games');
  list.replaceChildren();
  for (const {g,gameIndex,stopIndex} of p.entries) {
    const row = visitButton('',()=>openFromWorld(gameIndex,stopIndex));
    const copy = tag('span',g.title);
    copy.append(tag('small',g.studio),tag('small',duration(g.minutes,g.lower)));
    row.append(poster(g),copy,tag('i','›'));
    list.append(row);
  }
  list.scrollTop = 0;
  globe.focus(p);
  if (lastProjection) drawPins(...lastProjection);
  el('#back-to-cities').focus({preventScroll:true});
}

function cityList() {
  activePlace = null;
  el('#city-details').hidden = true;
  el('#all-cities').hidden = false;
  if (lastProjection) drawPins(...lastProjection);
}
function restoreWorld() {
  cityList();
  queryBox.value = regionBox.value = '';
  filterPlaces(false);
  globe.focus(resetView(),true);
}
function setWorld(open) {
  if (open === !explorer.hidden) return;
  el('#atlas').classList.toggle('in-world',open);
  explorer.hidden = !open;
  el('#explore span').textContent = open ? '返回游戏' : '世界足迹';
  el('#explore').setAttribute('aria-expanded',String(open));
  const stop = games[selected].stops[selectedStop];
  if (open) {
    orb.prepend(sphere);
    cityList();
    queryBox.value = regionBox.value = '';
    filterPlaces(false);
    globe.setView(drawPins,stop || resetView());
  } else {
    lastProjection = null;
    el('#atlas').insertBefore(sphere,el('footer'));
    globe.setView(null,stop);
    el('#explore').focus({preventScroll:true});
  }
}
function worldMode(open) {
  setWorld(open);
  const url = new URL(location.href);
  url.hash = open ? 'world' : '';
  history.replaceState(null,'',url);
}
function openFromWorld(i,stop) {
  select(i,stop);
  worldMode(false);
}
el('#explore').onclick = () => worldMode(explorer.hidden);
el('#back-to-cities').onclick = cityList;
el('#home').onclick = restoreWorld;
el('#minus').onclick = () => globe.magnify(1/1.45);
el('#plus').onclick = () => globe.magnify(1.45);
queryBox.oninput = regionBox.onchange = () => filterPlaces();
orb.onwheel = event => {
  event.preventDefault();
  globe.magnify(Math.exp(-Math.sign(event.deltaY)*.19));
};
let drag = null;
orb.onpointerdown = event => {
  if (!event.isPrimary || event.button!==0) return;
  drag = {x:event.clientX,y:event.clientY,id:event.pointerId,moved:false};
};
orb.onpointermove = event => {
  if (event.pointerId!==drag?.id || !event.buttons) return;
  const dx = event.clientX-drag.x, dy = event.clientY-drag.y;
  if (!drag.moved && Math.hypot(dx,dy)<4) return;
  if (!drag.moved) {
    orb.setPointerCapture(drag.id);
    drag.moved = true;
  }
  globe.turn(dx,dy);
  drag.x = event.clientX;
  drag.y = event.clientY;
};
orb.onpointerup = orb.onpointercancel = event => { if (drag?.id===event.pointerId) drag=null; };
orb.onkeydown = event => {
  const moves = {ArrowLeft:[48,0],ArrowRight:[-48,0],ArrowUp:[0,48],ArrowDown:[0,-48]};
  if (moves[event.key]) {
    event.preventDefault();
    globe.turn(...moves[event.key]);
  }
  if (['+','='].includes(event.key)) globe.magnify(1.45);
  if (event.key==='-') globe.magnify(1/1.45);
};
window.addEventListener('keydown',event=>{
  if (explorer.hidden || dialog.open || studioDialog.open || event.key!=='Escape' || event.target===queryBox) return;
  if (activePlace) cityList();
  else worldMode(false);
});
window.addEventListener('hashchange',()=>setWorld(location.hash==='#world'));
setWorld(location.hash==='#world');
