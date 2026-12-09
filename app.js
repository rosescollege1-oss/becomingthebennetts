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
 // Only the authenticated household's letter is returned by Apps Script.
 const oldLetter=document.querySelector('#household-letter');if(oldLetter)oldLetter.remove();
 if(data.welcomeLetter&&typeof data.welcomeLetter.body==='string'){
  const section=document.createElement('section');section.id='household-letter';section.className='cream centered';
  const inner=document.createElement('div');inner.style.cssText='max-width:760px;margin:0 auto;padding:clamp(24px,5vw,55px);border:3px double #b49b72;background:#fff8ed;color:#3f0013;';
  const eyebrow=document.createElement('p');eyebrow.className='eyebrow';eyebrow.textContent='A LITTLE NOTE, JUST FOR YOU';
  const heading=document.createElement('h2');heading.textContent='Dear '+data.welcomeLetter.name+',';
  inner.append(eyebrow,heading);
  for(const words of data.welcomeLetter.body.split(/\n\n/)){const paragraph=document.createElement('p');paragraph.textContent=words;paragraph.style.cssText='text-align:left;line-height:1.65;';inner.append(paragraph);}
  const closing=document.createElement('p');closing.textContent='With all our love,';const sig=document.createElement('p');sig.className='signature';sig.textContent='Aiden & Felicia';inner.append(closing,sig);section.append(inner);
  document.querySelector('#home').after(section);
 }
 const invite=document.querySelector('#personal-itinerary');invite.replaceChildren();
 function dayCard(day,weekday,title){const a=document.createElement('article'),d=document.createElement('div'),box=document.createElement('div'),h=document.createElement('h3'),small=document.createElement('small');d.className='day';d.textContent=day+' ';small.textContent=weekday;d.append(small);h.textContent=title;box.append(h);a.append(d,box);invite.append(a);return box;}
 function para(parent,words){const p=document.createElement('p');p.textContent=words;parent.append(p);}
 function eventPara(parent,event){const p=document.createElement('p'),strong=document.createElement('strong');strong.textContent=event.title;p.append(strong,document.createElement('br'),document.createTextNode(event.description));parent.append(p);}
 const fri=dayCard('16','FRIDAY','Make yourself at home');
 para(fri,'Welcome to our little corner of Louisiana for the weekend! Friday is entirely yours. Settle into your stay, wander the French Quarter, find something delicious, or simply take a moment to breathe. There are no scheduled guest events today, so enjoy the city however your heart desires.');
 para(fri,'While you make memories of your own, we will be taking a little time just for the two of us. We look forward to sharing our written vows with you here on Friday morning.');
 if(data.vows&&data.vows.aiden&&data.vows.rose){for(const [name,words] of [['Aiden',data.vows.aiden],['Rose',data.vows.rose]]){const h=document.createElement('h4'),p=document.createElement('p');h.textContent=name+'’s vows';p.textContent=words;p.style.whiteSpace='pre-wrap';fri.append(h,p);}}else{const p=document.createElement('p'),em=document.createElement('em');em.textContent='Our vows will be available on Friday, April 16.';p.append(em);fri.append(p);}
 const saturday=data.itinerary.filter(e=>e.day==='17');if(saturday.length){const sat=dayCard('17','SATURDAY','The wedding day');for(const e of saturday){eventPara(sat,e);if(data.events.includes('ceremony')&&e.title.includes('Ceremony'))eventPara(sat,{title:'2:30–4:45 PM · Your own adventure',description:'Take a little time to fall in love with the Crescent City while we sneak away to capture a few memories of our own.'});}}
 const sunday=data.itinerary.filter(e=>e.day==='18');if(sunday.length){const sun=dayCard('18','SUNDAY','Into the bayou');sunday.forEach(e=>eventPara(sun,e));para(sun,'All guests are welcome to make their own plans instead.');}
 const mon=dayCard('19','MONDAY','One last little love letter to New Orleans');para(mon,'Monday is entirely yours, with no scheduled guest events. Sleep in, savor one last café au lait and a powdered-sugar-covered beignet, or take the long way home through the Quarter. Wherever the day takes you, thank you for traveling all this way to be part of our story. We hope you leave with a few little memories of your own, because we know we will carry ours forever. Safe travels, with all our love.');
 document.querySelector('#access').hidden=true;document.querySelector('#guest-site').hidden=false;nav.hidden=false;menu.hidden=false;document.querySelector('#music-float').hidden=false;
 rsvp.href=config.backendUrl+'?slug='+encodeURIComponent(slug)+'&code='+encodeURIComponent(code);
 history.replaceState(null,'','/'+encodeURIComponent(slug));codeField.value='';msg.textContent='';window.scrollTo(0,0);
};
form.addEventListener('submit',e=>{e.preventDefault();const slug=nameField.value.trim().toLowerCase(),code=codeField.value.trim();if(!/^[a-z0-9-]+$/.test(slug)){msg.textContent='Check your invitation name.';return;}form.querySelector('button').disabled=true;msg.textContent='Opening your invitation…';script=document.createElement('script');script.src=config.backendUrl+'?action=invite&slug='+encodeURIComponent(slug)+'&code='+encodeURIComponent(code);script.referrerPolicy='no-referrer';script.onerror=()=>{clearTimeout(pending);script.remove();form.querySelector('button').disabled=false;msg.textContent='Could not connect to the invitation service. Please check your internet connection and try again. If this continues, contact Aiden or Rose.';};pending=setTimeout(()=>script.onerror(),30000);document.head.append(script);});
if(nameField.value&&codeField.value)form.requestSubmit();
