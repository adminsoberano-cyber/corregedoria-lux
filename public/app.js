const questions=[
["q1","Por que deseja ingressar na Corregedoria LUX?"],
["q2","Como agiria diante de um efetivo que se recusa a cumprir as regras do hospital?"],
["q3","Como procederia ao investigar uma ocorrência envolvendo alguém próximo?"],
["q4","Como garantiria o sigilo das informações obtidas durante suas investigações?"],
["q5","Como manteria postura, paciência e imparcialidade ao explicar regras?"],
["q6","Tem conhecimento das regras de RP e MD? Descreva o seu nível."],
["q7","A sua carteira de trabalho possui reprimidas ou exonerações? Informe o histórico."],
["q8","Como lidaria com um conflito de interesse dentro da equipe?"]
];
const q=document.getElementById("questions");
questions.forEach(([name,title],i)=>{const label=document.createElement("label");label.textContent=(i+1)+". "+title+" *";const area=document.createElement("textarea");area.name=name;area.required=true;label.append(area);q.append(label)});
const handles=["soberanohp","carlososbourne","decker41087","gama_sinclair","rizzomari","kailane_silvan"];
const h=document.getElementById("handles");handles.forEach(user=>{const b=document.createElement("button");b.type="button";b.className="handle";b.textContent="@"+user;b.onclick=()=>navigator.clipboard.writeText(user);h.append(b)});
const form=document.getElementById("application"),status=document.getElementById("status");
function collect(){const data=Object.fromEntries(new FormData(form).entries());data.confirmacao=form.confirmacao.checked;return data}
function format(data){return "CANDIDATURA — CORREGEDORIA LUX\n\n"+Object.entries(data).filter(([k])=>k!=="confirmacao").map(([k,v])=>k.toUpperCase()+": "+v).join("\n\n")}
document.getElementById("discordCopy").onclick=async()=>{if(!form.reportValidity())return;await navigator.clipboard.writeText(format(collect()));status.textContent="Candidatura copiada. Cola-a numa conversa com a liderança no Discord."};
form.onsubmit=async e=>{e.preventDefault();if(!form.reportValidity())return;const data=collect();try{const r=await fetch("/api/applications",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(data)});const out=await r.json();if(!r.ok)throw new Error(out.error||"Erro ao enviar.");const message=encodeURIComponent(format(data));status.textContent="Candidatura registada. A abrir o WhatsApp para confirmares o envio.";window.open("https://wa.me/351938995865?text="+message,"_blank","noopener");form.reset()}catch(err){status.textContent=err.message}};
