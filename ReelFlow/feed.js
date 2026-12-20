(() => {
const site = location.hostname.replace(/^www\./,'').split('.')[0];
const routes = {
  instagram:/^\/reels?(\/|$)/,
  youtube:/^\/shorts(\/|$)/,
  facebook:/^\/reels?(\/|$)/,
  tiktok:/^\/(?:$|(?:foryou|following|explore|friends)(?:\/|$)|@[^/]+\/video\/\d+)/
};
const buttons = {
  youtube:'#navigation-button-down button, ytd-reel-video-renderer[is-active] button[aria-label="Next video"]',
  instagram:'[aria-label="Next reel" i],svg[aria-label="Down chevron" i]',
  facebook:'[aria-label="Next reel" i],[aria-label="Next video" i]',
  tiktok:'[data-e2e="arrow-right"],[aria-label="Go to next video" i],[aria-label="Next video" i]'
};
const onFeed = () => routes[site]?.test(location.pathname);
const editing = () => document.activeElement?.matches('input,textarea,select,[contenteditable]:not([contenteditable=false])');
function visible(el) {
  const r = el.getBoundingClientRect();
  return r.width && r.height && r.bottom>0 && r.top<innerHeight && r.left<innerWidth && r.right>0 &&
    getComputedStyle(el).visibility==='visible';
}
function activeVideo(){
  let best, score=0;
  for(const v of document.querySelectorAll('video')){
    if(!visible(v)) continue;
    const r=v.getBoundingClientRect();
    const height=Math.min(innerHeight,r.bottom)-Math.max(0,r.top);
    if(height<Math.min(innerHeight,r.height)*.5 || r.width<150) continue;
    const area=height*(Math.min(innerWidth,r.right)-Math.max(0,r.left));
    const rank=area*(v.paused && !v.ended ? 1 : 2);
    if(rank>score){best=v; score=rank}
  }
  return best;
}
function next(v){
  for(const el of document.querySelectorAll(buttons[site])){
    const button=el.closest('button,[role=button]');
    if(button && visible(button) && !button.disabled && button.getAttribute('aria-disabled')!=='true'){
      button.click(); return;
    }
  }
  // Prefer the nearest vertically scrolling feed over scrolling the entire page.
  for(let p=v.parentElement;p;p=p.parentElement){
    if(!/auto|scroll/.test(getComputedStyle(p).overflowY) || p.clientHeight<240 ||
       p.scrollHeight-p.scrollTop-p.clientHeight<40) continue;
    const below=[...p.querySelectorAll('video')].filter(x=>x!==v && x.clientWidth>=150 &&
      x.getBoundingClientRect().top>=v.getBoundingClientRect().bottom-10)
      .sort((a,b)=>a.getBoundingClientRect().top-b.getBoundingClientRect().top)[0];
    if(below) below.scrollIntoView({block:'center',behavior:'smooth'});
    else p.scrollBy({top:p.clientHeight,behavior:'smooth'});
    return;
  }
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown',
    {key:'ArrowDown',code:'ArrowDown',keyCode:40,which:40,bubbles:true,cancelable:true}));
}
let prefs={...defaults}, state, lock=0;
const reset=()=>{state=null};
chrome.storage.local.get(defaults,values=>{prefs=values});
chrome.storage.onChanged.addListener((changes,area)=>{
  if(area!=='local') return;
  for(const key in changes) prefs[key]=changes[key].newValue ?? defaults[key];
  reset();
});
chrome.runtime.onMessage.addListener((msg,_,reply)=>{
  if(msg==='status') reply({site,feed:onFeed(),video:!!activeVideo()});
});
document.addEventListener('keydown',e=>{
  if(!onFeed() || editing() || e.repeat) return;
  if(e.altKey && e.shiftKey && e.code==='KeyR'){
    e.preventDefault(); chrome.storage.local.set({enabled:!prefs.enabled});
  } else if(['ArrowDown','ArrowUp','PageDown','PageUp'].includes(e.key)) reset();
});
for(const event of ['wheel','touchstart','pointerdown','visibilitychange'])
  document.addEventListener(event,reset,{capture:true,passive:true});
const panels='ytd-engagement-panel-section-list-renderer[visibility="ENGAGEMENT_PANEL_VISIBILITY_EXPANDED"],[data-e2e="comment-list"],[aria-label="Comments" i][role="region"],[aria-label="Comments" i][role="dialog"],[aria-label*="comment" i][contenteditable=true],textarea[placeholder*="comment" i],[role=button][aria-label*="comment" i][aria-expanded=true]';
function tick(){
  const now=performance.now();
  if(!prefs.enabled || !prefs[site] || !onFeed() || document.hidden || editing()) return reset();
  if(now<lock) return;
  const v=activeVideo();
  if(!v || (v.paused && !v.ended) || (prefs.comments && [...document.querySelectorAll(panels)].some(visible))) return reset();
  const t=v.currentTime, d=v.duration, id=location.pathname+'|'+v.currentSrc;
  if(!state || state.v!==v || state.id!==id)
    state={v,id,last:t,elapsed:0,due:null,done:false};
  const s=state;
  if(s.done) return;
  const delta=t-s.last;
  const loop=Number.isFinite(d) && d>0 && s.last>d*.8 && d-s.last<.65 && t<.65 && delta<0;
  if(delta>0 && delta<1.5) s.elapsed+=delta/Math.max(.1,v.playbackRate);
  s.last=t;
  if(s.due===null && (v.ended || (prefs.mode==='smart' ? loop : s.elapsed>=prefs.seconds)))
    s.due=now+prefs.delay*1000;
  if(s.due!==null && now>=s.due){
    s.done=true; lock=now+1100;
    next(v);
  }
}
setInterval(tick,180);
})();
