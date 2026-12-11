/* Authored fighter surfaces in bind space. Joint weights bridge bends in the
   undersuit; fitted plate shells remain rigid. No image or sprite is drawn. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  const api=factory();
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.FighterMesh=api;
})(globalThis,/* DOC 002 — Builds the live fighter armor and cloth mesh and updates its vertices to follow the animated joints. */function(){
  'use strict';
  const sub=/* DOC 003 — Subtract one 3D point from another to obtain an offset. */(a,b)=>a.map(/* DOC 004 — Convert each input item into the value the surrounding code needs. Applies once per item. */(v,i)=>v-b[i]);
  const cross=/* DOC 005 — Find a direction perpendicular to two input directions. */(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const unit=/* DOC 006 — Scale a vector to length one for consistent direction or lighting math. */a=>{const l=Math.hypot(...a)||1;return a.map(/* DOC 007 — Convert each input item into the value the surrounding code needs. Applies once per item. */v=>v/l);};
  const lerp=/* DOC 008 — Blend from the first value toward the second by the given fraction. */(a,b,t)=>a+(b-a)*t;
  const materials={
    mail:[[.185,.172,.151],2], hide:[[.28,.174,.097],2],
    steel:[[.74,.635,.477],1], rim:[[.85,.743,.543],1],
    lower:[[.54,.456,.346],1], shade:[[.026,.023,.020],2],
    red:[[.43,.146,.073],2], hem:[[.64,.311,.157],2], rune:[[.4,.7,.6],3],
    darkSteel:[[.36,.323,.263],1], gilt:[[.83,.563,.261],1]
  };
  // Make armor, cloth, and weapon surfaces from points and triangles fitted around the fighter's joints.
  // DOC 009 — Make armor, cloth, and weapon surfaces from points and triangles fitted around the fighter's joints.
  function build(joints){
    const bind={};
    for(const [j,p,o] of joints)bind[j]=p?o.map(/* DOC 010 — Convert each input item into the value the surrounding code needs. Applies once per item. */(x,i)=>x+bind[p][i]):o;
    const batches=Object.fromEntries(Object.keys(materials).map(/* DOC 011 — Convert each input item into the value the surrounding code needs. Applies once per item. */m=>[m,[]]));
    const v=/* DOC 012 — Record a mesh point and which joints will move it. */(pos,j='spine',other=j,blend=0,cape=0)=>({pos,j,other,blend,cape});
    const at=/* DOC 013 — Place a mesh point relative to a named joint. */(j,x,y,z,other=j,blend=0)=>v([x,y,z].map(/* DOC 014 — Convert each input item into the value the surrounding code needs. Applies once per item. */(n,i)=>n+bind[j][i]),j,other,blend);
    // DOC 015 — Add one triangle and calculate the surface direction for lighting.
    function tri(m,a,b,c,smooth){
      const n=unit(cross(sub(b.pos,a.pos),sub(c.pos,a.pos)));
      if(Math.hypot(...n)<.1)return;
      for(const q of [a,b,c])batches[m].push({...q,n:smooth&&q.n?q.n:n});
    }
    // DOC 016 — Draw a four-corner patch as two triangles.
    function q(m,a,b,c,d,smooth=false){
      tri(m,a,b,c,smooth);tri(m,a,c,d,smooth);
    }
    // Profile rings describe the distinct anatomical widths from bottom to
    // top. The center can move each row to sculpt heels, knees and sternum.
    // Join rings of points to create a curved surface such as a helmet or armored plate.
    // DOC 017 — Join rings of points to create a curved surface such as a helmet or armored plate.
    function shell(m,rows,segments=12,opt={}){
      const layers=rows.map(/* DOC 018 — Convert each input item into the value the surrounding code needs. Applies once per item. */(row,r)=>Array.from({length:segments},/* DOC 019 — Build or update one entry at a time. */(_,s)=>{
          const [j,y,rx,rz,x=0,z=0,other=j,w=0]=row;
          const a=(s+(opt.phase??.5))/segments*Math.PI*2;
          const x1=Math.sin(a),z1=Math.cos(a);
          const ridge=opt.ridge&&z1>0?opt.ridge*z1**8:0;
          const vert=at(j,x+x1*rx,y+(opt.drop||0)*x1-(opt.sideFall||0)*x1*x1,z+z1*rz+ridge,other,w);
          const l=rows[Math.max(0,r-1)], h=rows[Math.min(rows.length-1,r+1)];
          // Normal follows the fitted surface, including the height slope at the waist and shoulders.
          const dy=(h[1]+bind[h[0]][1])-(l[1]+bind[l[0]][1]);
          const dr=[(h[2]-l[2])*x1,dy,(h[3]-l[3])*z1+((h[5]||0)-(l[5]||0))];
          vert.n=unit(cross([rx*z1,(opt.drop||0)*z1+(opt.sideFall||0)*-2*x1*z1,-rz*x1],dr));
          if(dy<=0)vert.n=unit([x1/(rx||1),0,z1/(rz||1)]);
          return vert;
        })
      );
      for(let r=0;r<layers.length-1;r++)for(let i=0;i<segments;i++){
        const l=layers[r],h=layers[r+1],k=(i+1)%segments;
        q(m,l[i],l[k],h[k],h[i],opt.smooth);
      }
      for(let i=1;i<segments-1;i++){
        tri(m,layers[0][0],layers[0][i+1],layers[0][i]);
        const top=layers.at(-1);tri(m,top[0],top[i],top[i+1]);
      }
    }
    shell('mail',[
      ['pelvis',-.094,.087,.069],['pelvis',-.062,.125,.088],['pelvis',-.016,.133,.095],
      ['pelvis',.025,.114,.085,0,0,'spine',.25],
      ['spine',.037,.102,.076,0,0,'pelvis',.15],['spine',.102,.120,.089],
      ['spine',.155,.144,.105],['spine',.202,.155,.095],['spine',.234,.145,.078],
      ['spine',.259,.109,.066],['spine',.279,.067,.059],
      ['head',.052,.043,.043,0,0,'spine',.40]
    ],24,{smooth:true,sideFall:.012});
    // The edge rolls into the ribs rather than ending on a horizontal shoulder shelf.
    shell('steel',[
      ['spine',.058,.105,.088,0,.012],['spine',.077,.110,.093,0,.014],
      ['spine',.111,.120,.103,0,.015],['spine',.151,.142,.111,0,.017],
      ['spine',.187,.153,.108,0,.013],['spine',.223,.145,.091,0,.008],
      ['spine',.254,.095,.079,0,.005],['spine',.265,.074,.064,0,.002]
    ],22,{ridge:.013,smooth:true,sideFall:.033});
    shell('lower',[
      ['spine',.020,.102,.084],['spine',.039,.109,.092],
      ['spine',.061,.119,.099],['spine',.072,.119,.098]
    ],20,{smooth:true,sideFall:.014});
    shell('hide',[
      ['pelvis',.020,.113,.088],['pelvis',.028,.125,.098],
      ['pelvis',.052,.120,.097],['pelvis',.056,.113,.091]
    ],20,{smooth:true});
    // DOC 020 — Draw a small panel with its corners ordered to face outward.
    function patch(m,j,a,b,c,d){
      const winding=(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
      const corners=(winding<0?[d,c,b,a]:[a,b,c,d]).map(/* DOC 021 — Convert each input item into the value the surrounding code needs. Applies once per item. */pt=>at(j,...pt));
      q(m,...corners);
    }
    // DOC 022 — Fill a flat visible surface using triangles connected to its first corner.
    function front(m,j,vertices){
      const vtx=vertices.map(/* DOC 023 — Convert each input item into the value the surrounding code needs. Applies once per item. */pt=>at(j,...pt));
      for(let i=1;i<vtx.length-1;i++)tri(m,vtx[0],vtx[i],vtx[i+1]);
    }
    // DOC 024 — Add a small decorative pin to the armor.
    function pin(j,x,y,z,r=.012){
      const center=at(j,x,y,z+.007);
      for(let i=0;i<7;i++){
        const atAngle=/* DOC 025 — Find one point around the rim of the decorative pin. */k=>at(j,x+r*Math.cos(k*2*Math.PI/7),y+r*Math.sin(k*2*Math.PI/7),z);
        tri('gilt',center,atAngle(i),atAngle(i+1));
      }
    }
    // DOC 026 — Build a curved armor band from rows of sample points.
    function band(j,rows,span,m,materialEdge='rim'){
      const C=16;
      const vtx=/* DOC 027 — Calculate a point around one row of the curved band. */(r,k)=>{
        const [rx,rz,y,fall=0,center=0]=rows[r], angle=span*(2*k/C-1);
        return at(j,rx*Math.sin(angle),y-fall*Math.sin(angle)**2,center+rz*Math.cos(angle));
      };
      for(let r=0;r<rows.length-1;r++)for(let k=0;k<C;k++){
        q(r===0?materialEdge:m,vtx(r,k),vtx(r,k+1),vtx(r+1,k+1),vtx(r+1,k));
      }
    }
    // Overlapping abdominal armor. Each plate is curved and rolled, with
    // a darker join underneath, not an empty zone between chest and legs.
    for(let i=0;i<3;i++){
      const y=.004+i*.028, w=.113+i*.009;
      band('spine',[[w,.093,y,.008,.018],[w+.007,.097,y+.007,.009,.018],
        [w+.007,.091,y+.019,.010,.018],[w+.002,.087,y+.031,.009,.018]],1.42,i%2?'lower':'steel');
    }
    patch('gilt','pelvis',[-.036,.016,.117],[.036,.016,.117],[.033,.057,.113],[-.033,.057,.113]);
    patch('hide','pelvis',[-.024,.022,.118],[.024,.022,.118],[.024,.049,.115],[-.024,.049,.115]);
    patch('rim','pelvis',[-.004,.030,.120],[.035,.030,.120],[.035,.037,.120],[-.004,.037,.120]);
    // Ridged chest piece and a worn diagonal scabbard strap.
    patch('lower','spine',[-.116,.191,.096],[0,.140,.147],[0,.154,.147],[-.120,.206,.101]);
    patch('lower','spine',[0,.140,.147],[.116,.191,.096],[.120,.206,.101],[0,.154,.147]);
    patch('hide','spine',[-.131,.230,.089],[-.113,.255,.099],[-.050,.205,.132],[-.068,.184,.129]);
    patch('hide','spine',[-.068,.184,.129],[-.050,.205,.132],[.053,.124,.132],[.035,.102,.129]);
    patch('hide','spine',[.035,.102,.129],[.053,.124,.132],[.093,.080,.108],[.077,.061,.107]);
    pin('spine',-.082,.220,.119,.013);pin('spine',.081,.215,.115,.013);
    // Forged helm: crowned skull, a raised brow and an angular hinged face.
    // The long dark channel runs over the front and turns onto both temples.
    shell('lower',[
       ['head',.043,.050,.050,0,.008],['head',.077,.072,.074,0,.006],
       ['head',.112,.079,.080,0,.002],['head',.138,.079,.077,0,-.004],
       ['head',.156,.079,.074,0,-.006],['head',.179,.073,.069,0,-.010],
       ['head',.200,.055,.056,0,-.014],['head',.214,.024,.030,0,-.019]
    ],22,{smooth:true});
    band('head',[[.072,.070,.112,.004,.013],[.084,.080,.125,.009,.011],
      [.083,.081,.143,.010,.010],[.075,.074,.156,.009,.006]],1.54,'shade','darkSteel');
    band('head',[[.086,.087,.142,.010,.009],[.087,.089,.151,.009,.009],
      [.080,.083,.161,.008,.006],[.074,.076,.169,.006,.001]],1.55,'steel','rim');
    const chin=[0,.044,.092],point=[0,.106,.129],top=[0,.123,.114];
    front('steel','head',[[-.065,.111,.058],[-.066,.058,.058],chin,point,top]);
    front('lower','head',[point,chin,[.066,.058,.058],[.065,.111,.058],top]);
    front('rim','head',[[0,.070,.111],[.012,.082,.119],[.009,.107,.123],top,point]);
    patch('shade','head',[-.042,.077,.090],[-.033,.079,.101],[-.031,.090,.106],[-.039,.089,.098]);
    patch('shade','head',[.031,.079,.104],[.040,.076,.091],[.039,.090,.100],[.031,.091,.109]);
    pin('head',-.075,.128,.057,.010);pin('head',.075,.128,.057,.010);
    // A short crest of forged steel, not a round toy head or ornamental plume.
    shell('steel',[['head',.174,.018,.062,0,-.011],['head',.195,.019,.047,0,-.012],
      ['head',.218,.014,.035,0,-.013],['head',.225,.007,.023,0,-.014]],12,{smooth:true});
    // Cloth cowl transitions into the cape at the shoulder, instead of a flat collar.
    shell('red',[
      ['spine',.239,.158,.101,0,-.021],['spine',.252,.153,.107,0,-.020],
      ['spine',.267,.113,.097,0,-.014],['spine',.294,.069,.062,0,-.006],
      ['spine',.305,.062,.057]
    ],22,{smooth:true,sideFall:.029,drop:-.012});
    shell('rim',[['spine',.240,.016,.009,.104,.101],['spine',.253,.022,.010,.104,.100],
      ['spine',.270,.015,.008,.102,.094]],8);
    for(const s of ['L','R']){
      const sign=s==='L'?-1:1;
      const sh='shoulder'+s, el='elbow'+s, wr='wrist'+s, hi='hip'+s, kn='knee'+s, an='ankle'+s;
      // One undersleeve, with rings on both sides of the weighted elbow and wrist.
      shell('mail',[
        [wr,-.007,.033,.038,0,.010],[wr,.022,.036,.038,0,0,el,.18],
        [el,-.121,.039,.044],[el,-.060,.051,.054],[el,-.015,.050,.047,0,0,sh,.17],
        [el,.017,.046,.047,0,0,sh,.64],[sh,-.143,.052,.055],
        [sh,-.068,.059,.068,0,-.003],[sh,-.010,.062,.063,0,0,'spine',.21],
        [sh,.028,.053,.052,-sign*.012,0,'spine',.45]
      ],14,{smooth:true});
      for(let band=0;band<3;band++){
        const panel=/* DOC 028 — Shape one point of the curved armor panel. */(step,row)=>{
          const a=(step/14-.50)*Math.PI*1.12;
          const taper=Math.sin(Math.PI*step/14)**.60;
          const t=row/4,r=.066+.010*Math.sin(Math.PI*t)+.004*(1-band);
          const arch=.057*taper, bottom=-.035-band*.023;
          const y=bottom+(1-t)*arch-.022*Math.cos(a);
          const pt=at(sh,sign*Math.cos(a)*r,y,Math.sin(a)*r*.91);
          pt.n=[sign*Math.cos(a),.23*(1-t),Math.sin(a)];
          return pt;
        };
        for(let c=0;c<14;c++)for(let row=0;row<4;row++){
          const corners=[panel(c,row),panel(c+1,row),panel(c+1,row+1),panel(c,row+1)];
          q(row===3?'rim':band===1?'lower':'steel',...(sign>0?corners:corners.reverse()),true);
        }
      }
      shell('steel',[[el,-.152,.040,.045,0,.001],[el,-.142,.047,.047,0,.003],
        [el,-.083,.058,.059,0,.007],[el,-.048,.052,.056,0,.003]],10,{ridge:.011});
      shell('hide',[[wr,-.062,.025,.038,-sign*.003,.015],[wr,-.043,.035,.044,0,.016],[wr,-.015,.041,.040,0,.012],[wr,.012,.033,.034]],12,{smooth:true});
      shell('hide',[[wr,-.043,.011,.019,-sign*.037,.034],[wr,-.025,.016,.024,-sign*.032,.028],[wr,.002,.011,.017,-sign*.029,.022]],10);
      // One trouser leg bends at the knee, with a short overlap at the hips.
      shell('mail',[
        [an,-.005,.040,.048],[an,.040,.043,.049,0,0,kn,.12],
        [kn,-.151,.045,.052,0,-.008],[kn,-.083,.055,.064,0,-.014],
        [kn,-.023,.053,.059,0,.006,hi,.12],[kn,.019,.058,.062,0,.004,hi,.68],
        [hi,-.151,.061,.069,0,.001],[hi,-.090,.070,.080,0,-.005],
        [hi,-.023,.074,.087,-sign*.015,-.005,'pelvis',.23],[hi,.032,.067,.079,-sign*.027,-.004,'pelvis',.57]
      ],16,{smooth:true});
      // Tassets overlap the thigh plates while leaving the hip and knee free
      // to bend. The boots use dark leather below contrasting metal.
      for(let i=0;i<3;i++){
        const y=-.10+i*.030,w=.065+i*.006;
        band(hi,[[w-.008,.074,y,.006,.017],[w,.083,y+.009,.008,.016],
          [w+.004,.081,y+.023,.010,.014],[w,.075,y+.037,.012,.010]],1.18,i===1?'lower':'steel');
      }
      band(hi,[[.052,.075,-.178,.008,.009],[.060,.082,-.162,.005,.007],
        [.068,.083,-.116,.009,.006],[.064,.076,-.092,.008,.005]],1.15,'lower');
      shell('darkSteel',[[kn,-.156,.046,.057,0,.010],[kn,-.139,.051,.062,0,.015],
        [kn,-.076,.059,.071,0,.021],[kn,-.035,.060,.063,0,.014]],14,{smooth:true});
      band(kn,[[.044,.070,-.145,.010,.021],[.053,.076,-.135,.011,.024],
        [.059,.083,-.080,.013,.018],[.061,.079,-.044,.011,.015]],1.56,'steel');
      patch('rim',kn,[-.007,-.137,.098],[.007,-.137,.098],[.010,-.067,.107],[-.008,-.062,.106]);
      shell('steel',[[kn,-.043,.044,.049,0,.030],[kn,-.024,.056,.062,0,.033],[kn,-.005,.063,.060,0,.031],
        [kn,.014,.053,.050,0,.025],[kn,.030,.031,.029,0,.012]],16,{ridge:.012,smooth:true});
      pin(kn,sign*.028,-.004,.090,.010);
      shell('hide',[[an,-.078,.047,.087,0,.038],[an,-.065,.054,.094,0,.041],
        [an,-.038,.053,.086,0,.037],[an,-.012,.047,.063,0,.015],[an,.044,.044,.055]],
        14,{smooth:true});
      // Foot armor overlaps in toe-to-ankle order.
      for(let k=0;k<3;k++){
        const zz=.103-k*.025, y=-.052+k*.006;
        shell(k===1?'lower':'steel',[[an,-.074,.047,.036,0,zz],
          [an,y,.053,.039,0,zz],[an,y+.010,.045,.034,0,zz-.003]],12,{smooth:true});
      }
      band(el,[[.035,.043,-.153,.002,.023],[.045,.049,-.140,.007,.024],
        [.054,.054,-.075,.009,.018],[.051,.043,-.052,.009,.015]],1.53,'steel');
      for(let k=0;k<3;k++){
        const y=-.053+k*.018;
        band(wr,[[.028,.031,y,.004,.014],[.037,.038,y+.005,.004,.014],
          [.038,.036,y+.014,.005,.011]],1.30,k===1?'lower':'steel');
      }
    }
    // Full, shaped cape. Rounded shoulder edges wrap the body; irregular
    // longitudinal folds grow toward the hem instead of pivoting a rectangle.
    const H=14,W=24;
    // Shape the cape as a folded sheet rather than a flat rectangle.
    // DOC 029 — Shape the cape as a folded sheet rather than a flat rectangle.
    function drape(u,t){
      const sb=Math.sin(u*Math.PI*.5),ease=t*t*(3-2*t);
      const wide=lerp(.162,.222,ease)+.023*Math.sin(t*Math.PI);
      const x=u*wide + t*t*.077;
      const y=.267-.638*t-.071*u*u*(1-t)+ease*(.043*Math.sin(u*4.8+.25)+.068*sb*sb);
      const back=-.115-.191*t-.048*ease+.052*(1-t)**2*u*u;
      const fold=(.013+.037*t)*Math.sin(10.5*u+1.05*t)+(.008+.014*t)*Math.sin(20*u+.4+t*2);
      return at('spine',x,y,back+fold, 'pelvis',.10*t);
    }
    const cv=/* DOC 030 — Calculate a cape point and retain how far it is from the top for animation. */(u,t,dz=0)=>{const c=drape(u,t);c.cape=t;c.pos[2]+=dz;return c;};
    for(let i=0;i<H;i++)for(let k=0;k<W;k++){
      const t=i/H,T=(i+1)/H,u=2*k/W-1,U=2*(k+1)/W-1;
      const a=cv(u,t),b=cv(U,t),c=cv(U,T),d=cv(u,T);
      const m=i===H-1||k===0||k===W-1?'hem':'red';
      q(m,a,b,c,d);q(m,d,c,b,a);
    }
    // Narrow embroidered lines, visible only on the outward face.
    for(const sign of [-1,1])for(let i=0;i<10;i++){
      const t=.33+i*.06,T=t+.06;
      const u=sign*(.66+.045*Math.sin(i*.8)), U=sign*(.66+.045*Math.sin((i+1)*.8));
      q('rune',cv(u-.009,t,-.003),cv(u+.009,t,-.003),cv(U+.009,T,-.003),cv(U-.009,T,-.003));
    }
    let offset=0;
    const ranges=[];
    for(const [material,points] of Object.entries(batches)){
      ranges.push({material,first:offset,count:points.length});offset+=points.length;
    }
    // Return vertex data with two named influences and precomputed local
    // offsets. Positions and normals are blended in world space at draw time.
    const vertices=Object.values(batches).flat().map(/* DOC 031 — Convert each input item into the value the surrounding code needs. Applies once per item. */({pos,j,other,blend,cape,n})=>
      ({a:sub(pos,bind[j]),b:sub(pos,bind[other]),j,other,blend,cape,n}));
    return {vertices,ranges};
  }
  // Move surface points with the animated joints and add a small amount of cape motion.
  // DOC 032 — Move surface points with the animated joints and add a small amount of cape motion.
  function skin(mesh,frames,output,clock=0,travel=0){
    for(let i=0,k=0;i<mesh.vertices.length;i++,k+=6){
      const {a,b,j,other,blend,cape,n}=mesh.vertices[i], f=frames[j],g=frames[other];
      const flex=cape*cape*(Math.sin(clock/430)*.012-travel*.15);
      for(let d=0;d<3;d++){
        const p=f[d]*a[0]+f[d+4]*a[1]+f[d+8]*(a[2]+flex)+f[d+12];
        const q=g[d]*b[0]+g[d+4]*b[1]+g[d+8]*(b[2]+flex)+g[d+12];
        output[k+d]=lerp(p,q,blend);
        const an=f[d]*n[0]+f[d+4]*n[1]+f[d+8]*n[2],bn=g[d]*n[0]+g[d+4]*n[1]+g[d+8]*n[2];
        output[k+3+d]=lerp(an,bn,blend);
      }
    }
    return output;
  }
  return {build,skin,materials};
});
