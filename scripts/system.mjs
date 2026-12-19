import {ID,ATTRS,SKILLS,CREATURES,CONDITIONS,TYPES,clamp,capitalFor} from "./rules.mjs";
import {ACTOR_MODELS,ITEM_MODELS} from "./models.mjs";
import {EldritchActorSheet,EldritchItemSheet} from "./sheets.mjs";
import {registerSettings,registerSockets,GMPanel,state,changeTable} from "./gm.mjs";
import {startRoll,onChatAction,drawTable,drawD66,damageDialog,applyDamage,heal,tableDialog} from "./rolls.mjs";
import {L,label,tr,E,ask,input,check,select,notice,warn,safe,yes} from "./ui.mjs";

const {Actor,Item,Combat,Combatant,ChatMessage}=foundry.documents;
const Roll=foundry.dice.Roll;
class EldritchCombatant extends Combatant{
 _getInitiativeFormula(){return game.settings.get(ID,"initiative")==="cards"?"1d10":"1d6 * 10 + 1d6";}
}
class EldritchCombat extends Combat{
 _sortCombatants(a,b){const av=a.initiative??Infinity,bv=b.initiative??Infinity;return av-bv||a.id.localeCompare(b.id);}
 async rollInitiative(ids,{formula=null,updateTurn=true,messageOptions={}}={}){
  ids=typeof ids==="string"?[ids]:Array.from(ids??[]);
  const selected=ids.map(id=>this.combatants.get(id)).filter(c=>c?.isOwner);
  if(!selected.length)return this;
  const mode=game.settings.get(ID,"initiative");
  const active=this.combatant?.id;
  const taken=new Set(this.combatants.filter(c=>!ids.includes(c.id)&&c.initiative!==null).map(c=>c.initiative));
  if(mode==="cards"&&taken.size+selected.length>10){warn(L("errors.cards"));return this;}
  const updates=[];
  for(const c of selected){
   let r,n,tries=0;
   do{
    r=await new Roll(mode==="cards"?"1d10":"1d6 * 10 + 1d6").evaluate();n=r.total;
    if(++tries>300){warn(L("errors.initiative"));return this;}
   }while(taken.has(n));
   if(c.actor?.items.some(i=>i.type==="talent"&&i.system.key==="battleHardened"&&i.system.active)){
    let r2,loops=0;do{r2=await new Roll(mode==="cards"?"1d10":"1d6 * 10 + 1d6").evaluate();if(++loops>300)break;}while(taken.has(r2.total));
    if(!taken.has(r2.total)&&r2.total<n){r=r2;n=r2.total;}
   }
   taken.add(n);updates.push({_id:c.id,initiative:n});
   await r.toMessage({speaker:ChatMessage.getSpeaker({actor:c.actor,token:c.token}),flavor:`${L("settings.initiative")} · ${c.name}`,...messageOptions},{messageMode:c.hidden?"gm":"public"});
  }
  await this.updateEmbeddedDocuments("Combatant",updates);
  if(updateTurn&&active&&this.started){const index=this.turns.findIndex(c=>c.id===active);if(index>=0)await this.update({turn:index});}
  return this;
 }
}
let central;
function openGM(){if(!game.user.isGM)return warn(L("errors.gm"));central??=new GMPanel();central.render({force:true});return central;}
async function swapInitiative(a){
 if(!game.user.isGM)return warn(L("errors.gm"));
 const c=game.combat;if(!c||c.turn!==0)return warn(L("errors.swap"));
 const eligible=c.combatants.filter(x=>x.initiative!==null);
 const own=eligible.find(x=>x.actor?.uuid===a?.uuid);
 const p=await ask(L("actions.swap"),`<div class="eld-form"><label>${L("labels.actor")}${select("first",eligible.map(x=>[x.id,x.name]),own?.id)}</label><label>${L("labels.actor")}${select("second",eligible.map(x=>[x.id,x.name]),eligible.find(x=>x.id!==own?.id)?.id)}</label></div>`);
 if(!p||p.first===p.second)return;
 const x=c.combatants.get(p.first),y=c.combatants.get(p.second);if(x&&y)await c.updateEmbeddedDocuments("Combatant",[{_id:x.id,initiative:y.initiative},{_id:y.id,initiative:x.initiative}]);
}
async function requestTest(a){
 if(!game.user.isGM)return;
 const options=a.type==="creature"?CREATURES:[...Object.keys(ATTRS),...Object.keys(SKILLS),"horror","luck","wealth","spell"];
 const p=await ask(L("gm.request"),`<div class="eld-form"><label>${L("roll.test")}${select("key",options.map(k=>[k,label(k)]),options[0])}</label>${input("modifier",0,-30,30,L("roll.modifier"))}${input("required",1,1,100,L("roll.required"))}${input("opposed",0,0,100,L("roll.opposed"))}${check("greater",L("roll.greater"))}${check("defending",L("roll.passive"))}</div>`);
 if(!p)return;const key=p.key,opts={kind:["horror","luck","wealth","spell"].includes(key)?key:"skill",modifier:Number(p.modifier),required:Number(p.required),opposed:Number(p.opposed),greater:!!p.greater,defending:!!p.defending};const k=key==="horror"?"will":key;
 const players=game.users.filter(u=>u.active&&!u.isGM&&a.testUserPermission(u,"OWNER"));
 if(!players.length){return startRoll(a,k,opts);}
 // Dispatch to a single owner to avoid duplicate results.
 game.socket.emit("system."+ID,{op:"request",user:game.user.id,targetUser:players[0].id,actorUuid:a.uuid,key:k,options:opts});
 await notice(L("gm.request"),`${a.name} · ${label(key)}`,null);
}
async function createCompendia(){
 if(!game.user.isGM)return;
 if(!await yes(L("actions.compendia"),L("messages.compendia")))return;
 const docs=[["Actor","actor-templates",L("compendia.actors")],["Item","item-templates",L("compendia.items")]];
 for(const [type,id,title] of docs){
  let pack=game.packs.get("world."+id);
  if(!pack)pack=await foundry.documents.collections.CompendiumCollection.createCompendium({label:title,name:id,type,package:"world"});
  if(pack.locked)await pack.configure({locked:false});
  const existing=new Set((await pack.getDocuments()).map(d=>d.type));
  const source=type==="Actor"?Object.keys(ACTOR_MODELS):TYPES;
  for(const t of source)if(!existing.has(t)){
   const documentClass=type==="Actor"?CONFIG.Actor.documentClass:CONFIG.Item.documentClass;
   await documentClass.create({name:`${L("messages.template")} · ${label(t)}`,type:t},{pack:pack.collection});
  }
 }
 ui.notifications.info(L("messages.compendiaDone"));
}
async function hazardDialog(a){
 const p=await ask(L("roll.hazard"),`<div class="eld-form"><label>${L("roll.test")}${select("type",[["disease",L("hazards.disease")],["poison",L("hazards.poison")],["fire",L("hazards.fire")],["blast",L("hazards.blast")]],"disease")}</label>${input("power",6,0,30,L("hazards.power"))}${input("harm",2,0,30,L("labels.harm"))}${check("engaged",L("ranges.engaged"))}</div>`);
 if(!p)return;
 const r=Number(p.power)>0?await new Roll(`${clamp(p.power,0,30)}d6`).evaluate():null;
 const successes=r?r.dice.flatMap(d=>d.results).filter(x=>x.result===6).length:0;
 if(r)await r.toMessage({speaker:ChatMessage.getSpeaker({actor:a}),flavor:`${L("hazards."+p.type)} · ${successes} ${L("roll.successes")}`});
 if(["disease","poison"].includes(p.type))return startRoll(a,a.type==="creature"?"might":"stamina",{kind:"skill",opposed:successes,required:1});
 if(p.type==="fire"&&successes)return applyDamage(a,successes,0);
 if(p.type==="blast"&&successes)return applyDamage(a,clamp(p.harm)+successes-1+(p.engaged?1:0),0);
}
async function registerDice(dice3d){
 let DiceSystem;try{({DiceSystem}=await import("../../../modules/dice-so-nice/api.js"));}catch(_e){}
 const presets=[
  {id:"eldritch-bone",name:"Eldritch · Bone / Osso",background:"#ddc7a2",foreground:"#25221d",edge:"#928167",material:"wood"},
  {id:"eldritch-veil",name:"Eldritch · Veil / Véu",background:"#183d36",foreground:"#e9ebcd",edge:"#6c9c78",material:"stone"},
  {id:"eldritch-abyss",name:"Eldritch · Abyss / Abismo",background:"#211d3b",foreground:"#e7d5f8",edge:"#78699b",material:"glass"}
 ];
 for(const p of presets)try{
  dice3d.addColorset({name:p.id,description:p.name,category:"Eldritch",foreground:p.foreground,background:p.background,outline:p.edge,edge:p.edge,material:p.material,texture:"none",font:"Georgia",visibility:"visible"});
  if(DiceSystem)dice3d.addSystem(new DiceSystem(p.id,p.name,"default","Eldritch"));else dice3d.addSystem({id:p.id,name:p.name},"default");
  dice3d.addDicePreset({type:"d6",labels:["1","2","3","4","5","6 ✦"],system:p.id,colorset:p.id},"d6");
 }catch(e){console.warn(ID,"Dice So Nice",e);}
}
Hooks.once("diceSoNiceReady",registerDice);
Hooks.once("init",()=>{
 CONFIG.Actor.dataModels=ACTOR_MODELS;
 CONFIG.Item.dataModels=ITEM_MODELS;
 CONFIG.Combat.documentClass=EldritchCombat;
 CONFIG.Combatant.documentClass=EldritchCombatant;
 CONFIG.Combat.initiative={formula:"1d6 * 10 + 1d6",decimals:0};
 const sheetConfig=foundry.applications.apps.DocumentSheetConfig;
 sheetConfig.registerSheet(Actor,ID,EldritchActorSheet,{types:Object.keys(ACTOR_MODELS),makeDefault:true,label:"ELDRITCH"});
 sheetConfig.registerSheet(Item,ID,EldritchItemSheet,{types:TYPES,makeDefault:true,label:"ELDRITCH"});
 registerSettings();
 if(!Handlebars.helpers.eq)Handlebars.registerHelper("eq",(a,b)=>a===b);
 // Data model resource paths match manifest primary / secondary bars.
 game.eldritch={openGM,requestTest,swapInitiative,createCompendia,startRoll,drawTable,drawD66,damageDialog,applyDamage,heal,tableDialog,hazardDialog,changeTable,tableState:state};
});
Hooks.once("ready",()=>registerSockets(startRoll));
Hooks.on("renderChatMessageHTML",(message,html)=>{
 const root=html instanceof HTMLElement?html:html?.[0];if(!root)return;
 const st=message.getFlag(ID,"roll");if(!st)return;
 if(!message.isContentVisible){root.querySelector("[data-eld-card]")?.remove();return;}
 if(!root.querySelector("[data-eld-card]")){const content=root.querySelector(".message-content");if(content)content.innerHTML=message.content;}
 for(const b of root.querySelectorAll("[data-eld-act]")){if(!(message.isAuthor||game.user.isGM)||st.closed)b.disabled=true;
  else b.addEventListener("click",safe(e=>{e.preventDefault();return onChatAction(message,b.dataset.eldAct);}));}
});
Hooks.on("getSceneControlButtons",controls=>{
 if(!game.user.isGM)return;
 const group=Array.isArray(controls)?controls.find(x=>x.name==="tokens"):controls.tokens;
 if(!group)return;
 const tool={name:"eldritchGM",title:L("gm.title"),icon:"fa-solid fa-eye",button:true,visible:true,onClick:openGM,onChange:(_event,active)=>{if(active)openGM();}};
 if(Array.isArray(group.tools))group.tools.push(tool);else group.tools.eldritchGM=tool;
});
Hooks.on("updateCombat",safe(async(combat,changes)=>{
 if(!game.user.isGM||game.users.activeGM?.id&&game.users.activeGM.id!==game.user.id||!Object.hasOwn(changes,"round"))return;
 for(const c of combat.combatants)if(c.actor?.isOwner)await c.actor.update({"system.fast":1,"system.slow":1,"system.conditions.suppressed":0});
}));
Hooks.on("eldritchTableChanged",()=>{if(central?.rendered)central.render();});
