function makeRatings(reduceMotion) {
  const axes = [
    ['gameplay','核心玩法'], ['polish','完成度'], ['depth','系统深度'],
    ['art','视听美术'], ['originality','体系独创性']
  ];
  const dialog = el('#rating-dialog'), chart = el('#radar'), overall = el('#overall');
  const scaleButtons = dialog.querySelectorAll('[data-scale]');
  const fullRadius = 84, infinityRadius = 107;
  const riseMs = 1600, holdMs = 600, burstMs = 500;
  let game, saved, scale=100, growthFrame=0;
  const storageKey = () => 'game-atlas:rating:'+game.id;
  const rounded = n => Number(n.toFixed(6));
  const fields = axes.map(([key,name]) => {
    const row = document.createElement('div');
    row.className = 'rating-row';
    row.innerHTML = `<label for="rating-${key}">${name}</label>
      <input id="rating-${key}" type="text" inputmode="decimal" autocomplete="off" placeholder="—">
      <button type="button" aria-label="${name}设为无限" aria-pressed="false">∞</button>`;
    const input = row.querySelector('input'), toggle = row.querySelector('button');
    let previous = null;
    toggle.onclick = () => {
      if (input.value==='∞') input.value = previous==null ? '' : rounded(previous*scale/100);
      else {
        const n = read(input);
        previous = typeof n==='number' ? n*100/scale : null;
        input.value = '∞';
      }
      update();
    };
    el('#dimensions').append(row);
    return {input,toggle,key,reset(){ previous=null; }};
  });

  function read(input) {
    const value = input.value.trim();
    input.setCustomValidity('');
    if (!value) return null;
    if (input!==overall && value==='∞') return value;
    const n=Number(value);
    if (!/^\d+(?:\.\d*)?$/.test(value) || !Number.isFinite(n*5) || (input===overall && n>100)) {
      input.setCustomValidity(input===overall ? '总分请填 0 至 100 的数字。' : '请输入非负数，或点选 ∞。');
      return null;
    }
    return n;
  }
  function update() {
    read(overall);
    const values=fields.map(({input,toggle})=>{
      const value = read(input);
      toggle.setAttribute('aria-pressed',String(value==='∞'));
      input.classList.toggle('exceptional',value==='∞' || value>scale);
      return value;
    });
    drawRadar(chart, values, scale);
  }
  // Animate only the main view. Keep the score data and accessible label final.
  function growRadar(target, values, base, center, pts) {
    const polygon = target.querySelector('.trace polygon');
    const lines = target.querySelectorAll('.trace line');
    const labels = target.querySelectorAll('.value');
    const vertices = Array.from(target.querySelectorAll('.vertex'), (marker,j)=>{
      const i = Number(marker.dataset.axis);
      return {marker, line:lines[j], label:labels[i], goal:values[i], end:pts[i], delay:i*50};
    });
    if (!vertices.length) return;
    const [cx,cy] = center;
    const start = performance.now();
    function tick(now) {
      const elapsed = reduceMotion.matches ? Infinity : now-start;
      const points = [];
      let done = true;
      for (const {marker,line,label,goal,end,delay} of vertices) {
        const age = Math.max(0,elapsed-delay);
        const t = Math.min(1,age/riseMs);
        const rise = t*t*(3-2*t);
        const unlimited = goal==='∞';
        const release = riseMs+holdMs;
        const arrived = age >= (unlimited ? release : riseMs);
        let progress = rise;
        if (unlimited) {
          // Hold the point and counter on the same ring, then spring just past the tip.
          const u = Math.max(0,Math.min(1,(age-release)/burstMs));
          const s = u-1;
          const burst = 1+s*s*(2.35*s+1.35);
          progress = (fullRadius*rise+(infinityRadius-fullRadius)*burst)/infinityRadius;
          marker.classList.toggle('charging', t===1 && !arrived);
          label.classList.toggle('unlocked',arrived);
          if (u<1) done=false;
        } else if (!arrived) done=false;
        const x = cx+(end[0]-cx)*progress, y = cy+(end[1]-cy)*progress;
        marker.setAttribute('transform',`translate(${x} ${y})`);
        if (polygon) points.push(x+','+y);
        else {
          line.setAttribute('x2',x);
          line.setAttribute('y2',y);
        }
        const precision = Number.isInteger(goal) || unlimited ? 1 : 10;
        const current = (unlimited ? base : goal)*rise;
        const text = String(arrived ? goal : Math.floor(current*precision)/precision);
        if (label.textContent!==text) label.textContent=text;
        marker.classList.toggle('arrived',arrived);
        marker.setAttribute('opacity',Math.min(1,t*6));
      }
      if (polygon) polygon.setAttribute('points',points.join(' '));
      growthFrame = done ? 0 : requestAnimationFrame(tick);
    }
    tick(start);
  }
  function drawRadar(target, values, base) {
    const main = target.id==='main-radar';
    if (main && growthFrame) {
      cancelAnimationFrame(growthFrame);
      growthFrame=0;
    }
    const animate = main && !reduceMotion.matches;
    // Keep empty axes empty. Only close the polygon when all scores exist.
    const center=[180,155], labels=[[180,13],[316,99],[270,271],[90,271],[44,99]];
    const point = (i,r) => {
      const a=i*2*Math.PI/axes.length;
      return [center[0]+r*Math.sin(a),center[1]-r*Math.cos(a)];
    };
    const line = ([x,y],[a,b]) => `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}"/>`;
    const polygon = pts => `<polygon points="${pts.join(' ')}"/>`;
    const pts=values.map((v,i)=>point(i,v==='∞' ? infinityRadius : fullRadius*Math.min(1.22,v/base)));
    const tint = target.id+'-fill';
    let svg = `<defs><linearGradient id="${tint}" x1="0" y1="1" x2=".6" y2="0">
      <stop stop-color="#299fae" stop-opacity=".68"/>
      <stop offset=".48" stop-color="#72e5cd" stop-opacity=".39"/>
      <stop offset="1" stop-color="#ffc166" stop-opacity=".76"/>
    </linearGradient></defs>`;
    svg += '<g class="grid">'+[.25,.5,.75,1].map(f=>polygon(axes.map((_,i)=>point(i,f*fullRadius)))).join('')+
      axes.map((_,i)=>line(center,point(i,fullRadius))).join('')+'</g>';
    if (animate) svg+=`<g class="waves" transform="translate(${center})">
      <circle class="ripple" r="108"/><circle class="ripple" r="90"/>
    </g>`;
    svg += `<g class="trace" fill="url(#${tint})">`;
    if (values.every(v=>v!=null)) svg+=polygon(pts);
    else values.forEach((v,i)=>{ if (v!=null) svg+=line(center,pts[i]); });
    svg+='</g>';
    values.forEach((v,i)=>{
      const [x,y]=labels[i], [a,b]=pts[i], special = v==='∞' || v>base;
      if (v!=null) {
        svg+=`<g class="vertex" data-axis="${i}" transform="translate(${a} ${b})" style="--delay:${-i*1.15}s;--hold:${holdMs}ms">`;
        if (animate && v!=='∞') svg+='<circle class="ripple" r="19"/>';
        if (v==='∞') svg+='<circle class="halo" r="9"/>';
        svg+=`<circle r="${special?5:3.5}"/>`;
        if (special) svg+='<path class="glint" d="M0-14Q1-1 14 0Q1 1 0 14Q-1 1-14 0Q-1-1 0-14"/>';
        svg+='</g>';
        // Leave the flash at the point of impact as the vertex moves outward.
        if (animate && v==='∞') svg+=`<g class="shock" transform="translate(${point(i,fullRadius)})">
          <circle class="ripple" r="32"/><circle class="ripple" r="23"/>
          <path d="M0-22Q2-2 28 0Q2 2 0 22Q-2 2-28 0Q-2-2 0-22"/>
        </g>`;
      }
      svg+=`<text x="${x}" y="${y}">${axes[i][1]}</text>
        <text class="value ${special?'special':''}" x="${x}" y="${y+20}">${v??'—'}</text>`;
    });
    target.innerHTML = svg;
    target.setAttribute('aria-label','五维评分，'+axes.map(([,name],i)=>name+' '+(values[i]??'未评分')).join('，'));
    target.classList.toggle('unrated',values.every(v=>v==null));
    if (animate) growRadar(target,values,base,center,pts);
  }
  function changeScale(next) {
    if (next===scale || !el('#rating-form').reportValidity()) return;
    fields.forEach(({input})=>{
      const n=read(input);
      if (typeof n==='number') input.value=rounded(n*(next/scale));
    });
    scale=next;
    scaleButtons.forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.scale===scale)));
    update();
  }
  scaleButtons.forEach(b=>b.onclick=()=>changeScale(+b.dataset.scale));
  el('#rating-form').oninput=update;
  function show(g) {
    game=g;
    saved = reviews[g.id] || {};
    try {
      const local = JSON.parse(localStorage.getItem(storageKey()));
      if (local) saved = local;
    } catch { /* File previews or private tabs can disable local storage. */ }
    metric('#score',saved.score);
    const values = axes.map(([key])=>{
      const n=saved.dimensions?.[key];
      return n==='∞' || (Number.isFinite(n) && n>=0) ? n : null;
    });
    drawRadar(el('#main-radar'),values,100);
  }
  el('#rating-open').onclick=()=>{
    el('#rating-title').textContent=game.title;
    el('#rating-status').textContent='保存仅在当前浏览器生效。';
    overall.value=saved.score??'';
    fields.forEach(({key,input,reset})=>{
      reset();
      const value = saved.dimensions?.[key];
      input.value = typeof value==='number' ? rounded(value*scale/100) : value??'';
    });
    update();
    dialog.showModal();
  };
  el('#rating-close').onclick=()=>dialog.close();
  el('#rating-form').onsubmit=event=>{
    event.preventDefault();
    const dimensions = {};
    for (const {key,input} of fields) {
      const n=read(input);
      if (n!=null) dimensions[key]=n==='∞' ? n : rounded(n*100/scale);
    }
    const review={score:read(overall),dimensions};
    if (!event.target.reportValidity()) return;
    try {
      localStorage.setItem(storageKey(),JSON.stringify(review));
    } catch {
      el('#rating-status').textContent='无法写入本机，请检查浏览器的存储权限。';
      return;
    }
    show(game);
    dialog.close();
  };
  return {show};
}
