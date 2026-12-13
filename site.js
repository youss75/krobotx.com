'use strict';
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
const form=$('#lead'),movie=$('#movie'),video=$('video'),privacy=$('#privacy'),menu=$('#menu'),nav=$('nav');
const endpoint='https://krobotx-contact.you-b50.workers.dev/contact';
let available=false,checking=true;
async function checkIntake(){
 try{
  const result=await fetch(endpoint,{method:'HEAD',credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(6000)});
  available=result.status===405;
 }catch{available=false}
 checking=false;refresh();
}
const paths={
 invest:[['Rencontrer l’équipe','Nous cherchons des partenaires pour financer et industrialiser le premier prototype. Parlons des résultats, des risques techniques et du prochain essai à financer.','Fonds ou profil d’investisseur','Fonds industriel, investisseur indépendant…','Que souhaitez-vous approfondir ?','Vos priorités et les sujets à aborder lors d’un échange.','Demander un échange'],
 ['Meet the team','We are seeking partners to fund and build the first physical prototype. Let’s discuss our results, technical risks and the next test to finance.','Fund or investor profile','Industrial fund, angel investor…','What would you like to discuss?','Your priorities and questions for the team.','Request a conversation']],
 client:[['Proposer un cas d’usage','Quel trajet répétitif aimeriez-vous confier à un humanoïde dans votre atelier ? Vos contraintes guideront nos futurs essais. K–01 est en développement, sans précommande.','Entreprise ou secteur','Industrie, logistique, recherche…','Quelle tâche imaginez-vous pour K–01 ?','Décrivez le lieu, les gestes et le résultat attendu.','Proposer mon projet'],
 ['Suggest a use case','Which repetitive route in your facility could a humanoid take on? Your constraints will shape future trials. K–01 is in development and is not open for pre-orders.','Company or sector','Manufacturing, logistics, research…','What task do you have in mind for K–01?','Describe the space, the movements and the desired outcome.','Submit my idea']],
 career:[['Candidature spontanée','Vous aimez comprendre pourquoi un robot rate son premier pas ? Parlez-nous d’un projet en mécatronique, simulation ou logiciel embarqué et de votre contribution.','Domaine et type de collaboration','Robotique, stage en simulation…','Sur quoi avez-vous travaillé ?','Décrivez une réalisation. Vous pouvez ajouter un lien vers votre portfolio.','Envoyer ma candidature'],
 ['Introduce yourself','Curious about why a robot misses its first step? Tell us about a project in mechatronics, simulation or embedded systems and how you contributed.','Discipline and type of role','Robotics, simulation internship…','What have you worked on?','Describe a project. You can include a portfolio link.','Send my application']],
 privacy:[['Exercer mes droits','Pour une demande relative à vos données, indiquez l’adresse e-mail utilisée lors de votre premier contact.','Objet de votre demande','Accès, rectification, suppression…','Votre demande','Si possible, précisez la référence de votre message.','Envoyer ma demande'],
 ['Exercise my rights','For a request concerning your data, use your original contact email.','Type of request','Access, correction, erasure…','Your request','Please include your message reference if available.','Send request']]
};
const routes={'#investisseurs':'invest','#clients':'client','#carrieres':'career','#donnees':'privacy','#participer':'client'};
let en=new URLSearchParams(location.search).get('lang')==='en',kind=routes[location.hash]||'client',busy=false;
const tr=(a,b)=>en?b:a;
function refresh(){
 const [title,reason,d,dp,m,mp,submit]=paths[kind][+en];
 $('#subject').textContent=title;$('#reason').textContent=reason;
 $('#detailLabel').textContent=d;form.elements.detail.placeholder=dp;
 $('#messageLabel').textContent=m;form.elements.message.placeholder=mp;
 $('#sendLabel').textContent=busy?tr('Envoi…','Sending…'):checking?tr('Vérification…','Checking…'):available?submit:tr('Copier mon message','Copy my message');
 $('.send').disabled=busy||checking;
 $('#offline').hidden=available||checking;
 $('#offline').textContent=tr('Envoi temporairement indisponible. Copiez votre message pour le conserver et réessayez plus tard. Aucune donnée du formulaire ne sera transmise.','Submissions are temporarily unavailable. Copy your message and try again later. Your form data will not be sent.');
 form.elements.consent.required=available;
 $('.consent').hidden=!available;

 all('[data-kind]').forEach(a=>a.setAttribute('aria-current',String(a.dataset.kind===kind)));
}
function clearResult(){$('#thanks').hidden=true;form.hidden=false;$('#subject').hidden=false;$('#error').textContent=''}
const drafts={};
function route(scroll=true){
 let next=routes[location.hash];if(!next||busy)return;
 if(next!==kind){
  drafts[kind]=[form.elements.detail.value,form.elements.message.value];
  kind=next;[form.elements.detail.value,form.elements.message.value]=drafts[kind]||['',''];form.elements.consent.checked=false;clearResult();
 }
 refresh();if(scroll)$('#participer').scrollIntoView();
}
function lang(){
 document.documentElement.lang=en?'en':'fr';all('[data-en]').forEach(n=>n.textContent=n.dataset[en?'en':'fr']);
 all('.tools [lang]').forEach(n=>n.setAttribute('aria-pressed',String(n.lang===document.documentElement.lang)));
 document.title=tr('K–01 · Robotique humanoïde','K–01 · Humanoid robotics')+' | K Robotics X';
 if(video.textTracks[0])video.textTracks[0].mode=en?'showing':'disabled';refresh();
}
all('[data-en]').forEach(n=>n.dataset.fr=n.textContent);
all('.tools [lang]').forEach(n=>n.onclick=()=>{en=n.lang==='en';let u=new URL(location.href);if(en)u.searchParams.set('lang','en');else u.searchParams.delete('lang');history.replaceState(null,'',u);lang()});
function toggle(b){nav.classList.toggle('open',b);menu.setAttribute('aria-expanded',String(b))}
menu.onclick=()=>toggle(!nav.classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape')toggle(false)});
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggle(false)});
all('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
 if(e.ctrlKey||e.metaKey||e.shiftKey)return;
 if(privacy.open)privacy.close();
 if(routes[a.hash]){e.preventDefault();if(busy)return;if(location.hash!==a.hash)history.pushState(null,'',a.hash);route(!a.dataset.kind)}
}));
window.addEventListener('hashchange',()=>route());lang();checkIntake();if(routes[location.hash])route();
$('.film').onclick=()=>{movie.showModal();video.currentTime=0;video.play().catch(()=>{})};
movie.onclose=()=>video.pause();
all('.privacyLink').forEach(b=>b.onclick=()=>privacy.showModal());
all('dialog').forEach(d=>{d.querySelector('.close').onclick=()=>d.close();d.addEventListener('click',e=>{if(e.target===d&&!(e.clientX>=d.offsetLeft&&e.clientX<=d.offsetLeft+d.offsetWidth&&e.clientY>=d.offsetTop&&e.clientY<=d.offsetTop+d.offsetHeight))d.close()})});
$('#again').onclick=()=>{clearResult();form.elements.name.focus()};
form.onsubmit=async e=>{
 e.preventDefault();if(busy)return;
 const payload=Object.fromEntries(new FormData(form));payload.kind=kind;payload.consent=form.elements.consent.checked;
 const problem=$('#error');problem.textContent='';
 if(payload.message.trim().length<10){problem.textContent=tr('Écrivez au moins 10 caractères.','Enter at least 10 characters.');form.elements.message.focus();return}
 if(!available){
  try{await navigator.clipboard.writeText([$('#subject').textContent,payload.name,payload.email,payload.detail,payload.message].join('\n'));problem.textContent=tr('Copié sur votre appareil. Aucun envoi effectué.','Copied to your device. Nothing was sent.')}
  catch{form.elements.message.select();problem.textContent=tr('Copiez votre texte manuellement. Aucun envoi effectué.','Copy the text manually. Nothing was sent.')}
  return;
 }
 busy=true;refresh();const group=kind;Array.from(form.elements).forEach(n=>n.disabled=true);
 const ctl=new AbortController(),timeout=setTimeout(()=>ctl.abort(),16000);
 try{
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),credentials:'omit',referrerPolicy:'no-referrer',signal:ctl.signal});
 if(res.status===429)throw Error('wait');
 if(res.status===400)throw Error('fields');
 const data=await res.json();
 if(res.status!==201||data.ok!==true||!data.id)throw Error('service');
 if(kind!==group){drafts[group]=['',''];return}
 form.reset();delete drafts[group];form.hidden=true;$('#subject').hidden=true;
 $('#thanks').hidden=false;$('#ref').textContent=tr('Votre référence · ','Your reference · ')+data.id.slice(0,8);$('#thanks').focus();
 }catch(err){
 problem.textContent=err.message==='wait'?tr('Patientez quelques secondes avant de réessayer.','Please wait a few seconds and try again.'):err.message==='fields'?tr('Vérifiez les champs avant de réessayer.','Please check the fields and try again.'):tr('Envoi non confirmé. Votre texte est conservé sur cette page. Réessayez dans un instant.','Submission unconfirmed. Your text is still on this page. Please try again shortly.');
 }finally{clearTimeout(timeout);busy=false;Array.from(form.elements).forEach(n=>n.disabled=false);refresh()}
};
