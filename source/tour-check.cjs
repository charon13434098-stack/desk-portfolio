// Regenerate the deformation parameters used in Blender's scroll audit.
const pose=require('../desk-pose.js'),fs=require('node:fs');
const samples=Array.from({length:80},(_,i)=>i+6).concat([10.2,12.7,20.6,40.8,43.5,45.9,49.5,52.4,52.9,73.3]).sort((a,b)=>a-b);
const rows=samples.map(n=>{
 const {headX,headY,swing,wake,x,y,ear,left,right}=pose(n/100);
 return {r:n/100,values:[headX+x*wake*.64,headY,0,swing,0,0,wake,x,y,ear,left,right]};
});
fs.writeFileSync(__dirname+'/tour-poses.json',JSON.stringify(rows));
