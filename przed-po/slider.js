const stage=document.getElementById('stage'),bar=document.getElementById('bar'),play=document.getElementById('play');
let playing=false,frame=0,start=null;
function setSplit(number){
  const value=Math.min(100,Math.max(0,number));
  bar.value=value;
  stage.style.setProperty('--cut',value+'%');
  stage.querySelector('.left').hidden=value<12;
  stage.querySelector('.right').hidden=value>88;
  bar.setAttribute('aria-valuetext',Math.round(value)+'% before photo');
}
function stop(){playing=false;cancelAnimationFrame(frame);start=null;play.textContent='Play slideshow'}
function animate(time){
  if(!playing)return;
  if(start===null)start=time;
  const elapsed=time-start;
  const progress=Math.min(1,Math.max(0,(elapsed-900)/3400));
  setSplit(100*(1+Math.cos(Math.PI*progress))/2);
  if(elapsed>=5800){setSplit(100);start=time}
  frame=requestAnimationFrame(animate);
}
play.onclick=()=>{if(playing){stop();return}playing=true;start=null;play.textContent='Stop slideshow';frame=requestAnimationFrame(animate)};
bar.oninput=()=>{stop();setSplit(Number(bar.value))};
function drag(event){const box=stage.getBoundingClientRect();setSplit((event.clientX-box.left)*100/box.width)}
stage.onpointerdown=e=>{if(!e.isPrimary||e.button!==0)return;stop();stage.setPointerCapture(e.pointerId);drag(e)};
stage.onpointermove=e=>{if(stage.hasPointerCapture(e.pointerId))drag(e)};
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
setSplit(50);
