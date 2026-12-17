const loginPanel=document.getElementById("loginPanel"),dashboard=document.getElementById("dashboard"),status=document.getElementById("loginStatus"),list=document.getElementById("applications");

const labels={
nome:"Nome completo / nome no RP",idade:"Idade",patente:"Patente atual",tempoRp:"Tempo de RP no HP Lomita",
adminCidade:"Já foi administrador de alguma cidade?",experienciaCorregedoria:"Possui experiência em Corregedoria?",
discord:"Tem disponibilidade para utilizar o Discord?",blacklist:"Está em Blacklist de alguma corporação?",
intriga:"Intrigas pessoais com lideranças ou efetivos",familiares:"Familiares faccionados e imparcialidade",
atos:"Envolvimento em atos que possam comprometer a imagem da Corregedoria",
q1:"Por que deseja ingressar na Corregedoria LUX?",
q2:"Como agiria diante de um efetivo que se recusa a cumprir as regras do hospital?",
q3:"Como procederia ao investigar uma ocorrência envolvendo alguém próximo?",
q4:"Como garantiria o sigilo das informações obtidas durante suas investigações?",
q5:"Como manteria postura, paciência e imparcialidade ao explicar regras?",
q6:"Tem conhecimento das regras de RP e MD? Descreva o seu nível.",
q7:"A sua carteira de trabalho possui reprimidas ou exonerações? Informe o histórico.",
q8:"Como lidaria com um conflito de interesse dentro da equipe?",
confirmacao:"Confirmou que as informações são verdadeiras e que aceita as responsabilidades"
};

function addField(container,label,value){
 const block=document.createElement("div");block.className="application-answer";
 const heading=document.createElement("strong");heading.textContent=label;
 const answer=document.createElement("p");answer.textContent=(value===true?"Sim":value===false?"Não":String(value??"").trim()||"Não informado");
 block.append(heading,answer);container.append(block);
}
function addSection(card,title,data,keys){
 const section=document.createElement("section");section.className="application-section";
 const heading=document.createElement("h4");heading.textContent=title;section.append(heading);
 keys.forEach(key=>{if(Object.prototype.hasOwnProperty.call(data,key))addField(section,labels[key]||key,data[key])});
 card.append(section);
}
async function load(){
 const r=await fetch("/api/applications");if(!r.ok)return;
 const data=await r.json();loginPanel.hidden=true;dashboard.hidden=false;list.innerHTML="";
 if(!data.length){list.textContent="Ainda não existem candidaturas.";return}
 data.forEach(item=>{
  const d=item.data||{},card=document.createElement("article");card.className="panel application-card";
  const title=document.createElement("h3");title.textContent="#"+item.id+" · "+(d.nome||"Candidato");
  const date=document.createElement("p");date.className="application-date";date.textContent="Recebida em "+new Date(item.created_at).toLocaleString("pt-PT");
  const remove=document.createElement("button");remove.type="button";remove.className="secondary";remove.textContent="ELIMINAR CANDIDATURA";
  remove.addEventListener("click",async()=>{
   if(!window.confirm("Tens a certeza de que queres eliminar permanentemente esta candidatura? Esta ação não pode ser desfeita."))return;
   remove.disabled=true;
   try{
    const response=await fetch("/api/applications/"+encodeURIComponent(item.id),{method:"DELETE"});
    const result=await response.json();
    if(!response.ok)throw new Error(result.error||"Erro ao eliminar.");
    card.remove();
    if(!list.querySelector(".application-card"))list.textContent="Ainda não existem candidaturas.";
   }catch(error){alert(error.message);remove.disabled=false;}
  });
  card.append(title,date,remove);
  addSection(card,"01 · Dados do candidato",d,["nome","idade","patente","tempoRp","adminCidade","experienciaCorregedoria","discord","blacklist"]);
  addSection(card,"02 · Informações adicionais",d,["intriga","familiares","atos"]);
  addSection(card,"03 · Questionário",d,["q1","q2","q3","q4","q5","q6","q7","q8"]);
  addSection(card,"04 · Declaração",d,["confirmacao"]);
  list.append(card);
 });
}
document.getElementById("login").onsubmit=async e=>{e.preventDefault();const body=Object.fromEntries(new FormData(e.target));const r=await fetch("/api/login",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});const d=await r.json();if(!r.ok){status.textContent=d.error;return}load()};
document.getElementById("export").onclick=()=>window.location="/api/export.csv";
document.getElementById("logout").onclick=async()=>{await fetch("/api/logout",{method:"POST"});dashboard.hidden=true;loginPanel.hidden=false};
load();