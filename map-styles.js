// Optional art comparison. Build each map once per selection, never per frame.
function previewMaps(preset, source, setMap) {
  const styles = [
    ['game','随游戏','使用当前游戏的海洋、陆地、海岸与大气配色'],
    ['ember','篝火','以游玩时长点亮工作室所在城市',[1,.65,.33]],
    ['holo','全息','扫描线、发光的海岸与点阵陆地',[.24,.82,1]],
    ['pixel','像素','像素海岸、森林和山脉',[.63,.95,1]],
    ['original','原版','青绿地球']
  ];
  const css = document.createElement('link');
  css.rel='stylesheet';
  css.href='map-styles.css?v=2';
  document.head.append(css);
  const picker = document.createElement('div');
  picker.id='map-styles';
  picker.setAttribute('role','group');
  picker.setAttribute('aria-label','地球底图预览');
  document.querySelector('#explore').before(picker);
  const {w,h,data,distance} = source;
  const layer = document.createElement('canvas');
  layer.width=w;
  layer.height=h;
  const ctx=layer.getContext('2d',{willReadFrequently:true});
  let texture;

  function draw(style) {
    const [id,,,air] = style;
    document.querySelector('#atlas').dataset.map=id;
    for (const button of picker.children) button.setAttribute('aria-pressed',String(button.value===id));
    if (id==='original'||id==='game') return setMap(data,undefined,id==='game');
    if (id==='pixel') pixelWorld(ctx,w,h,distance,data);
    else {
      texture ??= ctx.createImageData(w,h);
      stylizeLand(texture.data,source,id==='ember');
      if (id==='holo') return setMap(texture.data,air);
      ctx.putImageData(texture,0,0);
      studioFires(ctx,w,h);
    }
    setMap(ctx.getImageData(0,0,w,h).data,air);
  }
  for (const style of styles) {
    const button=document.createElement('button');
    [button.value, button.textContent, button.title]=style;
    button.onclick=()=>{
      if (button.getAttribute('aria-pressed')==='true') return;
      draw(style);
      if (location.protocol!=='file:') {
        const url = new URL(location.href);
        url.searchParams.set('maps',button.value);
        history.replaceState(null,'',url);
      }
    };
    picker.append(button);
  }
  draw(styles.find(([id])=>id===preset) || styles[0]);
}

// The same land mask is used for all styles so locations stay registered.
function stylizeLand(out,{w,h,data,distance},ember) {
  for (let y=0;y<h;y++) {
    const scan=y%4===0 ? 12 : 0;
    for (let x=0;x<w;x++) {
      const i=y*w+x, k=i*4, d=distance[i];
      const coast = !d && data[k]===193;
      const ink = Math.max(0,data[k+1]-65);
      const grain = ((x*17+y*53+x*y*3)&7)-3;
      const grid = (x%150===0 || y%150===0) ? 1 : 0;
      out[k+3]=255;
      if (ember) {
        // Near-shore contour lines are amber on a cold, dark sea.
        const edge = d===6 || d===14 || d===26 ? 15 : 0;
        const sea = (30-d)*.65+edge+grid*6;
        const rock = Math.floor(ink/10)*3 + ink*.46 + grain + grid*7;
        out[k]   = coast ? 175 : d ? 8+sea : 33+rock;
        out[k+1] = coast ? 123 : d ? 10+sea*.6 : 29+rock*.79;
        out[k+2] = coast ?  62 : d ? 20+sea*.3 : 43+rock*.59;
      } else {
        const dot = x%5<2 && y%5<2 ? 1 : 0;
        const gridLight = grid*27 + (x%50===0 || y%50===0 ? 10 : 0);
        const line = (x%150<2 && y%150<12) || (y%150<2 && x%150<12);
        const glow = (30-d)*1.2 + gridLight + (line ? 58 : 0);
        const hue = Math.abs((x%1200)-600)/600;
        const violet = hue*hue*(3-2*hue);
        out[k]   = coast ? 105 : d ? 4+glow*.35 : 16+violet*46+dot*(20+violet*60);
        out[k+1] = coast ? 245 : d ? 10+glow*.73 : 44+ink*.5+dot*126+gridLight-scan;
        out[k+2] = coast ? 255 : d ? 32+glow*1.4 : 112+ink+dot*138+gridLight-scan;
      }
    }
  }
}

function studioFires(ctx,w,h) {
  for (const p of places) {
    if (!p.city) continue;
    const hours=p.entries.reduce((n,{g})=>n+(g.minutes||0),0)/60;
    const power=Math.min(1,Math.log1p(hours)/Math.log(4501));
    const r=16+power*48;
    ctx.save();
    ctx.translate((p.lon+180)/360*w,(90-p.lat)/180*h);
    ctx.scale(1/Math.max(.35,Math.cos(p.lat*Math.PI/180)),1);
    ctx.globalCompositeOperation='screen';
    ctx.globalAlpha=.35+.55*power;
    const glow=ctx.createRadialGradient(0,0,0,0,0,r);
    glow.addColorStop(0,'#fff3ac');
    glow.addColorStop(.08,'#ffae41ed');
    glow.addColorStop(.32,'#fd58194d');
    glow.addColorStop(1,'#e94c0b00');
    ctx.fillStyle=glow;
    ctx.fillRect(-r,-r,2*r,2*r);
    // A fixed spiral keeps the embers in place when switching themes.
    for (let n=1;n<12+power*35;n++) {
      const a=n*2.4+p.lon, radius=.016*r*n;
      ctx.fillStyle=n%3 ? '#ff963fc9' : '#ffe39b';
      ctx.fillRect(Math.sin(a)*radius,Math.cos(a)*radius,1.5,1.5);
    }
    ctx.fillStyle='#fff5bc';
    ctx.beginPath();
    ctx.arc(0,0,1.5+power*2.5,0,Math.PI*2);
    ctx.fill();
    ctx.restore();
  }
}

function pixelWorld(ctx,w,h,mask,data) {
  const tile=6;
  const land=(x,y)=>mask[y*w+x]===0;
  const tree=['..1..','.121.','12221','.131.','13331','..4..'];
  const peak=['...1...','..151..','.15521.','.12421.','1244421','1111111'];
  const colors=['','#173e49','#72b979','#2b865d','#85735a','#f4efc8'];
  const sprites=[];
  for (let y=3;y<h;y+=tile) for (let x=3;x<w;x+=tile) {
    const at=y*w+x, d=mask[at];
    const seed=((x*107+y*353+x*y*29)>>>0)%991;
    if (d) {
      ctx.fillStyle=d<=10 ? '#36b6b7' : d<=22 ? '#1c899f' : '#124e80';
      ctx.fillRect(x-3,y-3,tile,tile);
      if (seed<22) {
        ctx.fillStyle='#7bdedd9c';
        ctx.fillRect(x-3,y,4,1.5);
        ctx.fillRect(x+1,y-1.5,2,1.5);
      }
      continue;
    }
    const coast = !land(x-tile,y)||!land(x+tile,y)||!land(x,y-tile)||!land(x,y+tile);
    const high=data[at*4+1]>120;
    ctx.fillStyle=coast ? '#ead391' : high ? '#99bc78' : seed<350 ? '#40976b' : '#5cac70';
    ctx.fillRect(x-3,y-3,tile,tile);
    if (!coast && seed<83) sprites.push([x,y,high ? peak : tree]);
  }
  for (const [x,y,icon] of sprites) {
    for (let j=0;j<icon.length;j++) for (let i=0;i<icon[j].length;i++) {
      const c=icon[j][i];
      if (c==='.') continue;
      ctx.fillStyle=colors[c];
      ctx.fillRect(x+2*i-icon[j].length,y+2*j-10,2,2);
    }
  }
}
