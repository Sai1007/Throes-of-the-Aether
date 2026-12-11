// List the decorative ruin pieces placed around the board. The gameplay rules do not use this scenery.
/* Grounded torchlit dungeon. The rear walls rise above the court and the
   near walls are cut away so neither player's view is blocked. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  const env=factory();
  if(typeof module==='object'&&module.exports)module.exports=env;
  else root.RuinsBackdrop=env;
})(globalThis,/* DOC 002 — Defines the surrounding decorative ruins and background geometry. */function(){
  const parts=[];
  const shades=[[.57,.51,.42],[.53,.48,.40],[.61,.54,.45],[.50,.46,.39]];
  const put=/* DOC 003 — Add one stone, ruin, or scenery piece with a size and position. */(mesh,x,y,z,w,h,d,color,yaw=0,roll=0,glow=false)=>
    parts.push({mesh,position:[x,y,z],size:[w,h,d],color,rotation:[0,yaw,roll],glow});
  put('box',0,-.36,0,34,.60,34,[.22,.195,.15]);
  put('box',0,-.12,0,10.92,.23,10.92,[.43,.381,.298]);
  for(let side=0;side<4;side++){
    const tall=side===0||side===3;
    for(let row=0;row<(tall?5:1);row++){
      for(let i=0;i<(row%2?11:10);i++){
        const short=row%2&&(i===0||i===10);
        const along=row%2?(i===0?-4.87:i===10?4.87:i-5):i-4.5;
        if(side===0&&row<4&&Math.abs(along)<1.21)continue;
        const w=short?.46:.965, y=.266+.443*row;
        const [x,z]=[[along,-5.29],[5.29,along],[along,5.29],[-5.29,along]][side];
        put('ashlar',x,y,z,side%2?.486:w,.425,side%2?w:.486,shades[(3*i+row+side)%4]);
      }
    }
  }
  // Frame the gate on the rear wall with flush jambs and curved voussoirs.
  for(const sign of [-1,1]){
    for(let i=0;i<4;i++)put('ashlar',sign*.795,.235+i*.426,-5.25,.34,.407,.54,shades[(i+2)%4]);
    for(let i=0;i<5;i++){
      const a=(i+.5)*Math.PI/10;
      put('ashlar',sign*.82*Math.cos(a),1.65+.62*Math.sin(a),-5.25,.32,.31,.56,shades[2],0,-sign*a);
    }
  }
  put('box',0,.91,-6.24,1.96,1.88,.19,[.12,.106,.086]);
  put('ashlar',0,-.015,-5.78,1.34,.10,1.34,[.44,.39,.31]);
  const torches=[[-3.17,1.61,-4.98],[3.17,1.61,-4.98]];
  for(const [x,y,z] of torches){
    put('ashlar',x,y-.126,z,.11,.14,.19,[.24,.165,.094]);
    put('point',x,y,z+.11,.093,.175,.085,[1,.49,.13],.12,.12,true);
  }
  const moss=[[.19,.236,.087],[.26,.28,.105],[.119,.157,.052]];
  for(const [x,z] of [[-4.89,2.4],[-4.87,0],[-4.83,-2.3],[-4.73,-4.52],[-3.1,-4.86],[-2.13,-4.91],[1.71,-4.91],[3.78,-4.87],[4.86,2.6]]){
    for(let i=0;i<3;i++)put('point',x+i*.048,.14+i*.011,z+(i%2)*.078,.066,.115+i*.018,.077,moss[i],.13,.22*(i-1));
  }
  return {parts,torches,sky:[.103,.084,.061]};
});
