// Define the fighter palette and simple parts that attach to the rig. Each part lists a joint, size and offset.
/* Weapon profiles and palette, shared with the skinned fighter renderer. */
(/* DOC 001 — Expose the same helpers in the browser or to Node tests. */function(root,factory){
  const art=factory();
  if(typeof module==='object'&&module.exports)module.exports=art;
  else root.CharacterAppearance=art;
})(globalThis,/* DOC 002 — Lists the armor palette, gear shapes, and offsets that attach to hands and limbs. */function(){
  'use strict';
  const p=/* DOC 003 — Describe one fighter part: its joint, offset, size, material and shape. */(joint,offset,size,material,shape,rotation)=>({joint,offset,size,material,shape,rotation});
  // Profiles: Y, horizontal radius, depth radius, forward center.
  // All meshes are unit-scale and later fitted at the joint.
  const lofts={
    plateHip:[[-.50,.49,.36,0],[-.25,.52,.43,0],[.35,.42,.34,-.02],[.49,.35,.29,-.025]],
    pauldron:[[-.50,.39,.43,0],[-.13,.53,.52,.02],[.23,.50,.49,-.038],[.48,.29,.30,-.07]],
    vambrace:[[-.50,.31,.33,0],[-.21,.39,.39,.02],[.22,.50,.48,.02],[.50,.45,.44,-.02]],
    longsword:[[-.50,.47,.46,0],[.29,.45,.48,0],[.41,.33,.42,0],[.50,.012,.018,0]],
    staffCrystal:[[-.50,.02,.02,0],[-.12,.51,.51,0],[.14,.46,.45,0],[.50,.015,.015,0]],
    staffWood:[[-.50,.38,.39,0],[-.10,.43,.44,0],[.29,.49,.48,0],[.50,.43,.42,0]],
  };
  const weapons={
    Sword:[
      p('gripR',[0,.020,0],[.042,.125,.042],'leather','staffWood'),
      p('gripR',[0,.093,0],[.186,.036,.063],'gold','plateHip'),
      p('gripR',[0,.351,0],[.080,.506,.043],'blade','longsword'),
      p('gripR',[0,-.052,0],[.061,.060,.056],'gold','pauldron')
    ],
    Staff:[
      p('gripR',[0,.105,0],[.046,.795,.048],'wood','staffWood'),
      p('gripR',[0,-.306,0],[.068,.066,.068],'gold','vambrace'),
      p('gripR',[0,.462,0],[.086,.091,.083],'gold','vambrace'),
      p('gripR',[0,.51,0],[.125,.108,.12],'warmSteel','pauldron'),
      p('gripR',[0,.621,0],[.135,.173,.136],'crystal','staffCrystal')
    ]
  };
  const palette={
    champagne:[.50,.437,.326],polished:[.694,.605,.438],warmSteel:[.49,.408,.279],
    darkSteel:[.262,.228,.182],mail:[.132,.138,.131],leather:[.225,.143,.089],
    gold:[.77,.548,.276],shadow:[.038,.032,.027],rust:[.438,.156,.073],
    capeRune:[.45,.70,.62],blade:[.755,.742,.658],wood:[.224,.142,.085],crystal:[.38,.74,.76]
  };
  const metals=['champagne','polished','warmSteel','darkSteel','gold','blade'];
  return {weapons,lofts,palette,metals,weaponOrientation:{Sword:[1.98,0,-.09],Staff:[0,0,0]}};
});
