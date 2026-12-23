/* Local weights for the single-piece Hunyuan loaf. Shared by both WebGL views. */
window.misoSkin=`
vec3 moveMiso(vec3 p, vec4 pose, vec4 mood, vec4 anim){
 mat2 local=mat2(cos(.59),sin(.59),-sin(.59),cos(.59));
 vec3 a=(p-vec3(.342,.19,.86412))/.465;
 a.xy=local*a.xy;
 float neck=smoothstep(.148,.348,a.z)*(1.-smoothstep(-.19,.085,a.y));
 vec3 d=a-vec3(-.036,-.194,.306);
 vec3 m=cross(vec3(-.122*pose.z,.061*pose.y,.181*pose.y),d)*neck*pose.x;
 m.z+=(.022*pose.x+.008*anim.w)*neck+.006*anim.z*smoothstep(.13,.35,a.z);
 float ear=smoothstep(.516,.65,a.z)*smoothstep(.087,.169,abs(a.x+.039));
 m+=vec3(.021*sign(a.x+.039),-.028,-.013)*ear*pose.w;
 float paw=(1.-smoothstep(.065,.193,a.z))*(1.-smoothstep(-.372,-.216,a.y));
 float l=(1.-smoothstep(.04,.127,abs(a.x+.116)))*mood.x;
 float r=(1.-smoothstep(.04,.127,abs(a.x-.045)))*mood.y;
 m+=vec3(.013*(r-l),-.069*(l+r),.068*(l+r))*paw;
 float tip=smoothstep(.188,.333,a.x)*(1.-smoothstep(.092,.228,a.z))*(1.-smoothstep(.16,.425,a.y));
 float sw=clamp(anim.y,-.115,.435);
 m+=vec3(.181*sw,-.059*sw,.181*max(0.,sw))*tip;
 m.xy=transpose(local)*m.xy;
 return p+.465*m;
}
`;
