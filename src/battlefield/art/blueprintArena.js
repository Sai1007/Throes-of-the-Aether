/* Blueprint geometry. The engine supplies the collision footprints. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  const art=factory();
  if(typeof module==='object'&&module.exports)module.exports=art;
  else root.BlueprintArena=art;
})(globalThis,/* DOC 002 — Builds the visible stonework for walls and pillars from an obstacle description. */function(){
  const ash=[[.60,.55,.48],[.51,.49,.45],[.69,.64,.56],[.57,.55,.49]];
  const moss=[.34,.37,.23], deep=[.36,.34,.29], pale=[.68,.65,.59];
  // Turn a wall or pillar entry into visible layers of stone, including chipped edges and details.
  // DOC 003 — Turn a wall or pillar entry into visible layers of stone, including chipped edges and details.
  function build(o){
    const ans=[];
    const longX=o.type==='wall'&&o.axis==='x';
    const put=/* DOC 004 — Add one stone, ruin, or scenery piece with a size and position. */(u,y,v,w,h,d,tone,mesh='ashlar',yaw=0)=>ans.push({
      offset:longX?[u,y,v]:[v,y,u],size:longX?[w,h,d]:[d,h,w],
      color:tone,mesh,yaw
    });
    if(o.type==='pillar'){
      const tier=/* DOC 005 — Add a centered layer to the top or base of the stone pillar. */(y,w,h,tone)=>put(0,y,0,w,h,w,tone);
      tier(.185,.83,.158,ash[1]);tier(.296,.75,.064,pale);
      tier(.38,.635,.095,deep);tier(.455,.58,.060,pale);
      tier(.965,.463,.997,ash[0]);
      for(const side of [-1,1]){
        put(0,.965,side*.229,.22,.80,.020,deep,'box');
        put(side*.229,.965,0,.020,.80,.22,deep,'box');
        for(const a of [-.092,.092]){
          put(a,.965,side*.246,.032,.88,.028,ash[2],'box');
          put(side*.246,.965,a,.028,.88,.032,ash[2],'box');
        }
        for(const y of [.60,1.33]){
          put(0,y,side*.247,.26,.038,.025,pale,'box');
          put(side*.247,y,0,.025,.038,.26,pale,'box');
        }
        put(0,.985,side*.252,.097,.118,.029,ash[2],'facet',Math.PI/4);
        put(side*.252,.985,0,.029,.118,.097,ash[2],'facet',Math.PI/4);
      }
      tier(1.491,.57,.083,deep);tier(1.56,.66,.070,pale);tier(1.671,.76,.155,ash[2]);
      tier(1.754,.53,.023,deep);tier(1.771,.46,.023,pale);
      put(.22,.126,.27,.20,.037,.15,moss,'facet',.23);
    } else {
      const len=o.length;
      if(!(len>0))return ans;
      put(0,.146,0,len-.035,.085,.645,deep,'box');
      put(0,.398,0,len-.067,.50,.500,deep,'box');
      for(let row=0;row<3;row++){
        const count=Math.max(1,len+(row===1?1:0));
        const first=-len/2+.022,last=len/2-.022;
        let left=first;
        for(let j=0;j<count;j++){
          const end=j===count-1?last:(-len/2+(j+1)*len/count+.095*Math.sin((j+1)*4.6+row*3.4));
          const w=end-left-.016;
          put(left+w/2,.229+.182*row,.011*Math.sin(j*6+row),w,.174,.568+(row===0?.027:0),ash[(j+row)%ash.length],row===2?'ashlar':'box');
          left=end;
        }
      }
      let left=-len/2+.025;
      for(let i=0;i<len+1;i++){
        const end=i===len?len/2-.021:-len/2+(i+1)*len/(len+1)+.063*Math.cos(i*4.8);
        const w=end-left-.019;
        put(left+w/2,.673+(i%3)*.009,0,w,.132,.604,ash[(i+2)%ash.length],'ashlar');
        left=end;
      }
      for(const sign of [-1,1]){
        put(sign*len*.29,.122,sign*.345,.27,.028,.14,moss,'facet',sign*.21);
        put(sign*len*.40,.150,-sign*.345,.105,.073,.107,ash[1],'facet',sign*.37);
      }
    }
    return ans;
  }
  return {build};
});
