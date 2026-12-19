import {ID,clamp,capitalFor} from "./rules.mjs";
import {E,L,tr,label,ask,input,check,select,safe,notice,warn} from "./ui.mjs";
export const DEFAULT_STATE={doom:0,teamwork:0,capacity:5,clocks:[]};
export const state=()=>({...DEFAULT_STATE,...game.settings.get(ID,"table")});
let queue=Promise.resolve();
const pending=new Map();
const gm=()=>game.users.activeGM??game.users.find(u=>u.active&&u.isGM);
export function registerSettings(){
 const reg=(key,options)=>game.settings.register(ID,key,options);
 reg("table",{scope:"world",config:false,type:Object,default:DEFAULT_STATE,onChange:()=>Hooks.callAll("eldritchTableChanged")});
 reg("initiative",{name:L("settings.initiative"),scope:"world",config:true,type:String,choices:{d66:"D66",cards:L("settings.cards")},default:"d66"});
 reg("ammo",{name:L("settings.ammo"),scope:"world",config:true,type:String,choices:{tracked:L("settings.tracked"),reload:L("settings.reload"),none:L("settings.none")},default:"tracked"});
 for(const key of ["narrativeFear","deepHorror","encumbrance","slowProgression"])reg(key,{name:L("settings."+key),scope:"world",config:true,type:Boolean,default:false});
}
async function mutation(action,payload){
 const s=state(), n=clamp(payload.amount,0,100);
 switch(action){
  case "doomAdd":s.doom+=n;break;
  case "doomSpend":if(s.doom<n)return false;s.doom-=n;break;
  case "teamAdd":if(s.teamwork+n>s.capacity)return false;s.teamwork+=n;break;
  case "teamSpend":if(s.teamwork<n)return false;s.teamwork-=n;break;
  case "setCapacity":s.capacity=clamp(payload.amount,1,30);s.teamwork=Math.min(s.teamwork,s.capacity);break;
  case "teamReset":s.teamwork=0;break;
  case "clockAdd":s.clocks=[...s.clocks,{id:foundry.utils.randomID(),name:String(payload.name).slice(0,120),max:clamp(payload.max,2,30),value:0,kind:payload.kind}];break;
  case "clockStep":{const c=s.clocks.find(c=>c.id===payload.id);if(!c)return false;
    const old=c.value;c.value=clamp(c.value+(Number(payload.step)||1),0,c.max);
    if(old<c.max&&c.value>=c.max){if(c.kind==="doom"){s.doom++;c.value=0;}if(c.kind==="countdown")s.doom++;await notice(c.name,tr("Track completed","Contador concluído"));}
    else if(c.kind==="countdown"&&c.value>old)s.doom++;
    break;}
  case "clockRemove":s.clocks=s.clocks.filter(c=>c.id!==payload.id);break;
  default:return false;
 }
 s.doom=clamp(s.doom,0,9999);
 await game.settings.set(ID,"table",s);return true;
}
function serial(action,payload){const task=queue.then(()=>mutation(action,payload));queue=task.catch(console.error);return task;}
export async function changeTable(action,payload={}){
 if(game.user.isGM)return serial(action,payload);
 if(!gm()){warn(tr("An active GM is required for shared resources.","É necessário um mestre conectado para recursos compartilhados."));return false;}
 const id=foundry.utils.randomID();
 return new Promise(resolve=>{const timer=setTimeout(()=>{pending.delete(id);resolve(false);warn(tr("GM request timed out.","O pedido ao mestre expirou."));},8000);
 pending.set(id,{resolve,timer});game.socket.emit("system."+ID,{op:"table",id,user:game.user.id,action,payload});});
}
export function registerSockets(callback){
 game.socket.on("system."+ID,async data=>{
  if(data.op==="ack"&&data.user===game.user.id){const p=pending.get(data.id);if(p){pending.delete(data.id);clearTimeout(p.timer);p.resolve(data.ok);}return;}
  if(data.op==="table"&&gm()?.id===game.user.id){
   const user=game.users.get(data.user),actor=data.payload?.actorUuid?await (foundry.utils.fromUuid ?? globalThis.fromUuid)(data.payload.actorUuid).catch(()=>null):null;
   const ok=!!user&&!!actor&&actor.testUserPermission(user,"OWNER")&&["doomAdd","teamSpend","teamAdd"].includes(data.action)&&Number(data.payload.amount)<=({doomAdd:2,teamSpend:2,teamAdd:100}[data.action]||0)&&await serial(data.action,data.payload);
   game.socket.emit("system."+ID,{op:"ack",id:data.id,user:data.user,ok});return;
  }
  if(data.op==="request"){const sender=game.users.get(data.user);if(!sender?.isGM)return;const actor=await (foundry.utils.fromUuid ?? globalThis.fromUuid)(data.actorUuid);if(!game.user.isGM&&data.targetUser===game.user.id&&actor?.isOwner)callback(actor,data.key,data.options);}
 });
}
export const GM_TABS=[["overview","overview","fa-gauge-high"],["actors","investigators","fa-users"],["tracks","tracks","fa-hourglass-half"],["tools","tools","fa-toolbox"]];
export class GMPanel extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.api.ApplicationV2){
 static DEFAULT_OPTIONS={id:"eldritch-gm",classes:["eldritch","eldritch-gm"],window:{title:"Eldritch • GM",resizable:true},position:{width:810,height:690}};
 static PARTS={main:{template:`systems/${ID}/templates/gm.hbs`,scrollable:[".eld-body"]}};
 currentTab="overview";
 selectedActorId=null;
 async _prepareContext(options){
  const s=state(),actors=game.actors.map(a=>({id:a.id,name:a.name})).sort((a,b)=>a.name.localeCompare(b.name));
  if(!actors.some(a=>a.id===this.selectedActorId))this.selectedActorId=actors[0]?.id??null;
  return {...await super._prepareContext(options),s,clocks:s.clocks.map(c=>({...c,segments:Array.from({length:c.max},(_,i)=>({filled:i<c.value}))})),actors:actors.map(a=>({...a,selected:a.id===this.selectedActorId})),hasActors:actors.length>0,isGM:game.user.isGM,
   tabs:GM_TABS.map(([key,label,icon])=>({key,label:L("gm."+label),icon,active:key===this.currentTab})),overview:this.currentTab==="overview",actorPanel:this.currentTab==="actors",tracks:this.currentTab==="tracks",tools:this.currentTab==="tools"};
 }
 async _onRender(context,options){
  await super._onRender(context,options);
  this.element.querySelector("[name=requestActor]")?.addEventListener("change",e=>{this.selectedActorId=e.target.value;});
  this.element.onclick=safe(async e=>{
   const b=e.target.closest("[data-gm],[data-gm-tab],[data-gm-macro]");if(!b||!game.user.isGM||b.disabled)return;
   e.preventDefault();
   if(b.dataset.gmTab){
    this.currentTab=b.dataset.gmTab;
    this.element.querySelectorAll("nav [data-gm-tab]").forEach(el=>{el.classList.toggle("active",el.dataset.gmTab===this.currentTab);el.setAttribute("aria-selected",String(el.dataset.gmTab===this.currentTab));});
    this.element.querySelectorAll("[data-gm-panel]").forEach(el=>{el.hidden=el.dataset.gmPanel!==this.currentTab;});
    return;
   }
   if(b.dataset.gmMacro){
    const action=b.dataset.gmMacro,actor=game.actors.get(this.selectedActorId);
    const result=await game.eldritch.gmAction(action,actor);
    if(action==="createInvestigator"&&result?.id){this.selectedActorId=result.id;this.currentTab="actors";this.render();}
    return;
   }
   const act=b.dataset.gm;
   if(act==="capacity"){const p=await ask(L("gm.capacity"),input("amount",state().capacity,1,30,L("gm.capacity")));if(p)await changeTable("setCapacity",p);}
   if(act==="clockAdd"){const p=await ask(L("gm.clock"),`<div class="eld-form"><label>${L("gm.clock")}<input name="name" required></label>${input("max",4,2,30,L("gm.segments"))}<label>${L("gm.kind")}${select("kind",[["normal",L("gm.normal")],["doom",L("gm.doom")],["countdown",L("gm.countdown")]],"normal")}</label></div>`);if(p?.name)await changeTable(act,p);}
   if(["doomAdd","doomSpend","teamAdd","teamSpend","teamReset"].includes(act))await changeTable(act,{amount:1});
   if(act==="clockStep")await changeTable(act,{id:b.dataset.id,step:Number(b.dataset.step)});
   if(act==="clockRemove")await changeTable(act,{id:b.dataset.id});
   if(act==="session"){await changeTable("teamReset");for(const a of game.actors.filter(a=>a.type==="investigator")){await a.update({"system.usedBackground":false,"system.usedMotivation":false,"system.usedFocus":false,"system.usedMemento":false,"system.gmReveals":0});for(const i of a.items.filter(i=>i.system.perSession||i.system.key==="faith"))await i.update({"system.used":false});}await notice(L("gm.session"),tr("Session resources refreshed.","Recursos de sessão restaurados."));}
   if(act==="mystery"){for(const a of game.actors.filter(a=>a.type==="investigator"))await a.update({"system.capital":capitalFor(a.system.wealth)});await notice(L("gm.mystery"),tr("Capital refreshed. Roll long-term checks before clearing break counters.","Capital restaurado. Faça testes de sequelas antes de zerar rupturas."));}
   this.render();
  });
 }
}

export class DoomCounter extends foundry.applications.api.HandlebarsApplicationMixin(foundry.applications.api.ApplicationV2){
 static DEFAULT_OPTIONS={id:"eldritch-doom",classes:["eldritch","eld-doom-window"],window:{title:"Eldritch · Doom",resizable:false},position:{width:320,height:"auto"}};
 static PARTS={main:{template:`systems/${ID}/templates/doom.hbs`}};
 async _prepareContext(options){return {...await super._prepareContext(options),doom:state().doom};}
 async _onRender(context,options){await super._onRender(context,options);for(const b of this.element.querySelectorAll("[data-doom-step]"))b.addEventListener("click",safe(async()=>{if(!game.user.isGM)return;await changeTable(Number(b.dataset.doomStep)>0?"doomAdd":"doomSpend",{amount:1});}));}
}
