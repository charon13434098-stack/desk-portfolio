/* Shared by the browser and the mesh audit. Positions are fractions of the desk scroll. */
function deskPose(r) {
 const ease=(a,b)=>{const u=Math.min(1,Math.max(0,(r-a)/(b-a)));return u*u*(3-2*u)};
 const beat=(a,b,c)=>ease(a,b)-ease(b,c);
 const glance=beat(.081,.127,.164);
 const down=beat(.148,.206,.29);
 const wake=ease(.363,.449)-ease(.792,.845);
 const x=-.77+.94*ease(.423,.47)+.67*ease(.47,.543)-.5*ease(.68,.765);
 const y=.36-.52*ease(.42,.48)-.58*ease(.48,.56);
 const tail=.35*beat(.36,.435,.49)-.092*beat(.49,.524,.576)+.23*beat(.662,.733,.802);
 return {
  lookX:-.76*glance+.81*down,lookY:-.87*down,
  blink:beat(.087,.102,.119),headX:-.63*glance+.65*down,headY:.82*down,
  wake,x:wake*x,y:wake*y,ear:beat(.379,.408,.434)+.75*beat(.456,.48,.507),
  eyes:wake*(1-beat(.48,.495,.51)),swing:tail,
  left:.86*beat(.411,.459,.495),right:.78*beat(.495,.529,.576)
 };
}
if(typeof module!=='undefined')module.exports=deskPose;
