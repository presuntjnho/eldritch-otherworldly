import {ID} from "./rules.mjs";
const ChatMessage=foundry.documents.ChatMessage;
export const L=(k)=>game.i18n.localize("ELD."+k);
export const tr=(en,pt)=>game.i18n.lang?.startsWith("pt")?pt:en;
export const E=(s)=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
export const label=(k)=>L("labels."+k);
export function warn(x){ui.notifications.warn(x);}
export function fail(e){console.error(ID,e);ui.notifications.error(e?.message||String(e));}
export const safe=fn=>async(...args)=>{try{return await fn(...args);}catch(e){fail(e);}};
export async function ask(title,content,buttonLabel=L("actions.confirm")){
  return foundry.applications.api.DialogV2.wait({
    window:{title},classes:["eldritch-dialog"],content,
    buttons:[{action:"confirm",label:buttonLabel,default:true,callback:(_e,b,d)=>{
      const form=b.form??d.element.querySelector("form");
      return form?Object.fromEntries(new FormData(form)):Object.fromEntries([...d.element.querySelectorAll("input,select,textarea")].filter(x=>!["checkbox","radio"].includes(x.type)||x.checked).map(x=>[x.name,x.value]));
    }},{action:"cancel",label:L("actions.cancel"),callback:()=>null}],
    rejectClose:false
  });
}
export async function yes(title,content){return await foundry.applications.api.DialogV2.confirm({window:{title},classes:["eldritch-dialog"],content:"<p>"+E(content)+"</p>",rejectClose:false});}
export const input=(name,value=0,min=-100,max=100,caption=name)=>`<label><span>${E(caption)}</span><input name="${E(name)}" type="number" min="${min}" max="${max}" value="${value}"></label>`;
export const check=(name,caption,checked=false)=>`<label class="eld-check"><input type="checkbox" name="${E(name)}" value="1" ${checked?"checked":""}> ${E(caption)}</label>`;
export const select=(name,values,current)=>`<select name="${E(name)}">${values.map(([v,l])=>`<option value="${E(v)}" ${v===current?"selected":""}>${E(l)}</option>`).join("")}</select>`;
export const messageMode=(m)=>({publicroll:"public",gmroll:"gm",blindroll:"blind",selfroll:"self"}[m]??(["public","gm","blind","self","ic"].includes(m)?m:"public"));
export function chatData(data,mode){const message={...data}; if(message.rolls)message.rolls=message.rolls.map(r=>typeof r==="string"?r:JSON.stringify(r.toJSON()));return ChatMessage.applyMode(message,messageMode(mode));}
export async function notice(title,detail,actor,mode="public"){
  return ChatMessage.create(chatData({speaker:ChatMessage.getSpeaker({actor}),content:`<article class="eld-card"><div class="eld-eyebrow">ELDRITCH</div><h3>${E(title)}</h3><p>${E(detail)}</p></article>`},mode));
}
export async function imagePicker(doc,field){
  if(!doc.isOwner)return;
  const FilePicker=foundry.applications.apps.FilePicker.implementation??foundry.applications.apps.FilePicker;
  const current=foundry.utils.getProperty(doc,field);
  new FilePicker({type:"image",current,callback:path=>doc.update({[field]:path})}).browse();
}
export async function tokenize(actor){
 const api=game.modules.get("vtta-tokenizer")?.api??globalThis.Tokenizer;
 if(game.modules.get("vtta-tokenizer")?.active&&api?.tokenizeActor){
   if(actor.isToken&&actor.token&&api.tokenizeSceneToken)return api.tokenizeSceneToken({actor,token:actor.token});
   return api.tokenizeActor(actor);
 }
 return imagePicker(actor,"img");
}
