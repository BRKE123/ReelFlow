const $=id=>document.getElementById(id);
const names={instagram:'Instagram Reels',youtube:'YouTube Shorts',facebook:'Facebook Reels',tiktok:'TikTok'};
Object.entries(names).forEach(([key,name],i)=>{
  const label=document.createElement('label');
  const title=document.createElement('span');
  title.append(document.createElement('i'),name);
  const input=document.createElement('input');
  input.type='checkbox';
  input.id=key;
  label.append(title,input);
  label.querySelector('i').style.background=['#fd83b3','#ff595f','#769fff','#52e7e0'][i];
  $('sites').append(label);
});
let info;
function render(){
  $('timer').hidden=$('mode').value!=='timer';
  $('value').textContent=$('delay').value+' s';
  if(info) $('status').textContent=names[info.site]+' · '+(!info.feed?'Open a feed':!$(info.site).checked?'Site disabled':!$('enabled').checked?'Off':info.video?'Video detected':'Waiting for video');
}
chrome.tabs.query({active:true,currentWindow:true},tabs=>{
  if(tabs[0]) chrome.tabs.sendMessage(tabs[0].id,'status',result=>{
    if(!chrome.runtime.lastError){info=result;render()}
  });
});
function load(){
  chrome.storage.local.get(defaults,p=>{
    for(const k in p) $(k)[typeof p[k]==='boolean'?'checked':'value']=p[k];
    render();
  });
}
load();
chrome.storage.onChanged.addListener(load);
for(const k in defaults){
  const el=$(k);
  el.oninput=render;
  el.onchange=()=>{
    if(!el.value || !el.checkValidity()) return load();
    chrome.storage.local.set({[k]:el.type==='checkbox'?el.checked:k==='mode'?el.value:Number(el.value)});
  };
}
