'use strict';
async function loadRepos(){
 const box=document.querySelector('#repo-list'),status=document.querySelector('#repo-state'),search=document.querySelector('#repo-search'),more=document.querySelector('#repo-more');
 const fallback=[...box.querySelectorAll('a')].map(a=>({name:a.querySelector('strong').textContent,description:a.querySelector('span').textContent,html_url:a.href}));
 let catalogue=fallback,shown=12,snapshot=false,live=false;
 function render(){
  const q=search.value.trim().toLocaleLowerCase('pt-BR'), filtered=catalogue.filter(r=>[r.name,r.description,r.language].join(' ').toLocaleLowerCase('pt-BR').includes(q));
  status.textContent=live?filtered.length+' repositórios públicos'+(q?' encontrados':''):snapshot?filtered.length+' na lista salva · confira novidades no GitHub':'Seleção inicial · abra o GitHub para a lista completa.';
  box.replaceChildren();
  for(const r of filtered.slice(0,shown)){
   const li=document.createElement('li'),a=document.createElement('a'),title=document.createElement('strong'),desc=document.createElement('span');
   a.href=r.html_url;title.textContent=r.name;desc.textContent=r.description||'Abrir no GitHub';
   a.append(title,desc);
   if(r.language||r.archived||r.fork){const meta=document.createElement('small');meta.textContent=[r.language,r.fork?'Fork':'',r.archived?'Arquivado':''].filter(Boolean).join(' · ');a.append(meta)}
   li.append(a);box.append(li)
  }
  if(!filtered.length){const li=document.createElement('li');li.textContent='Nenhum projeto corresponde à busca.';box.append(li)}
  more.hidden=filtered.length<=shown;
 }
 const valid=r=>r&&r.private===false&&typeof r.name==='string'&&typeof r.html_url==='string'&&/^https:\/\/github\.com\/exadmax\/[a-z0-9._-]+$/i.test(r.html_url);
 search.addEventListener('input',()=>{shown=12;render()});more.addEventListener('click',()=>{shown+=12;render()});
 try{const r=await fetch('repos.json');if(r.ok){const saved=(await r.json()).filter(valid);if(saved.length){catalogue=saved;snapshot=true;render()}}}catch{}
 try{
  const all=[];
  for(let page=1;page<=20;page++){
   const result=await fetch('https://api.github.com/users/exadmax/repos?type=owner&sort=updated&per_page=100&page='+page,{headers:{Accept:'application/vnd.github+json'},signal:AbortSignal.timeout(6500)});
   if(!result.ok)throw Error('GitHub indisponível');
   const data=await result.json();if(!Array.isArray(data))throw Error('Resposta inesperada');
   all.push(...data.filter(valid));if(data.length<100)break;if(page===20)throw Error('Lista parcial');
  }
  catalogue=all;live=true;
 }catch{}
 render();
}

if(!document.querySelector("[data-view]"))loadRepos();
