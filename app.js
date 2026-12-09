'use strict';
const config=window.WEDDING_CONFIG||{};
const menu=document.querySelector('#menu'),nav=document.querySelector('#nav');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open));});nav.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false');});
function count(){const days=Math.max(0,Math.ceil((new Date(config.weddingDate)-Date.now())/86400000));document.querySelector('#countdown').textContent=days?`${days} days until we say “I do”`:'Our wedding day';}count();setInterval(count,60000);
document.querySelectorAll('[data-photo]').forEach(el=>{const img=new Image();img.alt='Black-and-white engagement photograph of Aiden and Rose';img.onload=()=>{el.replaceChildren(img)};img.src=el.dataset.photo;});
if(config.plannerPhone)document.querySelector('#planner-phone').textContent=config.plannerPhone;
const rsvp=document.querySelector('#rsvp-link'),admin=document.querySelector('#admin-link');if(config.backendUrl){admin.href=config.backendUrl+'?view=admin';}else{[rsvp,admin].forEach(el=>el.addEventListener('click',e=>{e.preventDefault();document.querySelector('#rsvp-status').textContent='Online responses are being connected. Please check back shortly or contact Sandra.';document.querySelector('#rsvp-status').scrollIntoView({block:'nearest'});}));}
const music=document.querySelector('#music'),toggle=document.querySelector('#music-toggle'),status=document.querySelector('#music-status');
let player=null,loading=false,apiReady=false;
function makePlayer(){if(music.hidden||player)return;player=new YT.Player('music-frame',{width:'360',height:'215',videoId:'R9flWPYowVk',playerVars:{autoplay:1,playsinline:1,rel:0,origin:location.origin},events:{onReady:e=>{e.target.setVolume(20);e.target.playVideo();},onError:()=>{status.textContent='This recording cannot play here. Use the YouTube link below.';},onAutoplayBlocked:()=>{status.textContent='Press play on the video to start listening.';},onStateChange:e=>{if(e.data===1)status.textContent='Our aisle song is playing. Adjust volume in the player.';}}});}
window.onYouTubeIframeAPIReady=()=>{apiReady=true;makePlayer();};
function openMusic(){music.hidden=false;toggle.setAttribute('aria-expanded','true');if(apiReady){makePlayer();return;}if(!loading){loading=true;const script=document.createElement('script');script.src='https://www.youtube.com/iframe_api';script.onerror=()=>{loading=false;script.remove();status.textContent='The player could not load. Listen on YouTube below.';};document.head.append(script);}}
function closeMusic(){music.hidden=true;toggle.setAttribute('aria-expanded','false');if(player){player.destroy();player=null;const div=document.createElement('div');div.id='music-frame';music.insertBefore(div,status);}}
toggle.addEventListener('click',()=>music.hidden?openMusic():closeMusic());document.querySelector('#music-float').addEventListener('click',()=>music.hidden?openMusic():closeMusic());document.querySelector('#music-close').addEventListener('click',closeMusic);

const form=document.querySelector('#invite-form'),nameField=document.querySelector('#invite-name'),codeField=document.querySelector('#invite-code'),msg=document.querySelector('#invite-status');
const parts=location.pathname.split('/').filter(Boolean);if(parts.length===1&&/^[a-z0-9-]+$/i.test(parts[0]))nameField.value=parts[0];
const q=new URLSearchParams(location.search);if(q.get('code')){codeField.value=q.get('code');history.replaceState(null,'',location.pathname);}
let pending=null,script=null;
window.weddingInviteResult=function(data){
 clearTimeout(pending);if(script)script.remove();form.querySelector('button').disabled=false;
 if(data.error){msg.textContent=data.error;return;}
 const slug=nameField.value.trim().toLowerCase(),code=codeField.value.trim();
 const invite=document.querySelector('#personal-itinerary');invite.replaceChildren();
 if(data.vows&&data.vows.aiden&&data.vows.rose){const a=document.createElement('article'),d=document.createElement('div'),b=document.createElement('div');d.className='day';d.textContent='16';for(const [name,words] of [['Aiden',data.vows.aiden],['Rose',data.vows.rose]]){const h=document.createElement('h3'),p=document.createElement('p');h.textContent=name+'’s vows';p.textContent=words;p.style.whiteSpace='pre-wrap';b.append(h,p);}a.append(d,b);invite.append(a);}

 // Event descriptions are received from the authenticated server, never shipped in public files.
 for(const event of data.itinerary){const a=document.createElement('article'),day=document.createElement('div'),box=document.createElement('div'),h=document.createElement('h3'),p=document.createElement('p');day.className='day';day.textContent=event.day;h.textContent=event.title;p.textContent=event.description;box.append(h,p);a.append(day,box);invite.append(a);}
 document.querySelector('#access').hidden=true;document.querySelector('#guest-site').hidden=false;nav.hidden=false;menu.hidden=false;document.querySelector('#music-float').hidden=false;
 rsvp.href=config.backendUrl+'?slug='+encodeURIComponent(slug)+'&code='+encodeURIComponent(code);
 history.replaceState(null,'','/'+encodeURIComponent(slug));codeField.value='';msg.textContent='';window.scrollTo(0,0);
};
form.addEventListener('submit',e=>{e.preventDefault();const slug=nameField.value.trim().toLowerCase(),code=codeField.value.trim();if(!/^[a-z0-9-]+$/.test(slug)){msg.textContent='Check your invitation name.';return;}form.querySelector('button').disabled=true;msg.textContent='Opening your invitation…';script=document.createElement('script');script.src=config.backendUrl+'?action=invite&slug='+encodeURIComponent(slug)+'&code='+encodeURIComponent(code);script.referrerPolicy='no-referrer';script.onerror=()=>{clearTimeout(pending);script.remove();form.querySelector('button').disabled=false;msg.textContent='Could not connect. Please try again.';};pending=setTimeout(()=>script.onerror(),15000);document.head.append(script);});
if(nameField.value&&codeField.value)form.requestSubmit();
