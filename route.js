(() => {
'use strict';
const sections=[...document.querySelectorAll('[data-view]')];
const routes={
 inicio:['lobby','A escadaria'],
 projetos:['code','Projetos'],
 artigos:['writing','Artigos'],
 perfil:['profile','Perfil'],
 contos:['fiction','Crônicas de Proto']
};
let active='', loaded=false;
function show(initial=false){
 const hash=location.hash.slice(1);
 const next=Object.hasOwn(routes,hash)?hash:'inicio';
 if(active===next)return;
 active=next;
 const view=sections.find(node=>node.dataset.view===next);
 sections.forEach(node=>node.hidden=node!==view);
 const [world,title]=routes[next];
 document.body.dataset.world=world;
 document.title=next==='inicio'?'Diogo de Góes Zanetti | Portfólio profissional':title+' · Diogo Zanetti';
 document.querySelectorAll('.top nav a').forEach(a=>{
  if(a.hash==='#'+next)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 });
 if(next==='projetos'&&!loaded){loaded=true;loadRepos()}
 if(!initial){
  dispatchEvent(new CustomEvent('portfolioroute',{detail:next}));
  const focus=view.querySelector('h1,h2')??view;
  focus.setAttribute('tabindex','-1');focus.focus({preventScroll:true});
  window.scrollTo({top:0,behavior:'instant'});
 }
}
window.addEventListener('hashchange',()=>show());
document.querySelector('.skip').addEventListener('click',e=>{
 e.preventDefault();const node=sections.find(x=>x.dataset.view===active);
 if(node){node.focus();node.scrollIntoView({block:'start',behavior:'instant'})}
});
show(true);
})();
