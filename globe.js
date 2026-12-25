// Both layouts share the same texture, camera and orthographic projection.
function makeGlobe(canvas, marker, start) {
  const image = new Image();
  const rad = Math.PI / 180;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let paint, accelerated = false, frame, resizeTimer, renderPins, settle;
  let zoom = 1, draggingFrame = 0;
  let lat = start.lat, lon = start.lon;
  let cx, cy, radius, focusAngle, cssWidth, cssHeight;
  const preset = new URLSearchParams(location.search).get('maps');
  const atlas = document.querySelector('#atlas');
  let followGame = !preset || preset==='game';
  let colors=null, gameColors=null, colorFrame=0;
  const fps = new URLSearchParams(location.search).has('fps') && document.createElement('output');
  if (fps) {
    fps.style.cssText = 'position:fixed;bottom:4px;left:6px;background:#031320dd;color:white;padding:2px 6px;font:12px monospace;pointer-events:none';
    document.body.append(fps);
  }

  function measure() {
    const box = canvas.getBoundingClientRect();
    const point = marker.getBoundingClientRect();
    cssWidth = box.width;
    cssHeight = box.height;
    if (renderPins) {
      cx = cssWidth/2;
      cy = cssHeight/2;
      radius = Math.min(cssWidth,cssHeight)*.444*zoom;
      focusAngle = 0;
      return;
    }
    cx = point.x - box.x;
    radius = Math.max(cssWidth * .79, cssHeight * 1.76);
    cy = radius + cssHeight * .18;
    focusAngle = Math.asin((cy - (point.y - box.y)) / radius);
  }

  function draw(moving) {
    if (!cssWidth || !cssHeight) return;
    const pitch = lat * rad - focusAngle;
    const sin = Math.sin(pitch), cos = Math.cos(pitch);
    if (renderPins) {
      // The forward projection uses the same pitch and longitude as the texture.
      renderPins(({lat:latitude,lon:longitude}) => {
        const phi = latitude * rad, angle = (longitude - lon) * rad;
        const y = Math.sin(phi), z = Math.cos(phi) * Math.cos(angle);
        if (y*sin + z*cos < .012) return null;
        return {x:cx + radius*Math.cos(phi)*Math.sin(angle), y:cy - radius*(y*cos - z*sin)};
      }, cssWidth, cssHeight, zoom);
    }
    if (!paint) return;
    const limit = accelerated ? 3200000 : moving ? 175000 : 1050000;
    const scale = Math.min(devicePixelRatio, Math.sqrt(limit/(cssWidth*cssHeight)));
    const w = Math.round(cssWidth * scale), h = Math.round(cssHeight * scale);
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    paint(w,h,cx*scale,cy*scale,radius*scale,sin,cos,lon,colors);
  }

  function setGamePalette(hex) {
    const swatches = hex?.split(' ') || [];
    gameColors = swatches.length===4 ? swatches.map(s=>s.match(/../g).map(c=>parseInt(c,16)/255)) : null;
    ['sea','land','shore','air'].forEach((role,i)=>{
      atlas.style.setProperty('--game-'+role,swatches[i] ? '#'+swatches[i] : 'transparent');
    });
    atlas.toggleAttribute('data-game-color',followGame && !!gameColors);
    if (!followGame) return;
    cancelAnimationFrame(colorFrame);
    const from = colors;
    if (!paint || !from || !gameColors || reduced.matches) {
      colors = gameColors;
      draw(false);
      return;
    }
    // Use the camera's draw when it is moving. Games sharing a city still fade.
    const start = performance.now();
    function blend(now) {
      const t = reduced.matches ? 1 : Math.min(1,Math.max(0,(now-start)/700));
      const k = t*t*(3-2*t);
      colors = t===1 ? gameColors : from.map((rgb,i)=>
        rgb.map((v,c)=>v+(gameColors[i][c]-v)*k));
      if (!frame && !draggingFrame) draw(t<1);
      colorFrame = t<1 ? requestAnimationFrame(blend) : 0;
    }
    colorFrame=requestAnimationFrame(blend);
  }

  function useSoftware(surface) {
    // A canvas with an existing GL context cannot switch to a 2D context.
    const replacement = canvas.cloneNode(false);
    canvas.replaceWith(replacement);
    canvas = replacement;
    accelerated = false;
    paint = canvasEarth(canvas.getContext('2d'),surface);
    measure();
    draw(false);
  }

  function initRenderer(surface) {
    const gl = canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false,stencil:false});
    if (!gl || gl.getParameter(gl.MAX_TEXTURE_SIZE)<surface.w) return useSoftware(surface);
    try {
      paint = webglEarth(gl,surface);
    } catch (error) {
      console.warn('WebGL unavailable, using Canvas',error);
      return useSoftware(surface);
    }
    accelerated = true;
    canvas.addEventListener('webglcontextlost',()=>useSoftware(atlasSurface(image)),{once:true});
    measure();
    draw(false);
  }
  image.onload = () => {
    const surface = atlasSurface(image);
    initRenderer(surface);
    // Only the optional comparison page loads extra styles and keeps the base texture.
    if (!preset) return;
    const preview = document.createElement('script');
    preview.src = 'map-styles.js?v=2';
    const setup = () => previewMaps(preset,surface,(data,air,gameMode=false)=>{
      cancelAnimationFrame(colorFrame);
      followGame=gameMode;
      colors=followGame ? gameColors : null;
      atlas.toggleAttribute('data-game-color',!!colors);
      paint.setMap(data,air);
      draw(false);
    });
    preview.onload = () => {
      if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',setup,{once:true});
      else setup();
    };
    document.head.append(preview);
  };
  image.src = EARTH_TEXTURE;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => { measure(); draw(false); }, 120);
  });

  function stop() {
    cancelAnimationFrame(frame);
    frame = 0;
    cancelAnimationFrame(draggingFrame);
    draggingFrame = 0;
    clearTimeout(settle);
    settle = 0;
    marker.classList.remove('moving');
  }

  function focus(city, resetZoom=false) {
    const needsDetail = draggingFrame || settle || frame;
    stop();
    const fromZoom = zoom, toZoom = resetZoom ? 1 : zoom;
    if (!city || (lat === city.lat && lon === city.lon && fromZoom===toZoom)) {
      if (!city || needsDetail) draw(false);
      return;
    }
    const fromLat = lat, fromLon = lon;
    const delta = ((city.lon - lon + 540) % 360) - 180;
    const startTime = performance.now();
    let frames = 0;
    const distance = Math.hypot((city.lat-fromLat),delta*Math.cos((city.lat+fromLat)*rad/2));
    const duration = Math.min(renderPins ? 850 : 1150, 310+76*Math.sqrt(distance));
    if (!renderPins) marker.classList.add('moving');
    function step(now) {
      const t = reduced.matches ? 1 : Math.max(0, (now-startTime)/duration);
      if (t >= 1) {
        if (fps && !reduced.matches) {
          fps.textContent = (accelerated ? 'WebGL 2' : 'Canvas 2D')+' · '+Math.round(frames*1000/(now-startTime))+' fps';
        }
        frame = 0;
        lat = city.lat; lon = city.lon;
        if (fromZoom !== toZoom) { zoom = toZoom; measure(); }
        draw(false);
        marker.classList.remove('moving');
        return;
      }
      const smooth = t*t*t*(10+t*(6*t-15));
      lat = fromLat + (city.lat - fromLat)*smooth;
      lon = (fromLon + delta*smooth + 540)%360 - 180;
      if (fromZoom !== toZoom) {
        zoom = fromZoom + (toZoom-fromZoom)*smooth;
        radius = Math.min(cssWidth,cssHeight)*.444*zoom;
      }
      draw(true);
      frames++;
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
  }

  // Request only one lower resolution render per frame while dragging.
  function queueDraw() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (!draggingFrame) draggingFrame = requestAnimationFrame(() => {
      draggingFrame = 0;
      draw(true);
    });
    if (accelerated) return;
    clearTimeout(settle);
    settle = setTimeout(() => { settle = 0; draw(false); },110);
  }

  function setView(pins, point) {
    stop();
    renderPins = pins;
    zoom = 1;
    lat = point?.lat ?? 32;
    lon = point?.lon ?? 115;
    measure();
    draw(false);
  }
  function turn(dx,dy) {
    const speed = 1 / (radius * rad);
    lon = ((lon - dx*speed + 540) % 360 + 360) % 360 - 180;
    lat = Math.min(88,Math.max(-88, lat+dy*speed));
    queueDraw();
  }
  function magnify(factor) {
    zoom = Math.min(5,Math.max(1,zoom*factor));
    measure();
    queueDraw();
  }
  return {focus, setView, turn, magnify, setGamePalette};
}
