/*
 * THROES OF THE AETHER — 3D battlefield
 * WebGL 1 custom geometry, lighting, shadows, scene and independent local camera.
 * Draws the board and two articulated characters from local or LAN battle state.
 */
(/* DOC 001 — Connects the battle page to the rules and draws each WebGL frame. */() => {
  'use strict';
  // Connect the HTML canvas to WebGL, which uses the graphics hardware to draw the battlefield.
  const canvas = document.getElementById('glCanvas');
  const status = document.getElementById('status');
  const gl = canvas.getContext('webgl', { antialias:true, alpha:false });
  if (!gl) { status.textContent = 'WebGL unavailable. Enable hardware acceleration or use Chrome/Edge.'; return; }
  gl.enable(gl.DEPTH_TEST);
  gl.depthFunc(gl.LEQUAL);
  gl.enable(gl.CULL_FACE);
  gl.cullFace(gl.BACK);
  // This small graphics program places every corner of a 3D shape on the screen from the current camera.
// DOC 002 — Places the mesh’s corners on screen after world and camera transforms.
// DOC 003 — Move each point into its on-screen position and pass its surface direction to the lighting stage.
  const vertexSource = `
    attribute vec3 aPosition;
    attribute vec3 aNormal;
    uniform mat4 uModel;
    uniform mat4 uViewProjection;
    varying vec3 vNormal;
    varying vec3 vWorld;
    void main() {
      vec4 world = uModel * vec4(aPosition,1.0);
      gl_Position = uViewProjection * world;
      vWorld = world.xyz;
      // Rotation plus nonuniform scale: divide each scaled axis by its squared length.
      mat3 basis = mat3(uModel);
      vNormal = normalize(
        basis[0] * (aNormal.x / dot(basis[0],basis[0])) +
        basis[1] * (aNormal.y / dot(basis[1],basis[1])) +
        basis[2] * (aNormal.z / dot(basis[2],basis[2]))
      );
    }
  `;
  // This graphics program colors each pixel. It adds lighting, stone texture, hazy distance, and the sight fade.
// DOC 004 — Colors each pixel: stone texture, directional illumination, torch warmth, mist, and the visibility mask.
// DOC 005 — Generate a repeatable noise value from a point to give the stone grain.
// DOC 006 — Blend neighboring noise values into a softer pattern for stone and moss.
// DOC 007 — Combine the surface color, material, visibility, and lighting into the final pixel.
  const fragmentSource = `
    precision mediump float;
    varying vec3 vNormal;
    varying vec3 vWorld;
    uniform vec3 uColor;
    uniform float uAlpha;
    uniform sampler2D uSightMask;
    uniform bool uSightEnabled;
    uniform vec2 uSightCenter;
    uniform vec2 uSightLimits;
    uniform float uBoardSize;
    uniform bool uPaving;
    uniform bool uBackdrop;
    uniform vec3 uHazeColor;
    uniform sampler2D uFlagstones;
    uniform bool uMasonry;
    uniform bool uTorchFlame;
    uniform int uFighterSurface;
    uniform vec3 uRenderEye;
    uniform vec2 uContactCenter;
    uniform bool uBootContact;
    float chips(vec2 p) { return fract(sin(dot(p,vec2(127.1,311.7)))*437.58); }
    float layers(vec2 p) {
      vec2 i=floor(p), f=fract(p);
      vec2 t=f*f*(3.0-2.0*f);
      return mix(mix(chips(i),chips(i+vec2(1.0,0.0)),t.x),mix(chips(i+vec2(0.0,1.0)),chips(i+vec2(1.0)),t.x),t.y);
    }
    void main() {
      if(uBootContact){
        vec2 at=(vWorld.xz-uContactCenter)/vec2(.49,.41);
        float shade=(1.0-smoothstep(.17,.94,length(at)))*uAlpha;
        gl_FragColor=vec4(.072,.045,.025,shade);return;
      }
      if(uTorchFlame){
        gl_FragColor=vec4(uColor*1.22+vec3(.13,.025,0.0),uAlpha);return;
      }
      vec3 lightDir = normalize(vec3(-0.63, 1.12, -0.44));
      float diffuse = max(dot(normalize(vNormal),lightDir),0.0);
      float illumination = 0.44 + 0.56 * diffuse;
      vec3 lit = uColor * illumination;
      if (uPaving) {
        vec2 uv=vWorld.xz+uBoardSize*.5;
        vec2 cell=floor(uv), tile=fract(uv);
        float index=mod(cell.x*5.0+cell.y*9.0+mod(cell.x*cell.y*3.0,13.0),8.0);
        vec2 sheet=vec2(mod(index,4.0),floor(index*.25));
        vec2 faceTile=mod(index,2.0)<1.0?tile:vec2(1.0-tile.y,tile.x);
        vec3 stone=texture2D(uFlagstones,(sheet+mix(vec2(.028),vec2(.972),faceTile))*.25).rgb;
        float seam=min(min(tile.x,1.0-tile.x),min(tile.y,1.0-tile.y));
        float bevel=smoothstep(.002,.016,seam);
        float crown=smoothstep(.010,.019,seam)*(1.0-smoothstep(.022,.042,seam));
        float mineral=layers(uv*2.2)*.04+layers(uv*20.0)*.04;
        float lichen=(1.0-smoothstep(.018,.17,seam))*
          smoothstep(.46,.71,layers(uv*1.8)*.64+layers(uv*13.0)*.36);
        float mineralGray=dot(stone,vec3(.299,.587,.114));
        vec3 slate=mix(vec3(.40,.375,.331),stone,.59);
        float patina=layers(uv*.25)*.11+layers(uv*.73)*.08;
        vec3 stoneColor=mix(slate,vec3(dot(slate,vec3(.299,.587,.114))),.15)*vec3(1.18,1.135,1.05)*(.91+patina+mineral+chips(cell)*.021);
        vec3 grout=vec3(.239,.221,.176)*(.91+mineral);
        lit=mix(grout,stoneColor*(.88+.12*illumination),bevel)+crown*.026;
        lit=mix(lit,vec3(.30,.32,.156)*(.72+mineral*2.0),lichen*.50);

      }
      if(uMasonry){
        vec3 n=abs(normalize(vNormal));
        vec2 uv=n.y>.60?vWorld.xz:(n.x>.60?vWorld.zy:vWorld.xy);
        vec2 face=fract(uv*vec2(.75,.64));
        vec3 detail=texture2D(uFlagstones,(vec2(1.0,uBackdrop?3.0:2.0)+mix(vec2(.055),vec2(.945),face))*.25).rgb;
        float stoneGrain=dot(detail,vec3(.30,.55,.15));
        float shade=.80*stoneGrain+layers(uv*23.0)*.09+layers(uv*8.8)*.08;
        lit=lit*(.57+shade)*vec3(1.055,1.01,.933);
      }
      vec2 coord = (vWorld.xz + uBoardSize*.5) / uBoardSize;
      if(uSightEnabled && coord.x>=0.0 && coord.x<=1.0 && coord.y>=0.0 && coord.y<=1.0) {
        float falloff = 1.0 - smoothstep(uSightLimits.x,uSightLimits.y,length(vWorld.xz-uSightCenter));
        float sight = falloff * texture2D(uSightMask,coord).r;
        // A dark tile remains on the board; the client omits unseen actors.
        float stoneGray=dot(lit,vec3(.29,.57,.14));
        // Keep stone readable outside the light pool; hidden actors are
        // still omitted by the actual sight and wall-occlusion checks.
        vec3 dark = mix(lit,vec3(stoneGray),.33)*vec3(.73,.72,.69)+vec3(.012,.020,.028);
        // The brighter color is only applied to pixels inside the existing sight mask.
        vec3 warm = uPaving ? lit*vec3(1.06,1.025,.955)+vec3(.027,.020,.010) :
                                lit*vec3(1.10,1.07,1.04)+vec3(.026,.022,.019);
        lit = mix(dark,warm,sight);
      }
      if(uBackdrop){
        // Distant valley faces lose contrast; nearer ruins retain their edges.
        float distanceHaze=smoothstep(8.0,24.0,length(vWorld.xz));
        float valleyHaze=(1.0-smoothstep(-7.0,-1.1,vWorld.y))*.22;
        float ridgeHaze=min(.89,.12+distanceHaze*.69+valleyHaze);
        lit=mix(lit,uHazeColor,ridgeHaze);
      }
      vec3 l=vWorld-vec3(-3.17,1.61,-4.88), r=vWorld-vec3(3.17,1.61,-4.88);
      float amber=1.0/(1.0+dot(l,l)*.83)+1.0/(1.0+dot(r,r)*.83);
      lit=lit*vec3(1.075,1.0,.885)+vec3(.31,.139,.044)*amber;
      if(uFighterSurface!=0){
        vec3 n=normalize(vNormal);
        vec3 view=normalize(uRenderEye-vWorld);
        vec3 reflected=normalize(view+lightDir);
        float spec=max(0.0,dot(n,reflected));
        float rim=pow(1.0-max(0.0,dot(n,view)),2.5);
        if(uFighterSurface==1)
          lit+=vec3(.28,.188,.109)*pow(spec,17.0)+vec3(.09,.047,.018)*rim;
        else if(uFighterSurface==2)
          lit+=vec3(.024,.013,.008)*rim;
        else lit=mix(lit,uColor,.47);
      }
      gl_FragColor = vec4(lit, uAlpha);
    }
  `;
  // DOC 008 — Compile a small program for the graphics card and report compilation errors.
  function shader(kind, source) {
    const s = gl.createShader(kind);
    gl.shaderSource(s, source); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  const program = gl.createProgram();
  gl.attachShader(program,shader(gl.VERTEX_SHADER,vertexSource));
  gl.attachShader(program,shader(gl.FRAGMENT_SHADER,fragmentSource));
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const vars = {
    position:gl.getAttribLocation(program,'aPosition'), normal:gl.getAttribLocation(program,'aNormal'),
    model:gl.getUniformLocation(program,'uModel'), vp:gl.getUniformLocation(program,'uViewProjection'),
    color:gl.getUniformLocation(program,'uColor'), alpha:gl.getUniformLocation(program,'uAlpha'),
    sight:gl.getUniformLocation(program,'uSightEnabled'), center:gl.getUniformLocation(program,'uSightCenter'),
    limits:gl.getUniformLocation(program,'uSightLimits'), sampler:gl.getUniformLocation(program,'uSightMask'), size:gl.getUniformLocation(program,'uBoardSize'), paving:gl.getUniformLocation(program,'uPaving'), backdrop:gl.getUniformLocation(program,'uBackdrop'), haze:gl.getUniformLocation(program,'uHazeColor'), flagstones:gl.getUniformLocation(program,'uFlagstones'), masonry:gl.getUniformLocation(program,'uMasonry'), torch:gl.getUniformLocation(program,'uTorchFlame'),fighterSurface:gl.getUniformLocation(program,'uFighterSurface'), eye:gl.getUniformLocation(program,'uRenderEye'), bootContact:gl.getUniformLocation(program,'uBootContact'), contactCenter:gl.getUniformLocation(program,'uContactCenter')
  };

  // The mask stores wall occlusion in board coordinates; the shader adds
  // the smooth distance fade independently from the camera angle.
  const sightResolution=96, sightTexture=gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D,sightTexture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,sightResolution,sightResolution,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,
    new Uint8Array(sightResolution*sightResolution).fill(255));
  gl.uniform1i(vars.sampler,0);
  gl.uniform2f(vars.limits,RoundVision.TUNING.clear,RoundVision.TUNING.radius);

  // One texture holds sixteen original slabs; leave unit 0 reserved for sight.
  const stoneAtlas=gl.createTexture();
  gl.activeTexture(gl.TEXTURE1);
  gl.bindTexture(gl.TEXTURE_2D,stoneAtlas);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([184,173,151,255]));
  for(const field of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,field,gl.LINEAR);
  for(const field of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,field,gl.CLAMP_TO_EDGE);
  gl.uniform1i(vars.flagstones,1);
  gl.activeTexture(gl.TEXTURE0);
// DOC 009 — Loads the texture atlas used for the tile faces and masonry. Replace the atlas only if the new image keeps the expected arrangement.
  const stoneImage=new Image();
  stoneImage.onload=/* DOC 010 — Send the stone image to WebGL after the browser finishes loading it. */()=>{
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D,stoneAtlas);
    // WebGL 1 requires power-of-two textures for mipmaps. Mip filtering
    // prevents the fine slate pattern from shimmering as the camera moves.
    const atlas=document.createElement('canvas');atlas.width=atlas.height=1024;
    const ctx=atlas.getContext('2d');
    if(ctx){
      ctx.imageSmoothingQuality='high';
      ctx.drawImage(stoneImage,0,0,1024,1024);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      const anisotropy=gl.getExtension('EXT_texture_filter_anisotropic');
      if(anisotropy)gl.texParameterf(gl.TEXTURE_2D,anisotropy.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(4,gl.getParameter(anisotropy.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
    }else gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,stoneImage);
    gl.activeTexture(gl.TEXTURE0);
  };
  stoneImage.src='art/blueprint-stone.png';

  // Geometry: 6 quad faces * 2 triangles, with outward-facing normals.
  const vertices = [];
  // Turn a four-corner surface into triangles, the pieces WebGL knows how to draw.
  // DOC 011 — Turn a four-corner surface into triangles, the pieces WebGL knows how to draw.
  function face(a,b,c,d,n) {
    for(const p of [a,b,c,a,c,d]) vertices.push(...p,...n);
  }
  face([-.5,.5,-.5],[-.5,.5,.5],[.5,.5,.5],[.5,.5,-.5],[0,1,0]);
  face([-.5,-.5,.5],[-.5,-.5,-.5],[.5,-.5,-.5],[.5,-.5,.5],[0,-1,0]);
  face([-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5],[0,0,1]);
  face([.5,-.5,-.5],[-.5,-.5,-.5],[-.5,.5,-.5],[.5,.5,-.5],[0,0,-1]);
  face([.5,-.5,.5],[.5,-.5,-.5],[.5,.5,-.5],[.5,.5,.5],[1,0,0]);
  face([-.5,-.5,-.5],[-.5,-.5,.5],[-.5,.5,.5],[-.5,.5,-.5],[-1,0,0]);
  const primitives={box:{first:0,count:36}};
  // DOC 012 — Add a triangle with one surface direction for flat shading.
  function flatTriangle(a,b,c) {
    let n=cross(b.map(/* DOC 013 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,i)=>v-a[i]),c.map(/* DOC 014 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,i)=>v-a[i]));
    const middle=a.map(/* DOC 015 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,i)=>(v+b[i]+c[i])/3);
    if(dot(n,middle)<0){ [b,c]=[c,b]; n=n.map(/* DOC 016 — Convert each input item into the value the surrounding code needs. Applies once per item. */v=>-v); }
    n=normalize(n);
    for(const point of [a,b,c]) vertices.push(...point,...n);
  }
  // DOC 017 — Build a reusable faceted shape out of its profile rings.
  function makeFaceted(name, profile, cutSquare=false) {
    const first=vertices.length/6;
    const rings=profile.map(/* DOC 018 — Convert each input item into the value the surrounding code needs. Applies once per item. */([y,r])=>Array.from({length:8},/* DOC 019 — Build or update one entry at a time. */(_,i)=>{
      if(cutSquare){
        const [x,z]=[[-.76,-1],[.76,-1],[1,-.76],[1,.76],[.76,1],[-.76,1],[-1,.76],[-1,-.76]][i];
        return [x*r,y,z*r];
      }
      const angle=(i+.5)*Math.PI/4;
      return [Math.sin(angle)*r,y,Math.cos(angle)*r];
    }));
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      for(let r=0;r<rings.length-1;r++){
        const low=rings[r], high=rings[r+1];
        flatTriangle(low[i],low[j],high[i]);
        if(profile[r+1][1]>0) flatTriangle(high[i],low[j],high[j]);
      }
      flatTriangle([0,profile[0][0],0],rings[0][i],rings[0][j]);
      const r=rings.length-1;
      if(profile[r][1]>0) flatTriangle([0,profile[r][0],0],rings[r][i],rings[r][j]);
    }
    primitives[name]={first,count:vertices.length/6-first};
  }
  makeFaceted('facet',[[-.5,.38],[-.31,.54],[.31,.54],[.5,.38]]);
  makeFaceted('ashlar',[[-.5,.44],[-.32,.50],[.34,.50],[.5,.42]],true);
  makeFaceted('point',[[-.5,.51],[.28,.54],[.5,0]]);
  // Separate equipment follows the hand; the body uses its own skinned buffer.
  // Build a rounded armor surface by connecting rings of points.
  // DOC 020 — Build a rounded armor surface by connecting rings of points.
  function makeArmorLoft(name,profile){
    const first=vertices.length/6, n=8;
    const rings=profile.map(/* DOC 021 — Convert each input item into the value the surrounding code needs. Applies once per item. */([y,wx,dz,z])=>Array.from({length:n},/* DOC 022 — Build or update one entry at a time. */(_,i)=>{
      const theta=(i+.5)*Math.PI/4;
      return [Math.sin(theta)*wx,y,z+Math.cos(theta)*dz];
    }));
    for(let r=0;r<rings.length-1;r++){
      for(let i=0;i<n;i++){
        const j=(i+1)%n,a=rings[r],b=rings[r+1];
        flatTriangle(a[i],a[j],b[i]);flatTriangle(a[j],b[j],b[i]);
      }
    }
    const last=rings.length-1;
    for(let i=0;i<n;i++){
      flatTriangle([0,profile[0][0],profile[0][3]],rings[0][i],rings[0][(i+1)%n]);
      flatTriangle([0,profile[last][0],profile[last][3]],rings[last][i],rings[last][(i+1)%n]);
    }
    primitives[name]={first,count:vertices.length/6-first};
  }
  Object.entries(CharacterAppearance.lofts).forEach(/* DOC 023 — Build or update one entry at a time. */([name,rings])=>makeArmorLoft(name,rings));
  // Upload all primitive vertices once. Each draw reuses the same buffer
  // and selects the box, bevel or point range instead of rebuilding a mesh.
  const vertexBuffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,vertexBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
  gl.enableVertexAttribArray(vars.position);
  gl.vertexAttribPointer(vars.position,3,gl.FLOAT,false,24,0);
  gl.enableVertexAttribArray(vars.normal);
  gl.vertexAttribPointer(vars.normal,3,gl.FLOAT,false,24,12);

  const fighterMesh=FighterMesh.build(CharacterRig.joints);
  const fighterFrame=new Float32Array(fighterMesh.vertices.length*6);
  const fighterBuffer=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,fighterBuffer);
  gl.bufferData(gl.ARRAY_BUFFER,fighterFrame.byteLength,gl.DYNAMIC_DRAW);
  // DOC 024 — Tell WebGL where to read each triangle's position and surface direction.
  function bindDrawBuffer(buffer){
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.vertexAttribPointer(vars.position,3,gl.FLOAT,false,24,0);
    gl.vertexAttribPointer(vars.normal,3,gl.FLOAT,false,24,12);
  }
  bindDrawBuffer(vertexBuffer);

  // Matrix utilities use WebGL column-major matrices.
  // These math helpers combine positions, rotations, and size changes into the matrices used to draw 3D objects.
  // DOC 025 — These math helpers combine positions, rotations, and size changes into the matrices used to draw 3D objects.
  function mult(a,b){const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
  // DOC 026 — Build the matrix that scales and places a shape in the world.
  function model(x,y,z,sx,sy,sz){return new Float32Array([sx,0,0,0,0,sy,0,0,0,0,sz,0,x,y,z,1]);}
  // DOC 027 — Build a matrix that rotates a shape around its axes.
  function rotate([x,y,z]){
    const cx=Math.cos(x),sx=Math.sin(x),cy=Math.cos(y),sy=Math.sin(y),cz=Math.cos(z),sz=Math.sin(z);
    const rx=[1,0,0,0,0,cx,sx,0,0,-sx,cx,0,0,0,0,1];
    const ry=[cy,0,-sy,0,0,1,0,0,sy,0,cy,0,0,0,0,1];
    const rz=[cz,sz,0,0,-sz,cz,0,0,0,0,1,0,0,0,0,1];
    return mult(mult(ry,rx),rz);
  }
  const matrices={multiply:mult,translate:/* DOC 028 — Build a matrix or offset that moves a shape without changing its shape. */(x,y,z)=>model(x,y,z,1,1,1),rotate};
  // DOC 029 — Turn a vector into a direction of length one.
  function normalize(v){const m=Math.hypot(...v)||1;return v.map(/* DOC 030 — Convert each input item into the value the surrounding code needs. Applies once per item. */n=>n/m);}
  // DOC 031 — Find a direction perpendicular to two input directions.
  function cross(a,b){return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];}
  // DOC 032 — Measure how closely two directions line up.
  function dot(a,b){return a.reduce(/* DOC 033 — Combine list entries into one accumulated result. */(s,v,i)=>s+v*b[i],0);}
  // Camera basis: three perpendicular directions convert the board from
  // world coordinates into the camera's own coordinate system.
  // Aim the camera from its current location toward its target.
  // DOC 034 — Aim the camera from its current location toward its target.
  function lookAt(eye,target){
    const back=normalize(eye.map(/* DOC 035 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,i)=>v-target[i]));
    const right=normalize(cross([0,1,0],back));
    const up=cross(back,right);
    return new Float32Array([
      right[0],up[0],back[0],0,
      right[1],up[1],back[1],0,
      right[2],up[2],back[2],0,
      -dot(right,eye),-dot(up,eye),-dot(back,eye),1
    ]);
  }
  // Orthographic view keeps parallel edges parallel; the perspective option makes distant objects look smaller.
  // DOC 036 — Orthographic view keeps parallel edges parallel; the perspective option makes distant objects look smaller.
  function ortho(l,r,b,t,n,f){return new Float32Array([2/(r-l),0,0,0,0,2/(t-b),0,0,0,0,-2/(f-n),0,-(r+l)/(r-l),-(t+b)/(t-b),-(f+n)/(f-n),1]);}
  // DOC 037 — Build a camera projection that makes distant things appear smaller.
  function perspective(fov,aspect,n,f){const q=1/Math.tan(fov/2);return new Float32Array([q/aspect,0,0,0,0,q,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]);}
  const clamp=/* DOC 038 — Keep a number within the limits used by this calculation. */(v,min,max)=>Math.min(max,Math.max(min,v));
  const camera={ azimuth:Math.PI/4, elevation:.66, distance:21.8, target:[0,0,0], projection:'ortho' };
  const defaults={azimuth:Math.PI/4,elevation:.66,distance:21.8,target:[0,0,0]};
  let smoothTarget=null,lastCameraFit=null,lastTactical=null,lastFrame=null;
  const courtView={azimuth:.895,elevation:.59};
  const panOffset=[0,0];
  const reduceCameraMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const isTactical=/* DOC 039 — Check whether the camera is in its tactical view configuration. */()=>battle?.phase==='battle'||battle?.phase==='finished';
  // Choose the camera distance that frames the tactical scene for the current window.
  // DOC 040 — Choose the camera distance that frames the tactical scene for the current window.
  function tacticalDistance(){
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    // On compact canvases keep a few adjacent tiles in view without
    // falling back to a map overview on wide screens.
    return 9.65*Math.min(1.22,Math.max(.92,1.04/Math.max(.45,aspect)));
  }
  const preferredDistance=/* DOC 041 — Choose a preferred camera distance for the active view. */()=>isTactical()?tacticalDistance():fitDistance();
  // DOC 042 — Calculate how far back the camera needs to be to fit the view.
  function fitDistance(){
    const aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight);
    // Project the square board at the default diagonal angle, allowing
    // space for the rim and pillar tops. Use the actual scene, not the window.
    const boardRadius=(half+.21)*Math.SQRT2;
    return Math.max(boardRadius/(.91*Math.max(.2,aspect)),
      boardRadius*Math.sin(defaults.elevation)/.83+.65)/.40;
  }
  const cameraEye=/* DOC 043 — Calculate the camera's 3D location around its focus point. */(view=camera)=>[
    view.target[0]+view.distance*Math.cos(view.elevation)*Math.cos(view.azimuth),
    view.target[1]+view.distance*Math.sin(view.elevation),
    view.target[2]+view.distance*Math.cos(view.elevation)*Math.sin(view.azimuth)
  ];
  let displayedCamera=camera;
  const stateApi = window.GameState;
  const gameState = stateApi.gameState;
  const size=gameState.gridSize, half=size/2, tileOffset=(size-1)/2;
  gl.uniform1f(vars.size,size);
  const network = window.Multiplayer;
  const online = Boolean(network.playerId);
  let onlineReady = false;
  const offlineBattle = online ? null : BattleRules.createBattle(stateApi);
  let battle = offlineBattle?.snapshot() || null;
  const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const poseTimeline=CharacterRig.timeline(size,reducedMotion);
  const combatCamera=CombatCamera.create(tileOffset);
  const linkOptions=new URLSearchParams(location.hash.slice(1));
  const menuDraft=(/* DOC 044 — Read the stored settings or saved build. */()=>{
    try {
      const x=JSON.parse(linkOptions.get('draft'));
      return x && BattleRules.allocation(x.points) && Object.hasOwn(BattleRules.WEAPONS,x.weapon) &&
        Object.hasOwn(BattleRules.ABILITIES,x.element) ? x : null;
    } catch {return null;}
  })();
  let playerName='';
  let followCombat=!matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(linkOptions.get('camera')==='on'||linkOptions.get('camera')==='off')followCombat=linkOptions.get('camera')==='on';
  if (battle) poseTimeline.ingest(battle,performance.now());
  let connectedCount = online ? 0 : 2;
  let clockEndsAt = null;
  let pending = false;
  let tab = 'Movement';
  let highlighted = [];
  const el = /* DOC 045 — Find the page element with the given HTML id. */id => document.getElementById(id);
  let layout = online
    ? { size, obstacles: [], obstacleTiles: 0, deploymentRows: [0,1,size-2,size-1] }
    : BattlefieldLayout.referenceLayout();
  if (!stateApi.setObstacles(layout.obstacles)) throw new Error('Initial battlefield layout rejected');
  let localPlayerId = network.playerId || 'player1';
  if (online) {
    document.getElementById('viewPlayer').value = localPlayerId;
    document.getElementById('viewPlayer').disabled = true;
    document.getElementById('layout').disabled = true;
    document.getElementById('placePlayer').disabled = true;
  }
  
  let selectedTile=null,chosenSpawn=false;
  let visibleOpponentPose=null;
  const flash=el('input-flash');
  flash.addEventListener('animationend',/* DOC 046 — Apply the small conversion or check shown here for the surrounding code. */()=>flash.classList.remove('flash'));
  const gameAudio=GameAudio.browser();
  gameAudio.setScene('menu');
  const facing=RoundVision.facingTracker();
  let sightLayout=null, sightLayoutKey='', blocked=new Set(), lastMaskKey='';
  const visionOn=/* DOC 047 — Check whether the current phase needs limited fighter visibility. */()=>battle?.phase==='battle';
  // DOC 048 — Work out the local fighter's sight center and obstacle mask.
  function sightGeometry(){
    if (sightLayout!==layout) {
      sightLayout=layout;
      const key=JSON.stringify(layout.obstacles);
      if (key!==sightLayoutKey) {
        sightLayoutKey=key;
        blocked=RoundVision.blockers(layout.obstacles);
        lastMaskKey='';
      }
    }
    facing.update(battle);
  }
  // Decide whether to draw the other fighter from the local player's sight and obstacle positions.
  // DOC 049 — Decide whether to draw the other fighter from the local player's sight and obstacle positions.
  function targetIsVisible(eye=ownPlayer().position, yaw=facing.angle(localPlayerId), target=gameState.players[opponentId()].position){
    if (!visionOn()) return true;
    sightGeometry();
    return RoundVision.seesTarget(eye,yaw,target,blocked,size);
  }
  // Prepare the visibility image that darkens the floor beyond the player's view.
  // DOC 050 — Prepare the visibility image that darkens the floor beyond the player's view.
  function stageSight(pose){
    gl.uniform1i(vars.sight,visionOn()?1:0);
    if(!visionOn())return;
    const eye={x:pose.sightX+tileOffset,z:pose.sightZ+tileOffset};
    // Quarter-tile updates avoid a full ray-mask rebuild on every animation frame.
    const sampled={x:Math.round(eye.x*4)/4,z:Math.round(eye.z*4)/4};
    const key=sampled.x+','+sampled.z;
    if (key!==lastMaskKey){
      gl.bindTexture(gl.TEXTURE_2D,sightTexture);
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,sightResolution,sightResolution,gl.LUMINANCE,gl.UNSIGNED_BYTE,
        RoundVision.mask(sampled,blocked,size,sightResolution));
      lastMaskKey=key;
    }
    const bias=RoundVision.TUNING.forwardOffset;
    gl.uniform2f(vars.center,pose.sightX+Math.sin(pose.sightYaw)*bias,pose.sightZ+Math.cos(pose.sightYaw)*bias);
  }
  


  const friendlyColors={Blue:[.16,.48,.88],White:[.89,.90,.92],Green:[.18,.76,.42],Yellow:[.93,.78,.20]};
  // DOC 051 — Get the board entry for the browser's current fighter.
  function ownPlayer(){return gameState.players[localPlayerId];}
  // DOC 052 — Get the seat name of the opponent of the current view.
  function opponentId(){return localPlayerId==='player1'?'player2':'player1';}
  // DOC 053 — Refresh the health, stamina, position and visible opponent details shown on screen.
  function updateCharacterInfo(){
    const own=ownPlayer(),enemy=gameState.players[opponentId()];
    document.getElementById('ownName').textContent=own.character.name;
    document.getElementById('ownPosition').textContent=`(${own.position.x}, ${own.position.z}) · ${own.character.weapon}`;
    document.getElementById('ownHP').textContent=`${own.character.currentHP} / ${own.character.stats.HP}`;
    document.getElementById('ownSTA').textContent=`${own.character.currentStamina} / ${BattleRules.STAMINA_MAX}`;
    sightGeometry();
    document.getElementById('opponentInfo').textContent=!targetIsVisible()?'Opponent out of sight':`${enemy.character.name} · HP ${enemy.character.currentHP} / ${enemy.character.stats.HP}${battle?.guarding[opponentId()] ? ' · Defending' : ''}`;
    document.getElementById('hpBar').style.width=`${100*own.character.currentHP/own.character.stats.HP}%`;
    document.getElementById('staBar').style.width=`${Math.min(100,100*own.character.currentStamina/BattleRules.STAMINA_MAX)}%`;
    const coords = `${own.position.x},${own.position.z}`;
    if (updateCharacterInfo.lastCoords !== coords) {
      document.getElementById('placeX').value = own.position.x;
      document.getElementById('placeZ').value = own.position.z;
      updateCharacterInfo.lastCoords = coords;
    }
  }
  // Game state gives the tile. The timeline gives the visible pose, and
  // the fitted character surfaces deform around the current pose.
  // Draw the fighter from its current pose, including armor, weapon, and foot shadow.
  // DOC 054 — Draw the fighter from its current pose, including armor, weapon, and foot shadow.
  function playerModel(id,pose){
    const p=gameState.players[id];
    const own=id===localPlayerId;
    const frames=CharacterRig.compose(pose,matrices);
    const art=CharacterAppearance;
    const primed=battle?.phase==='battle' && battle.effects?.[id]?.armed;
    const elementTint=primed ? InfusionFX.color(p.character.element,.28) : null;
    const steelGlow=pose.effect ? InfusionFX.color(pose.effect.element,pose.effect.progress) : elementTint;
    if(elementTint){
      const pulse=.5+.5*Math.sin(performance.now()/195);
      // A pulsing marker and lit weapon confirm arming before any hit.
      for(const side of [-1,1]){
        box(pose.x+side*.40,.127,pose.z,.026,.024,.73,elementTint);
        box(pose.x,.127,pose.z+side*.40,.73,.024+.014*pulse,.026,elementTint);
      }
    }
    // A thin floor marker keeps sides readable without filling the square.
    const marker=own?[.39,.88,.82]:[.92,.39,.27];
    if(!elementTint){
      for(const side of [-1,1]){
        box(pose.x,.117,pose.z+side*.465,.94,.016,.029,marker);
        box(pose.x+side*.465,.117,pose.z,.029,.016,.94,marker);
      }
    }
    const now=reduceCameraMotion.matches?0:performance.now();
    const runeTint=InfusionFX.color(p.character.element,.28);
    FighterMesh.skin(fighterMesh,frames,fighterFrame,now,pose.dash?.travel||0);
    bindDrawBuffer(fighterBuffer);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,fighterFrame);
    gl.uniformMatrix4fv(vars.model,false,model(0,0,0,1,1,1));
    gl.uniform1f(vars.alpha,1);
    for(const {material,first,count} of fighterMesh.ranges){
      const [color,finish]=FighterMesh.materials[material];
      gl.uniform1i(vars.fighterSurface,finish);
      gl.uniform3fv(vars.color,material==='rune'?runeTint.map(/* DOC 055 — Convert each input item into the value the surrounding code needs. Applies once per item. */v=>v*(primed?.86:.56)):color);
      gl.drawArrays(gl.TRIANGLES,first,count);
    }
    bindDrawBuffer(vertexBuffer);
    const weapon=p.character.weapon;
    const anchor=mult(frames.gripR,rotate(art.weaponOrientation?.[weapon]||[0,0,0]));
    for(const part of art.weapons[weapon] || []){
      const mat=part.material==='crystal'?runeTint.map(/* DOC 056 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,i)=>.38*v+.62*art.palette.crystal[i]):
        part.material==='blade'&&steelGlow?steelGlow:art.palette[part.material];
      gl.uniform1i(vars.fighterSurface,part.material==='crystal'?3:art.metals.includes(part.material)?1:2);
      drawShape(mult(anchor,model(...part.offset,...part.size)),mat,1,part.shape);
    }
    gl.uniform1i(vars.fighterSurface,0);
  }
  // DOC 057 — Allow active battle controls only on this fighter's turn.
  function turnIsMine() {
    return battle?.phase === 'battle' && battle.currentTurn === localPlayerId;
  }

  // Button states and highlights preview what appears legal. Only the host
  // (or the same offline rules engine) has the final say on a command.
  const ownEffects=/* DOC 058 — Handle own effects for this part of battlefield design. */()=>battle?.effects?.[localPlayerId]??{};
  const armed=/* DOC 059 — Read the local fighter's currently armed infusion, if any. */()=>ownEffects().armed;
  // Preview whether an attack fits the current stamina. The battle rules still check it on confirmation.
  // DOC 060 — Preview whether an attack fits the current stamina. The battle rules still check it on confirmation.
  function affordableAttack(infused) {
    const c=ownPlayer().character, fx=ownEffects();
    const rule=BattleRules.attackRule(c.weapon,infused?c.element:undefined);
    if (!rule) return null;
    const burn=infused && !fx.armed && rule.cleanse ? null : fx.burn;
    const boost=infused && !fx.armed && rule.air ? (battle?.moved?rule.air.later:rule.air.first):0;
    return {rule, needed:rule.cost-(fx.armed?.paid??0), available:Math.max(0,c.currentStamina-(burn?.sta??0)+boost)};
  }
  // DOC 061 — Explain why a target cannot be attacked from the current square.
  function attackUnavailable(check) {
    if(!check)return 'No attack available.';
    const from=ownPlayer().position, to=gameState.players[opponentId()].position;
    if(!targetIsVisible())return 'No visible target.';
    if(Math.abs(from.x-to.x)+Math.abs(from.z-to.z)>check.rule.range)return 'Opponent out of range.';
    if(!BattleRules.clearShot(stateApi,from,to))return 'An obstacle blocks the attack.';
    return '';
  }
  // DOC 062 — Explain what prevents arming or switching this infusion right now.
  function armUnavailable(rule) {
    const fx=ownEffects();
    if(fx.armed)return rule?.air ? '' : 'Infusion is already armed.';
    if(rule?.cleanse && fx.burn && ownPlayer().character.currentStamina<rule.extraStamina)
      return 'Need '+rule.extraStamina+' stamina to cleanse burn.';
    return '';
  }
  // DOC 063 — Handle arm infusion for this part of battlefield design.
  function armInfusion() {
    if(!turnIsMine() || pending || battle.acted || (online&&!onlineReady))return drawInputError();
    const rule=BattleRules.attackRule(ownPlayer().character.weapon,ownPlayer().character.element);
    if(armUnavailable(rule))return drawInputError();
    sendAction('arm');
  }

  // Explain the effects on this fighter without changing the match.
  // DOC 064 — Explain the effects on this fighter without changing the match.
  function paintStatusEffects(phase, own, fx) {
    // Build a list of messages from the current match state. Some, like Burn, describe what will happen on a later action.
    const statuses=[];
    if(fx.burn)statuses.push('Burn pending: '+fx.burn.hp+' HP'+(fx.burn.sta?' + '+fx.burn.sta+' stamina':''));
    if(fx.shield)statuses.push('Water shield: −35% on next hit');
    if(fx.slow?.length && turnIsMine()&&!battle.moved)statuses.push('Slowed: next steps cost 12, 12, 11');
    if(fx.rest)statuses.push('Rest: +30 on your next turn');
    if(own.currentStamina>BattleRules.STAMINA_MAX)statuses.push('Air surplus expires at turn end');
    el('combat-status').textContent=statuses.join(' · ');
    el('combat-status').hidden=!(phase==='battle'&&statuses.length);
  }

  // Display allowed actions and the reason a button is disabled.
  // DOC 065 — Display allowed actions and the reason a button is disabled.
  function paintActionButtons({ phase, canAct, own, fx, committed }) {
    for (const button of document.querySelectorAll('[data-battle-action]')) {
      const action = button.dataset.battleAction;
      // Attack needs a reachable target and enough stamina. Rest and Defend have different checks.
      const check=action==='attack' ? affordableAttack(!!committed) : null;
      const lacking=check && check.available<check.needed;
      const targetProblem=check ? attackUnavailable(check) : '';
      // Grey out Rest after a move or infusion, or when there is no stamina to recover.
      const blockedRest=action==='rest'&&(battle?.moved || !!committed || own.currentStamina-(fx.burn?.sta??0)>=BattleRules.STAMINA_MAX);
      button.disabled = !canAct || !!lacking || !!targetProblem || blockedRest || (action==='defend'&&!!committed);
      const why=lacking ? 'Needs '+check.needed+' stamina · You have '+check.available+
        (fx.burn?.sta?' after burn':'') : targetProblem || (blockedRest ? (battle?.moved?'Rest unavailable after moving.':committed?'Rest unavailable after infusion.':'Stamina is already full.') : '');
      // Put the reason on the button and in the relevant hint so players know why it is unavailable.
      button.title=why||(check ? check.needed+' stamina' : '');
      if(action==='rest')el('rest-hint').textContent=phase==='battle' && turnIsMine() && !battle.acted && blockedRest ? (battle.moved?'Already moved':committed?'Already infused':'Stamina full') : '';
      if(action==='attack')el('attack-hint').textContent=phase==='battle' && turnIsMine() && !battle.acted ? why : '';
      if (action==='attack') el('attack-text').textContent='Attack';
    }
  }

  // Update the timer, HP and stamina, help text, and which controls are enabled for the current phase.
  // DOC 066 — Update the timer, HP and stamina, help text, and which controls are enabled for the current phase.
  function paintHud() {
    const phase = battle?.phase;
    const shell=document.querySelector('.shell');
    // Let the page's styles react to setup, active battle, or match end without rebuilding the page.
    shell.dataset.phase=phase??'loading';
    shell.dataset.localTurn=String(turnIsMine());
    shell.dataset.connectionLost=String(online&&!onlineReady);
    shell.dataset.online=String(online);
    const own = ownPlayer().character;
    const opponent = gameState.players[opponentId()].character;
    const usable = !pending && (!online || onlineReady);
    const attack = BattleRules.WEAPONS[own.weapon];
    const ability = BattleRules.attackRule(own.weapon,own.element);
    const canAct = usable && turnIsMine() && !battle.acted;
    const fx=ownEffects(), committed=armed();
    const showSpawn=online&&(phase==='deployment'||phase==='countdown');
    el('spawn-overlay').hidden=!showSpawn;
    el('spawn-options').hidden=phase!=='deployment'||!chosenSpawn||own.ready;
    el('spawn-ready').disabled=!usable||own.ready;
    el('spawn-change').disabled=!usable||own.ready;
    el('spawn-countdown').hidden=phase!=='countdown';
    const spawnPrompt=phase==='countdown'?'Battle starts in':own.ready?'Waiting for opponent…':
      chosenSpawn?'Starting tile selected':'Choose a highlighted tile';
    if(el('spawn-prompt').textContent!==spawnPrompt)el('spawn-prompt').textContent=spawnPrompt;
    el('battle-shortcuts').hidden=phase!=='battle';
    const armProblem=armUnavailable(ability);
    el('arm-infusion').disabled=!canAct || !!armProblem;
    el('arm-infusion').title=armProblem;
    el('infuse-text').textContent=committed?.mode ? 'Switch to '+(committed.mode==='push'?'Pull':'Push') : committed ? 'Infused' : 'Infuse';
    el('armed-note').hidden=!committed;
    el('armed-note').textContent=committed ? (committed.mode ? own.element+': '+(committed.mode==='push'?'Push':'Pull') : own.element+' armed') : '';
    paintStatusEffects(phase, own, fx);
    el('turn-label').textContent = phase === 'battle' ?
      (turnIsMine() ? 'YOUR TURN' : 'OPPONENT TURN') : phase === 'countdown' ? 'GET READY' : phase === 'finished' ? 'MATCH OVER' : 'MATCH SETUP';
    el('turn-usage').textContent = phase === 'battle' ?
      (battle.moved ? 'Move used' : 'Move available') + ' · ' + (battle.acted ? 'Action used' : 'Action available') : '';
    sightGeometry();
    gameAudio.update(battle,localPlayerId,targetIsVisible());
    const latest=battle?.lastEvent || 'Connecting…';
    const describe=/* DOC 067 — Turn placeholders such as player1 into names the viewer can understand. */msg=>msg.replace(/\bplayer[12]\b/g,/* DOC 068 — Apply the small conversion or check shown here for the surrounding code. */slot=>{
      if(slot===localPlayerId)return 'You';
      return visionOn()&&!targetIsVisible()?'Opponent':gameState.players[slot].character.name;
    }).replace(/\bYou (is|goes)\b/g,/* DOC 069 — Apply the small conversion or check shown here for the surrounding code. */(_,verb)=>verb==='is'?'You are':'You go');
    const message=visionOn() && !targetIsVisible() && !latest.includes(localPlayerId+' ') && latest.includes(opponentId()+' ')
      ? 'Opponent acted out of sight.' : describe(latest);
    if(el('battle-event').textContent!==message)el('battle-event').textContent=message;
    el('setup-controls').hidden = phase !== 'deployment';
    el('ready-player').disabled = !usable;
    el('ready-player').textContent = own.ready ? 'Unready' : 'Ready';
    el('battle-element').disabled = !usable || own.ready;
    el('battle-weapon').disabled = !usable || own.ready;
    if (phase==='deployment') paintStatEditor(!usable || own.ready);
    updateLoadoutStats();
    el('ready-summary').textContent =
      (online ? connectedCount + '/2 connected · ' : '') +
      (own.ready ? 'You: ready' : 'You: not ready') +
      (opponent.ready ? ' · Opponent: ready' : ' · Opponent: not ready');
    el('deployment-character').hidden=phase==='battle';
    el('move-controls').hidden=phase!=='deployment';
    el('move-confirmation').hidden=phase!=='battle'||!selectedTile||!canMove();
    el('confirm-board-move').disabled=!selectedTile||!canMove();
    el('cancel-move').disabled = !usable || !turnIsMine() || battle.moved;
    el('placePlayer').textContent = 'Choose spawn tile';
    el('placePlayer').disabled = !usable || (phase === 'battle' ? !turnIsMine() || battle.moved || !selectedTile : phase !== 'deployment' || own.ready);
    el('combat-controls').hidden = phase !== 'battle';
    paintActionButtons({ phase, canAct, own, fx, committed });
    el('end-turn').hidden = phase !== 'battle';
    el('end-turn').disabled = !usable || !turnIsMine();
    el('rematch').hidden = phase !== 'finished';
    el('rematch').disabled = !usable;
    el('return-menu').hidden = !online || (phase !== 'finished' && phase !== 'deployment' && onlineReady);
    el('battle-footer').hidden=el('return-menu').hidden&&el('rematch').hidden;
    el('viewPlayer').hidden=online;
    el('viewpoint-label').hidden=online;
    el('move-coordinates').hidden=phase!=='deployment';
    el('layout').hidden=online;
    el('viewPlayer').disabled = online || phase === 'battle' || phase === 'countdown';
    el('layout').disabled = online || phase !== 'deployment' || own.ready || opponent.ready;
    const guidance = {
      Movement: 'Choose a highlighted tile, then confirm. Move up to 3 steps; each step usually costs 10 stamina.',
      Combat: own.weapon + ': attack within ' + attack.range + (attack.range === 1 ? ' tile.' : ' tiles.') + ' Obstacles block attacks.',
      Abilities: ability?.description || 'No active ability for this element.',
      Actions: 'Defend halves incoming damage until your next turn. Rest must be your first action. It ends the turn and adds 30 extra stamina at the start of your next turn.'
    };
    el('tab-content').textContent = phase === 'deployment' ? 'Pick any free tile in your two highlighted starting rows, then Ready.' :
      phase === 'countdown' ? 'Players are locked in. The first turn starts after the countdown.' : guidance[tab];
    highlighted = turnIsMine() && !battle.moved && tab === 'Movement' ? BattleRules.reachableTiles(stateApi, localPlayerId,ownEffects()) : [];
    updateCharacterInfo();
  }

  // The host uses these same catalogs to validate Ready and resolve attacks.
  el('battle-weapon').replaceChildren(...Object.keys(BattleRules.WEAPONS).map(/* DOC 070 — Convert each input item into the value the surrounding code needs. Applies once per item. */name=>new Option(name,name)));
  el('battle-element').replaceChildren(...Object.keys(BattleRules.ABILITIES).map(/* DOC 071 — Convert each input item into the value the surrounding code needs. Applies once per item. */name=>new Option(name,name)));
  const draftStats=Object.create(null);
  const statNames={HP:'Health',STR:'Strength',DEF:'Defense',AGI:'Agility',INT:'Intelligence'};
  const currentPoints=/* DOC 072 — Get or initialize this fighter's unsaved points for the stat editor. */()=>draftStats[localPlayerId]??={};
  const statRows=new Map();
  // DOC 073 — Propose a stat-point change and keep it only if it fits the shared rules.
  function setPoints(stat,delta){
    if(pending || battle?.phase!=='deployment' || ownPlayer().character.ready)return;
    const points=currentPoints(), n=(points[stat]??0)+delta;
    const next={...points,[stat]:n};
    if(!BattleRules.allocation(next))return;
    draftStats[localPlayerId]=next;paintHud();
  }
  for (const stat of BattleRules.ALLOCATABLE){
    const row=document.createElement('div');row.className='stat-editor-row';
    const label=document.createElement('span');label.textContent=statNames[stat];
    const button=/* DOC 074 — Build one of the labeled plus or minus buttons for a stat row. */(text,action)=>{const b=document.createElement('button');b.type='button';b.textContent=text;
      b.setAttribute('aria-label', action+' '+statNames[stat]);return b;};
    const down=button('−','Decrease'),up=button('+','Increase'),out=document.createElement('output');
    out.id='build-'+stat;
    down.addEventListener('click',/* DOC 075 — Run the associated page or game update. Runs when the player clicks. */()=>setPoints(stat,-1));
    up.addEventListener('click',/* DOC 076 — Run the associated page or game update. Runs when the player clicks. */()=>setPoints(stat,1));
    row.append(label,down,out,up);
    el('stat-lines').append(row);statRows.set(stat,{down,up,out});
  }
  // DOC 077 — Show the draft stats and grey out buttons that would exceed the budget or edit a locked build.
  function paintStatEditor(locked){
    const points=currentPoints(), build=BattleRules.allocation(points);
    el('stat-budget').textContent=build.pointsRemaining+' of '+GameCharacters.totalPoints+' points left'+(locked?' · Locked while ready':'');
    for(const [stat,{down,up,out}] of statRows){
      out.textContent=build.stats[stat];
      down.disabled=locked||!(points[stat]>0);
      up.disabled=locked||!BattleRules.allocation({...points,[stat]:(points[stat]??0)+1});
    }
    el('reset-stats').disabled=locked;
  }
  el('reset-stats').addEventListener('click',/* DOC 078 — Redraw the current values after the change. Runs when the player clicks. */()=>{
    if(pending || battle?.phase!=='deployment'||ownPlayer().character.ready)return;
    draftStats[localPlayerId]={};paintHud();
  });

  // DOC 079 — Show how the selected weapon and element change range, base power, and stamina cost.
  function updateLoadoutStats() {
    const weapon = el('battle-weapon').value;
    const normal = BattleRules.attackRule(weapon);
    const infused = BattleRules.attackRule(weapon,el('battle-element').value);
    el('loadout-stats').textContent = normal && infused ?
      normal.range + (normal.range === 1 ? ' tile' : ' tiles') + ' · Base power ' +
      normal.power + ' / ' + infused.power + ' · Stamina ' + normal.cost + ' / ' + infused.cost +
      ' (normal / infused). Final damage depends on stats, crit and guard.' : '';
  }
  el('battle-weapon').addEventListener('change',updateLoadoutStats);
  el('battle-element').addEventListener('change',updateLoadoutStats);

  // Read the loadout draft passed from the menu before setting up this fighter.
  // DOC 080 — Read the loadout draft passed from the menu before setting up this fighter.
  function loadSelection() {
    const own = ownPlayer().character;
    if(menuDraft && !loadSelection.loaded && battle?.phase==='deployment' && !own.ready){
      loadSelection.loaded=true;
      draftStats[localPlayerId]={...menuDraft.points};
      el('battle-weapon').value=menuDraft.weapon;
      el('battle-element').value=menuDraft.element;
      playerName=typeof menuDraft.name==='string'?menuDraft.name.slice(0,16):'';
      updateLoadoutStats();return;
    }
    if (!draftStats[localPlayerId]) draftStats[localPlayerId]=BattleRules.allocationsFrom(own.stats);
    el('battle-weapon').value = own.weapon;
    el('battle-element').value = own.element;
    updateLoadoutStats();
  }

  // Refresh the displayed match after a local action, using the same snapshot format as multiplayer.
  // DOC 081 — Refresh the displayed match after a local action, using the same snapshot format as multiplayer.
  function reflectOffline() {
    const previousTurn = battle.turnNumber;
    battle = offlineBattle.snapshot();
    poseTimeline.ingest(battle,performance.now());
    if (battle.phase === 'battle' && battle.turnNumber !== previousTurn) {
      localPlayerId = battle.currentTurn;
      el('viewPlayer').value = localPlayerId;
      selectedTile = null;
      el('placementResult').textContent = '';
      loadSelection();
    }
    if (battle.phase !== 'battle') selectedTile = null;
    paintHud();
  }

  // Both paths take the same action shape. LAN sends it to the host; local
  // hot-seat executes that same rules engine in this browser.
  // Send the same command to the host for LAN play or to the local rules engine for offline play.
  // DOC 082 — Send the same command to the host for LAN play or to the local rules engine for offline play.
  function sendAction(type, extra = {}, quiet=null) {
    return apply(/* DOC 083 — Apply the small conversion or check shown here for the surrounding code. */async () => {
      const input = { type, turnNumber: battle?.turnNumber, ...extra };
      if (online) await network.action(input);
      else {
        const result = offlineBattle.act(localPlayerId, input);
        if (type === 'rematch' && result.ok) {
          gameState.players.player1.position = stateApi.startPosition('player1');
          gameState.players.player2.position = stateApi.startPosition('player2');
        }
        reflectOffline();
        if (!result.ok) throw new Error(result.error);
      }
    },quiet);
  }

  // Handle a command result and show feedback if the action could not be completed.
  // DOC 084 — Handle a command result and show feedback if the action could not be completed.
  async function apply(work, quiet=null) {
    if (pending) return;
    pending = true;
    el('placementResult').textContent = '';
    paintHud();
    try { await work(); }
    catch (error) { if(quiet)quiet(); else el('placementResult').textContent = error.message; }
    finally { pending = false; paintHud(); }
  }

  el('viewPlayer').addEventListener('change', /* DOC 085 — Run the associated page or game update. Runs when the selected value changes. */e => {
    if (online || battle.phase === 'battle' || battle.phase === 'countdown') return;
    localPlayerId = e.target.value;
    updateCharacterInfo.lastCoords = null;
    el('placementResult').textContent = '';
    selectedTile = null;
    loadSelection();
    paintHud();
  });
  // Choose a starting tile before Ready; this is separate from spending stamina to move during a turn.
  // DOC 086 — Choose a starting tile before Ready; this is separate from spending stamina to move during a turn.
  function placeAtSpawn(x,z){
    if(battle?.phase!=='deployment'||ownPlayer().character.ready)return;
    apply(/* DOC 087 — Apply the small conversion or check shown here for the surrounding code. */async ()=>{
      if(!stateApi.canDeploy(localPlayerId,x,z))throw new Error('Choose a free tile in your two highlighted starting rows.');
      if(online)await network.place(x,z);
      else if(!stateApi.deployPlayer(localPlayerId,x,z))throw new Error('Could not place on that tile.');
      selectedTile=null;
      if(online)chosenSpawn=true;
      else el('placementResult').textContent='Spawn selected.';
    });
  }
  el('placePlayer').addEventListener('click',/* DOC 088 — Run the associated page or game update. Runs when the player clicks. */()=>{
    placeAtSpawn(el('placeX').valueAsNumber,el('placeZ').valueAsNumber);
  });
  // Give brief feedback on a blocked input without spending a move or ending the turn.
  // DOC 089 — Give brief feedback on a blocked input without spending a move or ending the turn.
  function drawInputError(clientX,clientY){
    const rect=canvas.getBoundingClientRect();
    const x=Number.isFinite(clientX)?clientX-rect.left:rect.width*.50;
    const y=Number.isFinite(clientY)?clientY-rect.top:rect.height*.50;
    flash.style.left=Math.max(13,Math.min(rect.width-13,x))+'px';
    flash.style.top=Math.max(13,Math.min(rect.height-13,y))+'px';
    flash.classList.remove('flash');
    void flash.offsetWidth; // Restart the brief flash when two invalid inputs arrive close together.
    flash.classList.add('flash');
  }
  // DOC 090 — Switch the active controls tab and refresh the relevant game hints.
  function chooseTab(next){
    document.querySelectorAll('[data-tab]').forEach(/* DOC 091 — Build or update one entry at a time. */b=>{
      const active=b.dataset.tab===next;
      b.classList.toggle('active',active);b.setAttribute('aria-selected',String(active));
    });
    if(tab!==next)selectedTile=null;
    tab=next;
    el('placementResult').textContent='';
    paintHud();
  }
  // DOC 092 — Check whether the current turn still allows a move.
  function canMove(){
    return !pending && turnIsMine() && !battle.moved && (!online || onlineReady);
  }
  // DOC 093 — Find the clicked square in the list of reachable destinations.
  function legalMove(tile){
    return BattleRules.reachableTiles(stateApi,localPlayerId,ownEffects()).find(/* DOC 094 — Return the first entry that satisfies this condition. */t=>t.x===tile.x&&t.z===tile.z);
  }
  // Preview a route first. This selects a destination without changing the fighter's position.
  // DOC 095 — Preview a route first. This selects a destination without changing the fighter's position.
  function chooseMove(tile,clientX,clientY){
    if(!canMove())return drawInputError(clientX,clientY);
    const legal=legalMove(tile);
    if(!legal)return drawInputError(clientX,clientY);
    if(tab!=='Movement')chooseTab('Movement');
    selectedTile={x:legal.x,z:legal.z};
    paintHud();
    el('placeX').value=legal.x;el('placeZ').value=legal.z;
    el('placementResult').textContent='Move costs '+legal.cost+' stamina. Enter or confirm to move.';
  }
  // Submit the selected tile as a real move for the rules engine to accept or reject.
  // DOC 096 — Submit the selected tile as a real move for the rules engine to accept or reject.
  function confirmMove(tile){
    if(!canMove() || !legalMove(tile))return drawInputError();
    sendAction('move',tile,/* DOC 097 — Apply the small conversion or check shown here for the surrounding code. */()=>drawInputError());
  }
  // Use the same attack command for the keyboard and board-click shortcuts.
  // DOC 098 — Use the same attack command for the keyboard and board-click shortcuts.
  function quickAttack(clientX,clientY){
    const fail=/* DOC 099 — Show brief feedback when the requested board input cannot be used. */()=>drawInputError(clientX,clientY);
    if(pending || !turnIsMine() || battle.acted || (online&&!onlineReady) || !targetIsVisible())return fail();
    const own=ownPlayer(), enemy=gameState.players[opponentId()];
    const {x,z}=own.position, to=enemy.position;
    const type=armed()?'ability':'attack';
    const check=affordableAttack(!!armed());
    if(!check || Math.abs(x-to.x)+Math.abs(z-to.z)>check.rule.range || check.available<check.needed ||
       !BattleRules.clearShot(stateApi,own.position,to))return fail();
    sendAction(type,{},fail);
  }
  // DOC 100 — Forget the previewed destination without moving the fighter.
  function cancelMove() {
    if (pending || !turnIsMine() || battle.moved || tab !== 'Movement') return;
    selectedTile = null;
    updateCharacterInfo.lastCoords = null;
    paintHud();
    el('placementResult').textContent = 'Move selection cleared. No stamina spent.';
  }
  // DOC 101 — Update the button label and pressed state to match the audio setting.
  function paintSound(){
    const enabled=gameAudio.status();
    el('sound-toggle').setAttribute('aria-pressed',String(enabled));
    el('sound-toggle').textContent='Game audio: '+(enabled?'On':'Off');
  }
  el('sound-toggle').addEventListener('click',/* DOC 102 — Run the associated page or game update. Runs when the player clicks. */()=>{gameAudio.toggle();paintSound();});
  paintSound();
  el('arm-infusion').addEventListener('click',armInfusion);
  el('cancel-move').addEventListener('click', cancelMove);
  el('confirm-board-move').addEventListener('click',/* DOC 103 — Preview or confirm the fighter’s requested move. Runs when the player clicks. */()=>{if(selectedTile)confirmMove(selectedTile);});
  // DOC 104 — Send the selected loadout and Ready or Unready choice to the game.
  function setReadyFromMenu(){
    return sendAction('ready', {
      ready:!ownPlayer().character.ready,weapon:el('battle-weapon').value,element:el('battle-element').value,
      points:{...currentPoints()},...(playerName?{name:playerName}:{})
    });
  }
  el('ready-player').addEventListener('click',setReadyFromMenu);
  el('spawn-ready').addEventListener('click',/* DOC 105 — Run the associated page or game update. Runs when the player clicks. */()=>{if(chosenSpawn&&online&&battle?.phase==='deployment')setReadyFromMenu();});
  el('spawn-change').addEventListener('click',/* DOC 106 — Refresh the visible control or its state. Runs when the player clicks. */()=>{
    if(pending||ownPlayer().character.ready)return;
    chosenSpawn=false;
    selectedTile=null;
    el('placementResult').textContent='';
    paintHud();
    canvas.focus({preventScroll:true});
  });
  el('end-turn').addEventListener('click', /* DOC 107 — Send the selected action to the match rules. Runs when the player clicks. */() => sendAction('end'));
  el('rematch').addEventListener('click', /* DOC 108 — Send the selected action to the match rules. Runs when the player clicks. */() => sendAction('rematch'));
  for (const button of document.querySelectorAll('[data-battle-action]')) {
    button.addEventListener('click', /* DOC 109 — Send the selected action to the match rules. Runs when the player clicks. */() => sendAction(button.dataset.battleAction));
  }
  setInterval(/* DOC 110 — Run the next update when the timer or browser frame fires. */() => {
    if (!online && offlineBattle.tick()) reflectOffline();
    const deadline = online ? clockEndsAt : battle?.deadline;
    const current = online ? performance.now() : Date.now();
    el('turn-clock').textContent = ['countdown','battle'].includes(battle?.phase) && deadline !== null ?
      '00:' + String(Math.max(0, Math.ceil((deadline - current) / 1000))).padStart(2, '0') : '--:--';
    if(battle?.phase==='countdown')el('spawn-countdown').textContent=String(Math.max(0,Math.ceil((deadline-current)/1000)));
  }, 100);
  paintHud();
  // DOC 111 — Expand wall descriptions into the individual squares their geometry occupies.
  function occupiedCells(){return layout.obstacles.flatMap(/* DOC 112 — Apply the small conversion or check shown here for the surrounding code. */o=>Array.from({length:o.length},/* DOC 113 — Build or update one entry at a time. */(_,i)=>({x:o.x+(o.axis==='x'?i:0),z:o.z+(o.axis==='z'?i:0),o})));}
  
  //Create a box from (x,y,z) -> (sx,sy,sz) of a color
  // DOC 114 — Handle box for this part of battlefield design.
  function box(x,y,z,sx,sy,sz,color,alpha=1){
    drawShape(model(x,y,z,sx,sy,sz),color,alpha,'box');
  }
  // DOC 115 — Draw a chosen mesh with a transform, color and opacity.
  function drawShape(matrix,color,alpha,shape){
    const mesh=primitives[shape] || primitives.box;
    gl.uniformMatrix4fv(vars.model,false,matrix);
    gl.uniform3fv(vars.color,color);
    gl.uniform1f(vars.alpha,alpha);
    gl.drawArrays(gl.TRIANGLES,mesh.first,mesh.count);
  }
  // DOC 116 — Convert a board coordinate into a position relative to the center of the 3D arena.
  function tileWorld(n){return n-tileOffset;}

  // Show the available starting squares only while the player is choosing where to deploy.
  // DOC 117 — Show the available starting squares only while the player is choosing where to deploy.
  function drawSpawnTiles(){
    if(battle?.phase!=='deployment'||ownPlayer().character.ready||(online&&(!onlineReady||chosenSpawn)))return;
    const glow=[.115,.78,.73];
    setTransparency(true);
    for(const z of stateApi.deploymentRows(localPlayerId))for(let x=0;x<size;x++){
      if(stateApi.canDeploy(localPlayerId,x,z))
        box(tileWorld(x),.118,tileWorld(z),.91,.011,.91,glow,.39);
    }
    setTransparency(false);
  }
  // Only highlight destinations the same rules engine can actually accept.
  // DOC 118 — Only highlight destinations the same rules engine can actually accept.
  function drawMoveableTiles() {
    if (!highlighted.length) return;
    setTransparency(true);
    for (const { x, z } of highlighted) box(tileWorld(x), .12, tileWorld(z), .86, .02, .86, [.22,.72,.88], .6);
    setTransparency(false);
  }

  // Convert a screen click into a 3D ray. In orthographic mode the ray
  // origin moves across the view plane; in perspective its direction changes.
  // Cast an imaginary line from the camera through the mouse position to work out which square was clicked.
  // DOC 119 — Cast an imaginary line from the camera through the mouse position to work out which square was clicked.
  function selectTile(clientX,clientY){
    // Normalize the click to -1…1 in each screen direction.
    const rect=canvas.getBoundingClientRect();
    const x=2*(clientX-rect.left)/rect.width-1;
    const y=1-2*(clientY-rect.top)/rect.height;
    const eye=cameraEye(displayedCamera);
    const backward=normalize(eye.map(/* DOC 120 — Convert each input item into the value the surrounding code needs. Applies once per item. */(value,i)=>value-displayedCamera.target[i]));
    const right=normalize(cross([0,1,0],backward));
    const up=cross(backward,right);
    const forward=backward.map(/* DOC 121 — Convert each input item into the value the surrounding code needs. Applies once per item. */value=>-value);
    const aspect=rect.width/rect.height;
    let origin,direction;

    if (displayedCamera.projection==='ortho'){
      const halfHeight=displayedCamera.distance*.40;
      const halfWidth=halfHeight*aspect;
      origin=eye.map(/* DOC 122 — Convert each input item into the value the surrounding code needs. Applies once per item. */(value,i)=>value+right[i]*x*halfWidth+up[i]*y*halfHeight);
      direction=forward;
    }
    else{
      // Rays fan out from the eye in perspective mode.
      const spread=Math.tan(Math.PI/8);
      direction=normalize(forward.map(/* DOC 123 — Convert each input item into the value the surrounding code needs. Applies once per item. */(value,i)=>value+right[i]*x*spread*aspect+up[i]*y*spread));
      origin=eye;
    }
    // Intersect the ray with the horizontal tile surface, then map to X/Z.
    const distance=direction[1]<0 ? (.105-origin[1])/direction[1] : -1;
    const tile=distance<0?null:{x:Math.floor(origin[0]+direction[0]*distance+half),
      z:Math.floor(origin[2]+direction[2]*distance+half)};
    if(!battle || pending)return;
    if(battle.phase==='battle'){
      const foe=gameState.players[opponentId()].position;
      const clickedVisible=visibleOpponentPose && targetIsVisible() &&
        (BattleInput.rayHitsUnit(origin,direction,visibleOpponentPose.x,visibleOpponentPose.z) ||
        (tile && tile.x===foe.x&&tile.z===foe.z));
      if(clickedVisible)return quickAttack(clientX,clientY);
      if(!tile || !stateApi.isInsideGrid(tile.x,tile.z))return drawInputError(clientX,clientY);
      return chooseMove(tile,clientX,clientY);
    }
    if(battle.phase!=='deployment' || ownPlayer().character.ready)return;
    if(!tile || !stateApi.canDeploy(localPlayerId,tile.x,tile.z))return drawInputError(clientX,clientY);
    if(online)return placeAtSpawn(tile.x,tile.z);
    selectedTile=tile;
    el('placeX').value=tile.x;el('placeZ').value=tile.z;
    el('placementResult').textContent='Spawn tile selected. Press Enter or Choose spawn tile.';
  }

  //Matthew
  //Draw a blue box where a tile is selected
  // DOC 124 — Handle draw selected tile for this part of battlefield design.
  function drawSelectedTile(){
    if(!selectedTile)return;
    const x=tileWorld(selectedTile.x),z=tileWorld(selectedTile.z),y=.12;
    const color=[.22,.84,.96];

    //Could also go with a border, instead of a solid color.
    // box(x,y,z-edge/2+thickness/2,edge,.035,thickness,color);
    // box(x,y,z+edge/2-thickness/2,edge,.035,thickness,color);
    // box(x-edge/2+thickness/2,y,z,thickness,.035,edge,color);
    // box(x+edge/2-thickness/2,y,z,thickness,.035,edge,color);

    setTransparency(true);
    box(x,y,z,1,0.01,1,color)
    setTransparency(false);
  }
  // Precompute matrices once; background remains a draw-only layer.
  const backdrop=RuinsBackdrop.parts.map(/* DOC 125 — Convert each input item into the value the surrounding code needs. Applies once per item. */part=>({
    ...part, matrix:mult(mult(model(...part.position,1,1,1),rotate(part.rotation)),model(0,0,0,...part.size))
  }));
  // Draw decorative ruins and background objects, separate from the board's blocked tiles.
  // DOC 126 — Draw decorative ruins and background objects, separate from the board's blocked tiles.
  function scenery(){
    gl.uniform1i(vars.masonry,1);
    for(const p of backdrop){
      if(p.glow)gl.uniform1i(vars.torch,1);
      drawShape(p.matrix,p.color,1,p.mesh);
      if(p.glow)gl.uniform1i(vars.torch,0);
    }
    gl.uniform1i(vars.masonry,0);
    // The court meets the rock directly. There is no uniform floating rim.
  }
  // DOC 127 — Draw the board's surfaces and other stage geometry.
  function arena(){
    gl.uniform1i(vars.paving,1);
    box(0,.026,0,size,.158,size,[.54,.50,.43]);
    gl.uniform1i(vars.paving,0);
  }
  // DOC 128 — Draw a dark contact shape under an obstacle to ground it visually.
  function obstacleShadow(cx,cz,w,d){
    // Ground-projected geometric shadow; no expensive shadow mapping.
    box(cx+.32,.117,cz+.36,w+.28,.006,d+.24,[.102,.097,.079],.45);
    box(cx+.06,.118,cz+.07,w+.08,.006,d+.06,[.096,.091,.069],.26);
  }
  const obstacleCache=new Map();
  // Draw the stones that make up a wall or pillar at its board position.
  // DOC 129 — Draw the stones that make up a wall or pillar at its board position.
  function obstacleParts(o,alpha){
    const w=o.axis==='x'?o.length:1,d=o.axis==='z'?o.length:1;
    const key=[o.type,o.axis,o.length,o.x,o.z].join(':');
    let art=obstacleCache.get(key);
    if(!art){
      if(obstacleCache.size>150)obstacleCache.clear();
      const cx=tileWorld(o.x)+(w-1)/2,cz=tileWorld(o.z)+(d-1)/2;
      art=BlueprintArena.build(o).map(/* DOC 130 — Convert each input item into the value the surrounding code needs. Applies once per item. */p=>{
        const [x,y,z]=p.offset, [sx,sy,sz]=p.size;
        return {...p,matrix:p.yaw?mult(mult(model(cx+x,y,cz+z,1,1,1),rotate([0,p.yaw,0])),model(0,0,0,sx,sy,sz)):model(cx+x,y,cz+z,sx,sy,sz)};
      });
      obstacleCache.set(key,art);
    }
    for(const p of art)drawShape(p.matrix,p.color,alpha,p.mesh);
  }

  // DOC 131 — Enable or disable blending for transparent drawing.
  function setTransparency(enabled){
    if(enabled){gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);}
    else{gl.depthMask(true);gl.disable(gl.BLEND);}
  }
  // DOC 132 — Refresh descriptive game and map information.
  function updateInfo(){
    document.getElementById('layout-info').textContent=`${size} × ${size} tiles · ${layout.obstacleTiles} blocked tiles · Two-row deployment zones`;
  }
  updateInfo();
  // Mouse interaction modifies only this browser's camera; no network messages.
  let dragging=false,mode='orbit',lastX=0,lastY=0,startX=0,startY=0,pointerMoved=false;
  canvas.addEventListener('contextmenu',/* DOC 133 — Apply the small conversion or check shown here for the surrounding code. */e=>e.preventDefault());
  canvas.addEventListener('pointerdown',/* DOC 134 — Run the associated page or game update. Runs when the player presses on the battlefield. */e=>{
    if(e.button!==0&&e.button!==2)return;
    if(e.button===0)canvas.focus({preventScroll:true});
    dragging=true; mode=e.button===2?'pan':'orbit';
    lastX=startX=e.clientX;lastY=startY=e.clientY;pointerMoved=false;canvas.setPointerCapture(e.pointerId);
    smoothTarget=null;
  });
  canvas.addEventListener('pointermove',/* DOC 135 — Apply the small conversion or check shown here for the surrounding code. */e=>{
    if(!dragging)return;
    const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;
    if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)pointerMoved=true;
    if(mode==='orbit'&&!pointerMoved)return;
    if(mode==='orbit'){
      camera.azimuth-=dx*.007;
      camera.elevation=clamp(camera.elevation+dy*.006,.20,1.39);
    }else{
      const scale=camera.distance*.00115;
      const right=[-Math.sin(camera.azimuth),0,Math.cos(camera.azimuth)];
      const forward=[Math.cos(camera.azimuth),0,Math.sin(camera.azimuth)];
      const mover=isTactical()?panOffset:camera.target;
      const zIndex=isTactical()?1:2;
      const limit=isTactical()?1.5:4.7;
      mover[0]=clamp(mover[0]-right[0]*dx*scale+forward[0]*dy*scale,-limit,limit);
      mover[zIndex]=clamp(mover[zIndex]-right[2]*dx*scale+forward[2]*dy*scale,-limit,limit);
    }
  });
  // DOC 136 — Stop adjusting the camera when the drag ends.
  function endDrag(){dragging=false;}

  // A drag moves the camera. Only a stationary release selects a tile.
  canvas.addEventListener('pointerup',/* DOC 137 — Run the associated page or game update. Runs when the pointer is released. */e=>{
    if(dragging&&mode==='orbit'&&!pointerMoved)selectTile(e.clientX,e.clientY);
    endDrag();
  });
  canvas.addEventListener('pointercancel',endDrag);
  canvas.addEventListener('wheel',/* DOC 138 — Run the associated page or game update. Runs when the scroll wheel moves. */e=>{e.preventDefault();smoothTarget=null;camera.distance=clamp(camera.distance*Math.exp(e.deltaY*.001),isTactical()?7.8:9,isTactical()?preferredDistance()*1.30:Math.max(31,fitDistance()*1.55));},{passive:false});
  // Return to the default view without moving either fighter or changing the match.
  // DOC 139 — Return to the default view without moving either fighter or changing the match.
  function resetCamera(){
    panOffset.fill(0);
    const angle=isTactical()?courtView:defaults;
    smoothTarget={azimuth:angle.azimuth,elevation:angle.elevation,distance:preferredDistance(),target:isTactical()?null:[...defaults.target]};
  }
  // DOC 140 — Switch between orthographic and perspective views.
  function toggleProjection(){combatCamera.cancel();camera.projection=camera.projection==='ortho'?'perspective':'ortho';document.getElementById('projection').textContent=camera.projection==='ortho'?'Perspective (P)':'Orthographic (P)';}
  // DOC 141 — Build a new map for the offline preview and refresh the match display.
  function regenerate(){
    // Try alternate generated layouts if one would overlap a placed character.
    for(let i=0;i<50;i++){
      const next=BattlefieldLayout.generateLayout();
      if(stateApi.setObstacles(next.obstacles)){
        layout=next;updateInfo();
        document.getElementById('placementResult').textContent='New map synced to shared state';
        return;
      }
    }
    document.getElementById('placementResult').textContent='Could not find a clear map for the current player positions';
  }
  const combatView=el('combat-camera-toggle');
  // DOC 142 — Show whether the short automatic close-up is enabled.
  function showCombatCameraOption(){
    combatView.textContent='Combat camera: '+(followCombat?'On':'Off');
    combatView.setAttribute('aria-pressed',String(followCombat));
  }
  combatView.addEventListener('click',/* DOC 143 — Run the associated page or game update. Runs when the player clicks. */()=>{
    followCombat=!followCombat;
    if(!followCombat)combatCamera.cancel();
    showCombatCameraOption();
  });
  showCombatCameraOption();
  document.getElementById('reset').addEventListener('click',resetCamera);
  document.getElementById('projection').addEventListener('click',toggleProjection);
  document.getElementById('layout').addEventListener('click',regenerate);
  window.addEventListener('keydown',/* DOC 144 — Run the associated page or game update. Runs when the player presses a key. */e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||e.defaultPrevented)return;
    const target=e.target;
    if(target instanceof HTMLElement && (target.isContentEditable || target.closest('input, textarea, select')))return;
    const key=e.key.toLowerCase();
    if(key==='r'){ resetCamera(); return; }
    if(key==='p'){ if(!e.repeat)toggleProjection(); return; }
    if(battle?.phase==='deployment'&&!ownPlayer().character.ready&&!pending){
      if(key==='enter'&&!e.repeat&&selectedTile&&!(target instanceof HTMLElement&&target.closest('button, a'))){
        e.preventDefault();
        return placeAtSpawn(selectedTile.x,selectedTile.z);
      }
      const spawnStep=BattleInput.direction(key,camera.azimuth);
      if(online&&onlineReady&&!chosenSpawn&&spawnStep){
        e.preventDefault();
        const from=selectedTile||ownPlayer().position;
        const tile={x:from.x+spawnStep[0],z:from.z+spawnStep[1]};
        if(!stateApi.canDeploy(localPlayerId,tile.x,tile.z))return drawInputError();
        selectedTile=tile;
        canvas.focus({preventScroll:true});return;
      }
    }
    if(battle?.phase!=='battle')return;
    if(key==='escape'){
      combatCamera.cancel();
      if(selectedTile)cancelMove();
      return;
    }
    const step=BattleInput.direction(key,camera.azimuth);
    if(step){
      e.preventDefault();
      if(!canMove())return drawInputError();
      if(displayedCamera!==camera){combatCamera.cancel();displayedCamera=camera;}
      canvas.focus({preventScroll:true});
      const from=selectedTile||ownPlayer().position;
      return chooseMove({x:from.x+step[0],z:from.z+step[1]});
    }
    if(key==='enter'){
      if(e.repeat || !selectedTile || (target instanceof HTMLElement && target.closest('button, a')))return;
      e.preventDefault();return confirmMove(selectedTile);
    }
    if(e.repeat)return;
    if(key==='f'){e.preventDefault();return quickAttack();}
    if(key==='e'){e.preventDefault();return armInfusion();}
  });
  document.querySelectorAll('[data-tab]').forEach(/* DOC 145 — Build or update one entry at a time. */button=>button.addEventListener('click',/* DOC 146 — Run the associated page or game update. Runs when the player clicks. */()=>chooseTab(button.dataset.tab)));
  // Camera and characters animate without changing the host’s game state.
  // Draw one animation frame: update the camera, paint the arena, then show the fighters and their effects.
  // DOC 147 — Draw one animation frame: update the camera, paint the arena, then show the fighters and their effects.
  function draw(time){
    if(smoothTarget){
      camera.azimuth+=(smoothTarget.azimuth-camera.azimuth)*.16;
      camera.elevation+=(smoothTarget.elevation-camera.elevation)*.16;
      camera.distance+=(smoothTarget.distance-camera.distance)*.16;
      if(smoothTarget.target)for(let i=0;i<3;i++)camera.target[i]+=(smoothTarget.target[i]-camera.target[i])*.16;
      if(Math.abs(camera.azimuth-smoothTarget.azimuth)+Math.abs(camera.elevation-smoothTarget.elevation)+Math.abs(camera.distance-smoothTarget.distance)<.005){
        Object.assign(camera,{azimuth:smoothTarget.azimuth,elevation:smoothTarget.elevation,distance:smoothTarget.distance,target:smoothTarget.target?[...smoothTarget.target]:camera.target});smoothTarget=null;
      }
    }
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(w>0&&h>0){
      const tactical=isTactical(), fit=preferredDistance();
      if(lastCameraFit===null){camera.distance=fit;}
      else if(tactical!==lastTactical){
        panOffset.fill(0);
        const angle=tactical?courtView:defaults;
        if(reduceCameraMotion.matches){smoothTarget=null;Object.assign(camera,angle,{distance:fit,target:[0,0,0]});}
        else smoothTarget={...angle,distance:fit,target:tactical?null:[0,0,0]};
      }else if(Math.abs(fit-lastCameraFit)>.001){
        const scale=fit/lastCameraFit;
        camera.distance*=scale;
        if(smoothTarget)smoothTarget.distance*=scale;
      }
      lastTactical=tactical;lastCameraFit=fit;
      canvas.dataset.framing=tactical?'local':'overview';
      const ratio=Math.min(window.devicePixelRatio||1,2);
      const dw=Math.round(w*ratio),dh=Math.round(h*ratio);
      if(canvas.width!==dw||canvas.height!==dh){canvas.width=dw;canvas.height=dh;}
    }
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.clearColor(...RuinsBackdrop.sky,1);
    gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    sightGeometry();
    const player=ownPlayer(), enemy=gameState.players[opponentId()];
    const ownPose=poseTimeline.sample(localPlayerId,time,player,enemy,Boolean(battle?.guarding[localPlayerId]),facing.angle(localPlayerId));
    const enemyPose=poseTimeline.sample(opponentId(),time,enemy,player,Boolean(battle?.guarding[opponentId()]),facing.angle(opponentId()));
    const dt=Math.min(80,Math.max(0,time-(lastFrame??(time-16))));
    lastFrame=time;
    if(isTactical()){
      // The tactical lens follows the rendered pose, so a dash does not snap.
      // Facing affects framing only; authoritative visibility stays below.
      const frame=DungeonCamera.framing({x:ownPose.sightX,z:ownPose.sightZ,yaw:ownPose.sightYaw,size,panX:panOffset[0],panZ:panOffset[1]});
      const aim=frame.target;
      canvas.dataset.edgeFollow=frame.edge?'clamped':'tracking';
      const ease=reduceCameraMotion.matches?1:1-Math.exp(-dt/95);
      for(let i=0;i<3;i++)camera.target[i]+=(aim[i]-camera.target[i])*ease;
    }
    const seen=!(online&&(battle?.phase==='deployment'||battle?.phase==='countdown'))&&
      targetIsVisible({x:ownPose.sightX+tileOffset,z:ownPose.sightZ+tileOffset},ownPose.sightYaw,{x:enemyPose.sightX+tileOffset,z:enemyPose.sightZ+tileOffset});
    visibleOpponentPose=seen?enemyPose:null;
    combatCamera.observe(battle,time,/* DOC 148 — Apply the small conversion or check shown here for the surrounding code. */()=>followCombat&&seen);
    if(!seen)combatCamera.cancel();
    displayedCamera=followCombat?combatCamera.sample(camera,time):camera;
    const close=displayedCamera!==camera;
    if(canvas.dataset.view!==(close?'combat':camera.projection)){
      canvas.dataset.view=close?'combat':camera.projection;
      el('combat-camera-status').hidden=!close;
    }
    const aspect=canvas.width/canvas.height;
    const halfHeight=displayedCamera.distance*.40;
    const proj=displayedCamera.projection==='ortho'
      ?ortho(-halfHeight*aspect,halfHeight*aspect,-halfHeight,halfHeight,.1,120)
      :perspective(Math.PI/4,aspect,.1,120);
    const renderEye=cameraEye(displayedCamera);
    gl.uniform3fv(vars.eye,renderEye);
    gl.uniformMatrix4fv(vars.vp,false,mult(proj,lookAt(renderEye,displayedCamera.target)));
    gl.uniform1i(vars.sight,0);
    gl.uniform1i(vars.backdrop,0);
    gl.uniform3fv(vars.haze,RuinsBackdrop.sky);
    scenery();
    stageSight(ownPose);
    arena();drawSpawnTiles();drawMoveableTiles();drawSelectedTile();
    const airMode=armed()?.mode;
    const preview=airMode && seen && turnIsMine() && !battle.acted &&
      Math.abs(player.position.x-enemy.position.x)+Math.abs(player.position.z-enemy.position.z)<=BattleRules.WEAPONS[player.character.weapon].range &&
      BattleRules.clearShot(stateApi,player.position,enemy.position) && BattleRules.airLanding(stateApi,localPlayerId,airMode);
    if(preview){
      const x=tileWorld(preview.x),z=tileWorld(preview.z), hint=[.68,.55,.25];
      setTransparency(true);
      box(x,.115,z,.83,.006,.83,hint,.15);
      for(const sign of [-1,1]){
        box(x,.122,z+sign*.426,.85,.008,.021,hint,.70);
        box(x+sign*.426,.122,z,.021,.008,.85,hint,.70);
      }
      setTransparency(false);
    }

    const objects=layout.obstacles;
    // Draw projected shadows with blending; they do not change collision rules.
    setTransparency(true);
    for(const o of objects){const w=o.axis==='x'?o.length:1,d=o.axis==='z'?o.length:1;obstacleShadow(tileWorld(o.x)+(w-1)/2,tileWorld(o.z)+(d-1)/2,w,d);}
    for(const pose of (seen?[ownPose,enemyPose]:[ownPose])){
      gl.uniform1i(vars.bootContact,1);
      gl.uniform2f(vars.contactCenter,pose.x+.075,pose.z+.055);
      box(pose.x+.075,.112,pose.z+.055,.99,.004,.84,[.10,.06,.035],.66);
      gl.uniform1i(vars.bootContact,0);
    }
    setTransparency(false);
    gl.uniform1i(vars.masonry,1);
    for(const o of objects)obstacleParts(o,1);
    gl.uniform1i(vars.masonry,0);
    playerModel(localPlayerId,ownPose);
    if(seen)playerModel(opponentId(),enemyPose);
    setTransparency(true);
    // Only draw an opponent's effects while the actor is visible, and never
    // show an impact/projectile through fog to advertise a hidden destination.
    const eye={x:ownPose.sightX+tileOffset,z:ownPose.sightZ+tileOffset};
    const fighters=seen?[[localPlayerId,ownPose],[opponentId(),enemyPose]]:[[localPlayerId,ownPose]];
    for(const [id,pose] of fighters){
      const target=pose.effect?.target;
      const hitVisible=!target||targetIsVisible(eye,ownPose.sightYaw,target);
      const primed=battle?.phase==='battle' && battle.effects?.[id]?.armed;
      const effects=[
        ...BattleMotionFX.dash(pose),
        ...(!reducedMotion&&primed&&!pose.effect?BattleMotionFX.charge(pose,gameState.players[id].character.element,time):[]),
        ...BattleMotionFX.strike(pose,tileOffset,hitVisible,reducedMotion)
      ];
      for (const fx of effects) {
        drawShape(mult(mult(model(...fx.position,1,1,1),rotate(fx.rotation)),model(0,0,0,...fx.size)),fx.color,fx.alpha,fx.mesh);
      }
    }
    setTransparency(false);
    requestAnimationFrame(draw);
  }
  status.textContent = online
    ? 'Connecting to the server…'
    : 'Offline hot-seat: use the viewpoint menu to Ready both sides, then take turns on this screen.';
  if (online) network.connect(/* DOC 149 — Refresh the visible control or its state. */snapshot => {
    if (snapshot.gridSize!==size) {
      status.textContent='Board size mismatch. Run the same preview on the host and both browsers.';
      return;
    }
    // Apply the server's positions together before validating its wall layout.
    // On a rejected layout, restore the previous positions as a pair.
    const previousPositions = Object.fromEntries(Object.entries(gameState.players).map(/* DOC 150 — Convert each input item into the value the surrounding code needs. Applies once per item. */([id, p]) => [id, p.position]));
    for (const id of ['player1', 'player2']) gameState.players[id].position = { ...snapshot.players[id] };
    if (!stateApi.setObstacles(snapshot.layout.obstacles)) {
      for (const id of ['player1', 'player2']) gameState.players[id].position = previousPositions[id];
      status.textContent = 'Server map rejected; refresh to reconnect';
      return;
    }
    layout = snapshot.layout;
    const changedTurn = !battle || battle.turnNumber !== snapshot.battle.turnNumber || battle.phase !== snapshot.battle.phase;
    const firstSnapshot = !battle;
    battle = snapshot.battle;
    if(changedTurn&&battle.phase==='deployment')chosenSpawn=false;
    poseTimeline.ingest(battle,performance.now());
    for (const id of ['player1', 'player2']) Object.assign(gameState.players[id].character, battle.characters[id]);
    connectedCount = snapshot.connected.length;
    clockEndsAt = battle.deadline === null ? null : performance.now() + Math.max(0, battle.deadline - snapshot.serverNow);
    onlineReady = snapshot.connected.includes(localPlayerId);
    if (firstSnapshot) loadSelection();
    if (changedTurn || battle.moved) selectedTile = null;
    updateInfo();
    paintHud();
  }, /* DOC 151 — Refresh the visible control or its state. */message => {
    status.textContent = message;
    if (message.startsWith('Player slot lost') || message.startsWith('Connection lost')) {
      onlineReady = false;
      paintHud();
    }
  });
  requestAnimationFrame(draw);
})();
