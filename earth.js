// Build one equirectangular atlas from the bundled NASA texture. Coast distance
// is measured in texels for the engraving effect, not in geographic units.
function atlasSurface(image) {
  const source = document.createElement('canvas');
  const w = source.width = image.naturalWidth, h = source.height = image.naturalHeight;
  const ctx = source.getContext('2d');
  ctx.drawImage(image,0,0);
  const data = ctx.getImageData(0,0,w,h).data;
  const distance = new Uint8Array(w*h);
  // Reject isolated JPEG noise before tracing coastlines. Reuse the alpha
  // channel for a temporary land mask, then for the game color ramp index.
  for (let i=0; i<distance.length; i++) {
    const k = i*4;
    data[k+3] = data[k+1]*2+data[k+2] > 36 ? 1 : 0;
  }
  const step = 4*w;
  for (let i=0; i<distance.length; i++) {
    const k=i*4+3;
    const land = i<w || i>=distance.length-w ? data[k] :
      data[k-step-4]+data[k-step]+data[k-step+4]+data[k-4]+data[k]+data[k+4]+
      data[k+step-4]+data[k+step]+data[k+step+4]>=4;
    distance[i] = land ? 0 : 30;
  }
  // Two short passes produce the shallow-water bands without a per-frame blur.
  for (let i=w+1; i<distance.length; i++) {
    if (distance[i]) distance[i] = Math.min(30, distance[i-1]+2, distance[i-w]+2, distance[i-w-1]+3);
  }
  for (let i=distance.length-w-2; i>=0; i--) {
    if (distance[i]) distance[i] = Math.min(distance[i],distance[i+1]+2,distance[i+w]+2,distance[i+w+1]+3);
  }
  for (let y=0; y<h; y++) {
    for (let x=0; x<w; x++) {
      const i=y*w+x, k=i*4, d=distance[i];
      const grid = x%150<2 || y%150<2 ? 12 : 0;
      const grain = ((x*37+y*79+x*y*17)&7)-3;
      if (d) {
        const shelf = (30-d)*.95 + (d===10 || d===20 ? 10 : 0);
        data[k] = 6 + shelf*.38 + grid + grain*.4;
        data[k+1] = 24 + shelf + grid + grain;
        data[k+2] = 40 + shelf*1.12 + grid + grain;
        data[k+3] = Math.max(0,grain+grid+shelf*1.4);
      } else {
        const coast = distance[i-1] || distance[i+1] || distance[i-w] || distance[i+w];
        const relief = Math.min(1, Math.max(0,(data[k+2]-18)/53));
        const ink = Math.floor(relief*6)*7 + relief*27 + grain + grid;
        const city = Math.min(1,Math.max(0,(data[k]-42)/78));
        data[k]   = coast ? 193 : 23 + ink*1.13 + city*60;
        data[k+1] = coast ? 178 : 69 + ink*1.14 + city*26;
        data[k+2] = coast ? 132 : 77 + ink*.78;
        data[k+3] = coast ? 255 : 82+ink*1.55+city*50;
      }
    }
  }
  return {data,w,h,distance};
}

// RGB holds the original map. Alpha indexes a small color table shared by
// both renderers, so a game change only requires updating 256 colors.
function earthRamp() {
  const table = new Uint8Array(256*4);
  return ([sea,land,shore]) => {
    for (let i=0;i<256;i++) {
      const depth = Math.min(1,i/80);
      const relief = .6+.53*Math.min(1,Math.max(0,(i-80)/120));
      const light = Math.max(0,(i-161)/94);
      for (let c=0;c<3;c++) {
        const ground = sea[c]*(1-depth)+land[c]*depth*relief;
        table[i*4+c] = Math.min(255,Math.round(255*(ground*(1-light)+shore[c]*light)));
      }
      table[i*4+3]=255;
    }
    return table;
  };
}

function webglEarth(gl, surface) {
  const program = gl.createProgram();
  function attach(type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `#version 300 es
    void main() {
      vec2 p = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
      gl_Position = vec4(p, 0., 1.);
    }`);
  attach(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    uniform sampler2D atlas;
    uniform sampler2D ramp;
    uniform bool themed;
    uniform vec4 disc;
    uniform vec3 camera;
    uniform vec3 air;
    out vec4 color;
    void main() {
      vec2 p = (gl_FragCoord.xy - disc.xy) / disc.z;
      float d = 1. - dot(p,p);
      if (d < 0.) {
        float a = .68*exp(220.*d) + .24*exp(29.*d);
        color = vec4(air*vec3(.98,.956,.93),1.) * a;
        return;
      }
      float z = sqrt(d);
      vec2 yz = vec2(p.y*camera.y + z*camera.x, z*camera.y - p.y*camera.x);
      vec2 uv = vec2(.5 + camera.z + atan(p.x, yz.y)/6.2831853,
                     .5 - asin(clamp(yz.x,-1.,1.))/3.14159265);
      vec4 texel = textureLod(atlas,uv,disc.w);
      vec3 base = themed ? textureLod(ramp,vec2((texel.a*255.+.5)/256.,.5),0.).rgb : texel.rgb;
      float sun = .72 + .31*z + .32*p.y - .22*p.x;
      float rim = .7*exp(-132.*d) + .17*exp(-16.*d);
      color = vec4(base*sun + air*rim,1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const disc = gl.getUniformLocation(program,'disc');
  const camera = gl.getUniformLocation(program,'camera');
  const air = gl.getUniformLocation(program,'air');
  const themed = gl.getUniformLocation(program,'themed');
  gl.uniform1i(gl.getUniformLocation(program,'ramp'),1);
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,256,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.activeTexture(gl.TEXTURE0);
  const ramp = earthRamp();
  let mapAir, lastColors;
  const {w:width,h:height} = surface;
  function paint(w,h,x,y,r,sin,cos,lon,colors) {
    if (colors!==lastColors) {
      lastColors=colors;
      gl.uniform1i(themed,colors ? 1 : 0);
      gl.uniform3fv(air,colors ? colors[3] : mapAir);
      if (colors) {
        gl.activeTexture(gl.TEXTURE1);
        gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,256,1,gl.RGBA,gl.UNSIGNED_BYTE,ramp(colors));
        gl.activeTexture(gl.TEXTURE0);
      }
    }
    gl.viewport(0,0,w,h);
    gl.uniform4f(disc,x,h-y,r,Math.max(0,Math.log2(width/(2*Math.PI*r))));
    gl.uniform3f(camera,sin,cos,lon/360);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  paint.setMap = (data,tint=[.54,.90,1]) => {
    mapAir=tint;
    lastColors=undefined;
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,width,height,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
    gl.generateMipmap(gl.TEXTURE_2D);
  };
  paint.setMap(surface.data);
  return paint;
}

// Software fallback. Cache screen-space geometry, lighting and output during
// rotation. Only the map lookup depends on the changing camera angles.
function canvasEarth(ctx, {w:tw,h:th,data}) {
  const ramp = earthRamp();
  let last, frame, z, light, rim, mapAir=[.54,.90,1], lastColors, table;
  function paint(w,h,cx,cy,r,sin,cos,lon,colors) {
    const air=colors ? colors[3] : mapAir;
    if (colors!==lastColors) {
      lastColors=colors;
      table=colors ? ramp(colors) : null;
    }
    const key = [w,h,cx,cy,r].join();
    if (last!==key) {
      last = key;
      frame = ctx.createImageData(w,h);
      z = new Float32Array(w*h);
      light = new Float32Array(w*h);
      rim = new Uint8Array(w*h);
      for (let j=0; j<h; j++) {
        const y=(cy-j-.5)/r;
        for (let i=0; i<w; i++) {
          const x=(i+.5-cx)/r, p=j*w+i, k=p*4, d=1-x*x-y*y;
          if (d<0) {
            if (d<-.17) continue;
            frame.data[k+3]=173*Math.exp(220*d)+61*Math.exp(29*d);
            continue;
          }
          z[p]=Math.sqrt(d);
          light[p]=.72+.31*z[p]+.32*y-.22*x;
          rim[p]=178*Math.exp(-132*d)+43*Math.exp(-16*d);
          frame.data[k+3]=255;
        }
      }
    }
    const pixels=frame.data, base=table||data, scale=tw/(2*Math.PI), offset=(lon/360+1.5)*tw;
    for (let j=0; j<h; j++) {
      const y=(cy-j-.5)/r;
      for (let i=0; i<w; i++) {
        const p=j*w+i;
        if (!light[p]) {
          if (pixels[p*4+3]) {
            pixels[p*4]=250*air[0]; pixels[p*4+1]=243*air[1]; pixels[p*4+2]=237*air[2];
          }
          continue;
        }
        const u=(offset+Math.atan2((i+.5-cx)/r,z[p]*cos-y*sin)*scale)|0;
        const v=(th/2-Math.asin(Math.max(-1,Math.min(1,y*cos+z[p]*sin)))*scale)|0;
        const k=4*(Math.min(th-1,v)*tw+u%tw);
        const source = table ? data[k+3]*4 : k;
        pixels[p*4] = base[source]*light[p]+rim[p]*air[0];
        pixels[p*4+1] = base[source+1]*light[p]+rim[p]*air[1];
        pixels[p*4+2] = base[source+2]*light[p]+rim[p]*air[2];
      }
    }
    ctx.putImageData(frame,0,0);
  }
  paint.setMap = (map,tint=[.54,.90,1]) => {
    data=map;
    mapAir=tint;
    last=null;
  };
  return paint;
}
