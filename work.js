/* The Work link and the fourth case. */
(()=>{
'use strict';
// Work goes straight to the disks. Do not replay the desk on the way.
for(const a of document.querySelectorAll('.to-work'))a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
 root.style.scrollBehavior='auto';
 setTimeout(()=>root.style.scrollBehavior='',450);
});
$('.ledger-check').onclick=function(){
 const on=toggle(this);$('.ledger').classList.toggle('checked',on);
 $('.outcome span').textContent=on?'No log entry yet. A permit isn’t proof.':'Repaired and shining?';
 this.textContent=on?'Reset the file':'Check the outcome';ping(on?392:587);
};
})();
