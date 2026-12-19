import {ID,ATTRS,SKILLS,CREATURES,CONDITIONS,TYPES,creationCheck,clamp,skillCost,capitalFor,canRecover} from "./rules.mjs";
import {E,L,tr,label,ask,input,check,select,notice,warn,safe,yes,tokenize,imagePicker} from "./ui.mjs";
import {startRoll,drawTable,heal,damageDialog,tableDialog} from "./rolls.mjs";
import {changeTable,state as tableState} from "./gm.mjs";
const {api,sheets}=foundry.applications;
import {wireNumericControls} from "./numeric.mjs";
import {CATALOG} from "./catalog.mjs";
import {TALENTS,talentPreset,talentSelectionUpdate,linkedAttribute} from "./talents.mjs";
import {progressionSummary,initialProgression,advancementPatch,creationChoicePatch} from "./progression.mjs";
import {ageCategory,suggestedAllocation} from "./creator-data.mjs";
import {castingProfile,RITUAL_SKILLS,isMagic} from "./magic.mjs";
import {ARTIFACT_POWERS,ARTIFACT_CURSES,ARTIFACT_LIMITS} from "./catalog-details.mjs";
const tpl=(name)=>`systems/${ID}/templates/${name}.hbs`;
export const itemTypes=type=>({
 investigator:[["identity",["contact","debt"]],["talents",["talent","ability"]],["attacks",["weapon","armor"]],["gear",["gear"]],["magic",["spell","ritual","artifact"]],["conditions",["fear","injury","trauma","gift"]],["effects",["effect"]],["notes",[]]],
 npc:[["identity",["contact","debt"]],["abilities",["ability","talent"]],["attacks",["weapon","armor"]],["doom",["ability"]],["gear",["gear"]],["magic",["spell","ritual","artifact"]],["conditions",["fear","injury","trauma","gift"]],["effects",["effect"]],["notes",[]]],
 creature:[["traits",["ability"]],["attacks",["weapon","armor"]],["doom",["ability"]],["magic",["spell","ritual","artifact"]],["conditions",["injury","fear","gift"]],["effects",["effect"]],["notes",[]]]
}[type]);
const typeIcons={weapon:"fa-crosshairs",armor:"fa-shield-halved",gear:"fa-box",talent:"fa-star",spell:"fa-wand-sparkles",ritual:"fa-circle-nodes",artifact:"fa-gem",contact:"fa-address-book",ability:"fa-bolt",injury:"fa-bandage",trauma:"fa-brain",gift:"fa-eye",debt:"fa-file-invoice",fear:"fa-ghost",effect:"fa-wand-magic-sparkles"};
const legacyTalentKeys=["strong","agile","clever","empathetic","lucky","toughBody","strongMind","engineer","healer","martialArtist","intimidate","resolve","magicalAffinity","magicalFortitude","defensive","marksman","eldritchLore","silverTongued","hardened","nervesOfSteel","faith","pugilist","quickDraw","fleetOfFoot","eldritchFavour","psychologist","herbalist","battleHardened"];
const talentKeys=[...new Set([...legacyTalentKeys,...CATALOG.find(x=>x[0]==="talents")[4].map(t=>t.system.key)])];
const tabIcons={stats:"fa-chart-simple",identity:"fa-id-card",talents:"fa-star",abilities:"fa-bolt",attacks:"fa-crosshairs",gear:"fa-box",magic:"fa-wand-sparkles",conditions:"fa-heart-pulse",notes:"fa-note-sticky",traits:"fa-paw",doom:"fa-skull",effects:"fa-wand-magic-sparkles"};
const makeTab=(key,active)=>({key,label:L("tabs."+key),icon:tabIcons[key],active:key===active});
function itemsBy(actor,types,tab){
 return types.map(type=>({type,label:label(type),icon:typeIcons[type],items:actor.items.filter(i=>i.type===type&&(!["creature","npc"].includes(actor.type)||type!=="ability"||(tab==="doom"?i.system.doom>0:i.system.doom===0))).sort((a,b)=>a.sort-b.sort).map(i=>({
 id:i.id,name:i.name,img:i.img,system:i.system,type:i.type,icon:typeIcons[type],rollable:["weapon","spell","ritual","ability"].includes(i.type),
 useable:["talent","gear","artifact","contact"].includes(i.type)||i.type==="effect"&&i.system.key==="magic-occultGift-modifier"&&i.system.supply>0,wearable:["armor","weapon","gear"].includes(i.type),toggleEffect:i.type==="effect",reloadable:i.type==="weapon"&&i.system.ranged,damage:i.type==="weapon",showSupply:i.system.supply>0,showDoom:i.system.doom>0,showHeal:["fear","injury","trauma"].includes(i.type),
 description:i.system.description||i.system.effect||"",details:i.type==="weapon"?`+${i.system.bonus} · ${L("labels.harm")} ${i.system.harm}${i.system.horror?" / "+L("labels.horror")+" "+i.system.horror:""}`:i.type==="armor"?`${L("labels.armor")} ${i.system.armor}`:i.type==="ritual"?`${label(SKILLS[i.system.skill]||"wits")} + ${label(i.system.skill||"occult")} · ${i.system.modifier>=0?"+":""}${i.system.modifier} · ${i.system.threshold}/${i.system.ritualCost}`:i.type==="spell"?`${label("wits")} + ${label("empathy")} · ${i.system.modifier>=0?"+":""}${i.system.modifier}`:i.type==="injury"||i.type==="trauma"?`${i.system.healDays} ${L("labels.days")}`:i.system.reference||""
 }))}));
}
export class EldritchActorSheet extends api.HandlebarsApplicationMixin(sheets.ActorSheetV2){
 static DEFAULT_OPTIONS={actions:{editImage: function(){if(this.document.isOwner)return tokenize(this.document);}},classes:["eldritch","eldritch-sheet"],position:{width:1120,height:790},window:{resizable:true},form:{submitOnChange:true,closeOnSubmit:false}};
 static PARTS={main:{template:tpl("actor"),scrollable:[".eld-body"]}};
 currentTab="stats";
 async _prepareContext(options){
  const ctx=await super._prepareContext(options),a=this.document,s=a.system,creature=a.type==="creature",pc=a.type==="investigator";
  const tabs=["stats",...itemTypes(a.type).map(x=>x[0])].map(k=>makeTab(k,this.currentTab));
  const progress=pc?progressionSummary(s,a.items):null,creating=pc&&s.creation;
  const attributes=(creature?CREATURES:Object.keys(ATTRS)).map(k=>({key:k,label:label(k),value:s.attributes[k],keyAttribute:pc&&k===s.keyAttribute,min:creating?2:0,max:creature?100:creating?(k===s.keyAttribute?5:4):20,subtotal:creature?0:ATTRS[k].reduce((n,sk)=>n+s.skills[sk],0),skills:creature?[]:ATTRS[k].map(sk=>({key:sk,label:label(sk),value:s.skills[sk],keySkill:pc&&sk===s.keySkill,max:creating?(sk===s.keySkill?3:2):6,canAdvance:pc&&!creating&&s.skills[sk]<5,xpCost:skillCost(s.skills[sk]+1)}))}));
  const groups=itemTypes(a.type).map(([key,types])=>({...makeTab(key,this.currentTab),groups:itemsBy(a,types,key),identity:key==="identity",notes:key==="notes",conditions:key==="conditions",traits:key==="traits",gear:key==="gear",attacks:key==="attacks",magic:key==="magic"}));
  const colors={body:"body",mind:"mind"};
  return {...ctx,a,s,pc,creature,human:!creature,tabs,attributes,groups,statsActive:this.currentTab==="stats",portrait:a.img,token:a.prototypeToken.texture.src,
   resources:(creature?["body"]:["body","mind"]).map(k=>({key:k,label:label(k),value:s[k].value,max:s[k].max,pct:Math.min(100,100*s[k].value/s[k].max),color:colors[k]})),
   conditions:CONDITIONS.map(k=>({key:k,label:label(k),value:s.conditions[k]})),
   ageOptions:["young","middle","old"].map(k=>({key:k,label:label(k),selected:s.ageGroup===k})),
   attrOptions:Object.keys(ATTRS).map(k=>({key:k,label:label(k),selected:s.keyAttribute===k})),
   skillOptions:Object.keys(SKILLS).map(k=>({key:k,label:label(k),selected:s.keySkill===k})),
   creation:pc?creationCheck(s.attributes,s.skills,s.ageGroup,s.keyAttribute,s.keySkill):null,
   progress,creating,initialAge:progress?label(progress.ageGroup):"",invalidAllocation:progress?.invalid.map(label).join(", "),keyAttrLabel:pc?label(s.keyAttribute):"",keySkillLabel:pc?label(s.keySkill):"",
   progressionCards:progress?[{...progress.attributes,label:L("progress.attributes"),tone:"attributes"},{...progress.skills,label:L("progress.skills"),tone:"skills"}]:[],
   recordedXP:progress?Object.entries(progress.xpSpent).map(([key,value])=>({name:L("progress.xp."+key),value})):[],
   
   teamwork:tableState().teamwork,capacity:tableState().capacity,
   load:a.items.filter(i=>["gear","weapon","armor"].includes(i.type)).reduce((n,i)=>n+i.system.weight*i.system.quantity,0),
   carry:(!creature?s.attributes.strength:0)*2,encumbrance:!creature&&game.settings.get(ID,"encumbrance"),
   title:label(a.type),fixedStats:creature||a.type==="npc"&&s.fixedStats,editable:a.isOwner};
 }
 async _onRender(ctx,options){
  await super._onRender(ctx,options);
  const root=this.element,actor=this.document;
  root.querySelectorAll("[data-eld-tab]").forEach(b=>b.addEventListener("click",()=>{
   this.currentTab=b.dataset.eldTab;
   root.querySelectorAll("[data-eld-tab]").forEach(x=>{x.classList.toggle("active",x===b);x.setAttribute("aria-selected",String(x===b));});
   root.querySelectorAll("[data-panel]").forEach(x=>x.hidden=x.dataset.panel!==this.currentTab);
  }));
  wireNumericControls(root,game.i18n.lang);
  this._eldCreationAbort?.abort();this._eldCreationAbort=new AbortController();
  root.addEventListener("change",safe(async ev=>{
   if(actor.type!=="investigator"||!actor.isOwner)return;
   const name=ev.target?.name,choice=String(name||"").replace("system.","");
   if(!["keyAttribute","keySkill","ageGroup","age"].includes(choice))return;
   const s=actor.system;if(!s.creation&&choice!=="age")return;
   ev.stopImmediatePropagation();
   let patch={};
   if(choice==="age"){
    const age=Number(ev.target.value),group=ageCategory(age);
    if(!group){warn(L("creator.invalidBase"));this.render();return;}
    patch={"system.age":age};
    if(!s.creation&&!s.progression?.initialized)patch["system.progression"]=initialProgression(s,{legacy:true});
    if(group!==s.ageGroup)Object.assign(patch,creationChoicePatch(s,"ageGroup",group));
   }else{
    patch=creationChoicePatch(s,choice,ev.target.value);
    if(choice==="ageGroup"&&ageCategory(s.age)!==ev.target.value)patch["system.age"]={young:20,middle:35,old:60}[ev.target.value];
   }
   if(Object.keys(patch).length){await actor.update(patch);this.render();}
  }),{capture:true,signal:this._eldCreationAbort.signal});
  root.querySelectorAll("[data-eld]").forEach(b=>b.addEventListener("click",safe(async ev=>{
   ev.preventDefault();ev.stopPropagation();if(!actor.isOwner){warn(L("errors.owner"));return;}
   const s=actor.system,act=b.dataset.eld,k=b.dataset.key,item=actor.items.get(b.dataset.itemId);
   if(act==="roll")return startRoll(actor,k);
   if(act==="unarmed")return startRoll(actor,actor.type==="creature"?"might":"fight",{kind:"attack"});
   if(act==="resistMagic")return startRoll(actor,"will",{kind:"defense",defending:true,resistMagic:true});
   if(act==="buy"&&item)return startRoll(actor,"wealth",{kind:"wealth",item,required:item.system.cost});
   if(act==="horror")return startRoll(actor,"will",{kind:"horror"});
   if(act==="luck")return startRoll(actor,"luck",{kind:"luck"});
   if(act==="wealth")return startRoll(actor,"wealth",{kind:"wealth"});
   if(act==="spell")return startRoll(actor,"spell",{kind:"spell"});
   if(act==="plus"||act==="minus"){const res=s[k],n=act==="plus"?1:-1;return actor.update({[`system.${k}.value`]:clamp(res.value+n,0,res.max)});}
   if(act==="focus"){if(s.usedFocus||s.focus)return warn(L("errors.once"));if(await yes(L("labels.focus"),L("roll.safeScene")))return actor.update({"system.focus":1,"system.usedFocus":true});}
   if(act==="motivation"){if(s.usedMotivation||!s.motivation)return warn(L("errors.once"));if(await yes(L("labels.motivation"),L("roll.motivationConfirm"))){await actor.update({"system.usedMotivation":true});return heal(actor,0,2);}}
   if(act==="memento"){if(!s.memento)return warn(L("errors.memento"));if(s.usedMemento)return warn(L("errors.once"));if(game.combat?.started){if(!s.slow)return warn(L("errors.noAction"));await actor.update({"system.slow":0});}await actor.update({"system.usedMemento":true});return heal(actor,0,1);}
   if(act==="rest"){const p=await ask(L("actions.rest"),`<label>${select("kind",[["hour",L("rest.hour")],["six",L("rest.six")],["creature",L("rest.creature")],["medical",L("rest.medical")]],"hour")}</label>${input("body",0,0,100,L("labels.body"))}${input("mind",0,0,100,L("labels.mind"))}`);if(p){if(p.kind==="hour")await heal(actor,1,0);if(p.kind==="six"){await actor.update({"system.conditions.exhaustion":0,"system.conditions.clumsy":0,"system.conditions.confused":0,"system.conditions.doubtful":0,"system.conditions.weakened":0});await heal(actor,6,2);}if(p.kind==="creature")await heal(actor,s.body.max,0,{medical:true});if(p.kind==="medical")await heal(actor,Number(p.body),Number(p.mind),{medical:true});}return;}
   if(act==="calm"){for(const it of actor.items.filter(i=>i.type==="fear"&&i.system.active))await it.update({"system.active":false});return actor.update({"system.fearText":""});}
   if(act==="action"){if(!s[k]){if(k==="fast"&&s.slow)return actor.update({"system.slow":0});return warn(L("errors.noAction"));}return actor.update({[`system.${k}`]:0});}
   if(act==="autoAllocate"&&actor.type==="investigator"&&s.creation){
    const allocation=suggestedAllocation(s.ageGroup,s.keyAttribute,s.keySkill);
    if(await yes(L("progress.auto"),L("progress.autoConfirm")))return actor.update({"system.attributes":allocation.attributes,"system.skills":allocation.skills});
   }
   if(act==="complete"){const c=creationCheck(s.attributes,s.skills,s.ageGroup,s.keyAttribute,s.keySkill);if(!c.valid&&!await yes(L("actions.creation"),L("errors.creation")))return;
    return actor.update({"system.creation":false,"system.progression":initialProgression(s),"system.body.value":s.body.max,"system.mind.value":s.mind.max,"system.luck":6,"system.capital":capitalFor(s.wealth),"system.wealthPeak":s.wealth});}
   if(act==="xpSkill"){const lv=s.skills[k],cost=skillCost(lv+1);if(lv>=5||s.creation)return;if(s.xp<cost)return warn(L("errors.xp"));if(await yes(L("labels.xp"),`${label(k)} ${lv} → ${lv+1} · ${cost} XP`)&&actor.system.skills[k]===lv)return actor.update({...advancementPatch(actor.system,"skills",cost),[`system.skills.${k}`]:lv+1});}
   if(act==="xpTalent"&&actor.type==="investigator"&&!s.creation){
    const cost=game.settings.get(ID,"slowProgression")&&actor.items.filter(i=>i.type==="talent").length>=3?15:10;if(s.xp<cost)return warn(L("errors.xp"));
    const pt=game.i18n.lang?.startsWith("pt"),choices=TALENTS.map(r=>[r.system.key,pt?r.pt:r.en]).sort((a,b)=>a[1].localeCompare(b[1]));
    const p=await ask(L("actions.xpTalent"),`<div class="eld-form"><p>${cost} XP</p><label>${L("labels.talent")}${select("talent",choices,choices[0][0])}</label></div>`,L("actions.confirm"));if(!p)return;
    const preset=talentPreset(p.talent,pt);if(!preset||actor.system.xp<cost)return warn(L("errors.xp"));
    const [created]=await actor.createEmbeddedDocuments("Item",[preset]);
    try{await actor.update(advancementPatch(actor.system,"talents",cost));}catch(e){await created?.delete();throw e;}
    created?.sheet.render(true);return;
   }
   if(act==="xpRecover"){if(s.xp<20)return warn(L("errors.xp"));if(await yes(L("labels.xp"),L("roll.recoverConfirm"))){await actor.update(advancementPatch(s,"recovery",20));if(item)await item.update({"system.active":false});}return;}
   if(act==="xpWealth"){if(s.xp<10||s.wealth>=s.wealthPeak)return warn(L("errors.xp"));return actor.update({...advancementPatch(s,"wealth",10),"system.wealth":s.wealth+1});}
   if(act==="longterm")return startRoll(actor,k,{kind:"longterm"});
   if(act==="defend"){if(game.combat?.started&&!s.fast&&!s.slow)return warn(L("errors.noAction"));const ethereal=k==="mobility"&&actor.items.some(i=>i.type==="effect"&&i.system.active&&i.system.key==="magic-ethereal-modifier");return startRoll(actor,ethereal?"will":k,{kind:"defense",defending:true});}
   if(act==="condition"){const n=k==="corrupted"?1:clamp(s.conditions[k]+1,0,10);return actor.update({[`system.conditions.${k}`]:n});}
   if(act==="conditionClear")return actor.update({[`system.conditions.${k}`]:Math.max(0,s.conditions[k]-1)});
   if(act==="addItem"){const type=k; if(!TYPES.includes(type))return;const [it]=await actor.createEmbeddedDocuments("Item",[{name:L("actions.new")+" "+label(type),type,system:b.dataset.doom?{doom:1}:{}}]);it?.sheet.render(true);return;}
   if(act==="itemEdit")return item?.sheet.render(true);
   if(act==="itemDelete"&&item&&await yes(L("actions.delete"),item.name))return item.delete();
   if(act==="itemToggle"&&item){const prop=["armor","weapon","gear"].includes(item.type)?"equipped":"active";return item.update({[`system.${prop}`]:!item.system[prop]});}
   if(act==="reload"&&item){const mode=game.settings.get(ID,"ammo");if(mode==="tracked"&&!item.system.reloads)return warn(L("errors.ammo"));if(game.combat?.started&&!s.slow)return warn(L("errors.noAction"));if(game.combat?.started)await actor.update({"system.slow":0});return item.update({"system.shots":0,...mode==="tracked"?{"system.reloads":item.system.reloads-1}:{}});}
   if(act==="itemUse"&&item){const d=item.system;
    if(item.type==="effect"&&d.key==="magic-occultGift-modifier"){
     if(!d.supply)return warn(L("errors.exhausted"));
     const eligible=game.actors.filter(a=>a.type==="investigator"&&a.isOwner&&!a.system.focus);
     if(!eligible.length)return warn(L("magic.noFocusRecipient"));
     const p=await ask(item.name,`<label>${L("magic.focusRecipient")}${select("recipient",eligible.map(a=>[a.id,a.name]),eligible[0].id)}</label>`);
     if(!p)return;const a=game.actors.get(p.recipient);if(!a?.isOwner||a.system.focus)return;
     await a.update({"system.focus":1});return item.update({"system.supply":d.supply-1,"system.active":d.supply>1});
    }
 if(d.perSession&&d.used)return warn(L("errors.once"));if(d.maxUses&&d.uses<=0)return warn(L("errors.exhausted"));if(d.supply>0)await item.update({"system.supply":d.supply-1});if(d.maxUses>0)await item.update({"system.uses":d.uses-1});if(d.perSession)await item.update({"system.used":true});return notice(item.name,d.effect||d.description,actor);}
   if(act==="itemHeal"&&item){if(item.system.permanent)return warn(L("errors.permanent"));if(await yes(L("actions.heal"),item.name))return item.update({"system.active":false});}
   if(act==="itemRoll"&&item){const d=item.system;if(item.type==="weapon")return startRoll(actor,actor.type==="creature"?"might":d.skill&&Object.hasOwn(SKILLS,d.skill)?d.skill:d.ranged?"shoot":"fight",{kind:"attack",item});
    if(item.type==="spell")return startRoll(actor,"spell",{kind:"spell",item});
    if(item.type==="ritual")return startRoll(actor,d.skill||"occult",{kind:"ritual",item});
    if(item.type==="ability"&&d.skill)return startRoll(actor,d.skill,{kind:"skill",item});
    if(d.doom&&!await changeTable("doomSpend",{amount:d.doom,actorUuid:actor.uuid}))return warn(L("errors.doom"));
    return notice(item.name,d.effect||d.description,actor);}
  })));
  // Keep all data inputs inactive for limited observers.
  if(!actor.isOwner)root.querySelectorAll("input,textarea,select").forEach(x=>x.disabled=true);
 }
}
export class EldritchItemSheet extends api.HandlebarsApplicationMixin(sheets.ItemSheetV2){
 static DEFAULT_OPTIONS={actions:{editImage:function(){return imagePicker(this.document,"img");}},classes:["eldritch","eldritch-item"],position:{width:600,height:680},window:{resizable:true},form:{submitOnChange:true,closeOnSubmit:false}};
 static PARTS={main:{template:tpl("item"),scrollable:[".eld-item-body"]}};
 async _prepareContext(options){
  const ctx=await super._prepareContext(options),i=this.document,d=i.system,t=i.type;
  const fields=[],magical=isMagic(t);
  const add=(k,type="number",min=0,max=100)=>fields.push({k,label:label(k),value:d[k],type,min,max,checked:!!d[k],isCheck:type==="checkbox",isSelect:type==="select",isText:type==="text"});
  const common=["gear","weapon","armor","artifact"].includes(t);
  const selectionRows=(key,current)=>{
   if(["form","power","curse","limitation"].includes(key)){
    const pt=game.i18n.lang?.startsWith("pt");
    const options=key==="form"?CATALOG.find(x=>x[0]==="artifacts")[4].map(r=>[pt?r.pt:r.en,pt?r.pt:r.en]):({power:ARTIFACT_POWERS,curse:ARTIFACT_CURSES,limitation:ARTIFACT_LIMITS}[key]).map(r=>[r[pt?2:1],r[0]+" · "+r[pt?2:1]+(r[pt?4:3]?" — "+r[pt?4:3]:"")]);
    if(current&&!options.some(x=>x[0]===current))options.unshift([current,current]);
    return [["",L("labels.none")],...options].map(([value,label])=>({value,label,selected:value===current}));
   }
   if(t==="ritual"&&key==="skill")return RITUAL_SKILLS.map(value=>({value,label:label(SKILLS[value])+" + "+label(value),selected:value===(RITUAL_SKILLS.includes(current)?current:"occult")}));
   const single=t==="talent"&&key==="skill"?Object.keys(SKILLS):[...Object.keys(ATTRS),...Object.keys(SKILLS),"might"];
   const special=key==="modifierScope"?["all","physical","panic","defense","horror","spell","wealth","luck","strength agility","wits empathy"]:[];
   const choices=["",...single,...special];
   if(current&&!choices.includes(current))choices.push(current);
   return choices.map(value=>({value,label:value?value.split(" ").map(k=>label(k)).join(" + "):L("labels.none"),selected:value===current}));
  };
  if(common){add("cost");if(t==="gear")add("costMax");add("quantity");add("weight");add("equipped","checkbox");}
  if(["weapon","gear","spell","ritual","ability","artifact","talent","effect"].includes(t))add("bonus","number",-20,20);
  if(t==="ability"){add("harm");add("horror");} if(t==="weapon"){for(const k of ["harm","horror","range","shots","reloads","blast"])add(k);add("ranged","checkbox");add("automatic","checkbox");}
  if(t==="armor")add("armor");
  if(["gear","artifact"].includes(t))add("supply");
  if(["spell","ritual","ability","talent","armor","injury","trauma","fear","gift","artifact","effect","gear"].includes(t)){add("modifier","number",-20,20);if(!magical)add("modifierScope","select");}
  if(["ability","weapon","effect"].includes(t))add("doom");
  if(["ritual","ability","gear","artifact","effect","weapon","talent"].includes(t)){add("skill","select");if(t==="ritual"){add("threshold");add("ritualCost");}}
  if(magical){add("duration","text");add("harm");add("horror");add("bonusHarm");add("selfHarm");add("selfHorror");add("successDoom");}
  if(["talent","spell","artifact","gear","contact","ability"].includes(t)){add("perSession","checkbox");add("used","checkbox");add("maxUses");add("uses");}
  if(t==="effect"){add("duration","text");add("supply");}
  if(t==="weapon")add("duration","text");
  if(t==="artifact"){for(const k of ["form","power","curse","limitation"])add(k,"select");}
  if(["injury","trauma"].includes(t)){add("healDays");add("healingFormula","text");add("fatal","text");add("permanent","checkbox");}
  add("active","checkbox");add("reference","text");
  const ritualSkill=RITUAL_SKILLS.includes(d.skill)?d.skill:"occult";
  const formula=magical?(i.actor?castingProfile(i.actor,t,i):t==="ritual"?{attributes:[SKILLS[ritualSkill]],skill:ritualSkill}:{attributes:["wits","empathy"],skill:""}):null;
  const magicFormula=formula?[...formula.attributes.map(label),...(formula.skill?[label(formula.skill)]:[])].join(" + "):"";
  return {...ctx,i,d,linkedAttributeLabel:d.castingAttribute?label(d.castingAttribute):linkedAttribute(d.skill||d.modifierScope)?label(linkedAttribute(d.skill||d.modifierScope)):"",magical,magicFormula,magicKind:t==="ritual"?L("roll.ritual"):L("roll.spell"),magicAction:L("magic."+(t==="ritual"?"ceremony":d.actionKind==="fast"?"fast":"slow")),magicResist:label("will"),fields:fields.map(f=>f.isSelect?{...f,options:selectionRows(f.k,f.value)}:f),isTalent:t==="talent",talentOptions:[{key:"",label:L("labels.custom"),selected:!d.key},...talentKeys.map(k=>({key:k,label:CATALOG.find(x=>x[0]==="talents")[4].find(x=>x.system.key===k)?.[game.i18n.lang?.startsWith("pt")?"pt":"en"]??label(k),selected:d.key===k}))],title:label(t)};
 }
 async _onRender(ctx,options){
  await super._onRender(ctx,options);wireNumericControls(this.element,game.i18n.lang);
  this._eldPresetAbort?.abort();this._eldPresetAbort=new AbortController();
  const item=this.document;
  this.element.addEventListener("change",safe(async ev=>{
   if(!item.isOwner)return;
   const name=ev.target?.name,val=ev.target?.value;
   if(item.type==="talent"&&name==="system.key"){
    const patch=talentSelectionUpdate(val,game.i18n.lang?.startsWith("pt"));if(!patch)return;
    ev.stopImmediatePropagation();await item.update(patch);this.render();return;
   }
   // An actual skill fixes its standard linked attribute; the preset's scope stays independent.
   if(name==="system.skill"&&val&&Object.hasOwn(SKILLS,val)){
    ev.stopImmediatePropagation();await item.update({"system.skill":val,"system.castingAttribute":SKILLS[val]});this.render();return;
   }
   if(name==="system.modifierScope"&&item.type==="talent"){
    ev.stopImmediatePropagation();
    await item.update({"system.modifierScope":val,"system.skill":Object.hasOwn(SKILLS,val)?val:"","system.castingAttribute":linkedAttribute(val)});this.render();
   }
  }),{capture:true,signal:this._eldPresetAbort.signal});
 }
}
