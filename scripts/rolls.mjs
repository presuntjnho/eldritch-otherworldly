import {ID,ATTRS,SKILLS,CREATURES,clamp,pool,successes,validRerolls,rerolled,resultCount,extraCount,normalPushLimit,horrorLoss,conditionModifier,tableEntry,damageReduction,canRecover,d66,d66values} from "./rules.mjs";
import {CATALOG,localization} from "./catalog.mjs";
import {castingProfile,isMagic,magicResult,magicSnapshot,RITUAL_SKILLS} from "./magic.mjs";
import {E,L,tr,label,ask,input,check,select,notice,chatData,messageMode,warn,safe,yes} from "./ui.mjs";
import {changeTable,state as tableState} from "./gm.mjs";
const {ChatMessage}=foundry.documents;
const Roll=foundry.dice.Roll;
const locks=new Set();
const keys=a=>a.items.filter(i=>i.type==="talent"&&i.system.active).map(i=>i.system.key);
const data=a=>a.system;
const mode=()=>messageMode(game.settings.get("core","messageMode"));
const diceValues=r=>r.dice.flatMap(d=>d.results.filter(x=>x.active!==false&&!x.discarded).map(x=>x.result));
const rollDice=async n=>n>0?new Roll(`${n}d6`).evaluate():null;
const raw=(r)=>r?diceValues(r):[];
const actorFor=async uuid=>uuid?await (foundry.utils.fromUuid ?? globalThis.fromUuid)(uuid):null;
const value=(v)=>Number(v)||0;
const activeFear=(a)=>a.items.filter(i=>i.type==="fear"&&i.system.active);
function calcMod(a,attribute,skill,kind){
 let m=conditionModifier(a.system,attribute,skill,kind,a.items.filter(i=>i.type!=="fear"));
 for (const it of activeFear(a)){
   const {modifier,modifierScope}=it.system;
   if(modifierScope==="physical"&&(Array.isArray(attribute)?attribute:[attribute]).some(a=>["strength","agility"].includes(a))||modifierScope==="panic"&&skill!=="stamina"||modifierScope==="all")m+=modifier;
 }
 return m;
}
function baseFor(a,key,kind,item,override){
 const s=a.system,talent=keys(a),creature=a.type==="creature";
 if(override==="none")override=null;
 if(kind==="luck")return {attribute:null,base:s.luck};
 if(kind==="wealth")return {attribute:null,base:s.wealth};
 if(kind==="hazard")return {attribute:null,base:0};
 if(kind==="longterm")return {attribute:null,base:key==="body"?s.attributes.strength+s.attributes.agility:s.attributes.wits+s.attributes.empathy};
 if(isMagic(kind))return castingProfile(a,kind,item,kind==="ritual"?override:null);
 if(creature){const attribute=CREATURES.includes(key)?key:"might";return {attribute,base:s.attributes[attribute]};}
 let attribute=Object.hasOwn(SKILLS,key)?SKILLS[key]:key;
 if(override&&Object.hasOwn(ATTRS,override))attribute=override;
 return {attribute,base:(s.attributes[attribute]||0)+(s.skills[key]||0)};
}
function baseTitle(a,key,kind,item){return item?.name??({horror:L("roll.horror"),spell:L("roll.spell"),luck:L("roll.luck"),wealth:L("roll.wealth"),hazard:L("roll.hazard"),ritual:L("roll.ritual"),longterm:L("roll.longterm")}[kind]??label(key));}
export async function startRoll(a,key,opts={}){
 if(!a?.isOwner)return warn(L("errors.owner"));
 if(a.system.dead||a.system.body.value===0||(a.type!=="creature"&&a.system.mind.value===0))return notice(L("roll.failure"),L("errors.broken"),a,opts.visibility??mode());
 const s=a.system,talent=keys(a),item=opts.item??null,kind=isMagic(item?.type)?item.type:(opts.kind??"skill"),magical=isMagic(kind);
 const spell=magical?magicSnapshot(item):null,magicAction=kind==="spell"?(item?.system.actionKind==="fast"?"fast":"slow"):"";
 const fixedModifier=magical&&item?value(item.system.modifier):0;
 if(magical&&item?.system.onceScene&&item.getFlag?.(ID,"castScene")===globalThis.canvas?.scene?.id&&globalThis.canvas?.scene?.id){if(!await yes(item.name,L("magic.sceneCheck")))return;}
 
 let required=Math.max(1,opts.required??(kind==="ritual"?item?.system.threshold??1:1),s.darknessRevealed?s.darknessRequired:1);
 if(kind==="longterm")required=Math.max(1,key==="body"?s.brokenBody:s.brokenMind);
 if(kind==="wealth"&&item)required=Math.max(1,item.system.cost);
 const title=baseTitle(a,key,kind,item);
 const b=baseFor(a,key,kind,item);
 const castingFormula=magical?[...b.attributes.map(label),...(b.skill?[label(b.skill)]:[])].join(" + "):"";
 const gmState=tableState(),isPC=a.type==="investigator",human=a.type!=="creature";
 const skillBased=["skill","horror","defense","attack","ritual"].includes(kind);
 const isAttack=kind==="attack",ranged=!!item?.system.ranged;
 const combatMagic=a.items.filter(i=>i.type==="effect"&&i.system.active&&(
  isAttack&&!ranged&&i.system.key==="magic-eldritchPower-modifier"||
  isAttack&&i.system.targetItem&&i.system.targetItem===item?.id||
  (isAttack||kind==="defense"&&key==="mobility")&&i.system.key==="magic-intervention-modifier"));
 const harmMagic=isAttack?combatMagic.reduce((n,i)=>n+(i.system.harm||0),0):0;
 
 let bonus=value(item?.system.bonus)+combatMagic.reduce((n,i)=>n+(i.system.bonus||0),0)+(kind==="horror"&&talent.includes("resolve")?1:0)+(kind==="spell"&&talent.includes("magicalAffinity")?1:0)+(kind==="wealth"&&talent.includes("silverTongued")?1:0)+(kind==="defense"&&opts.resistMagic&&talent.includes("magicalFortitude")?1:0);
 if(kind==="defense"&&!opts.resistMagic&&talent.includes("defensive"))bonus++;
 const talentAttributeOptions=new Set([b.attribute]);
 if(human&&skillBased){
  if(key==="machinery"&&talent.includes("engineer"))talentAttributeOptions.add("wits");
  if(key==="medicine"&&talent.includes("healer"))talentAttributeOptions.add("empathy");
  if(["fight","force"].includes(key)&&talent.includes("martialArtist"))talentAttributeOptions.add("agility");
  if(key==="influence"&&talent.includes("intimidate"))talentAttributeOptions.add("strength");
 }
 const attrBox=human&&kind==="ritual"?`<label>${L("magic.ritualSkill")}${select("ritualSkill",RITUAL_SKILLS.map(k=>{const p=castingProfile(a,kind,item,k);return [k,label(p.attribute)+" + "+label(k)+" ("+p.base+"d6)"];}),b.skill)}</label><p class="eld-meta">${E(L("magic.sourceRule"))}</p>`:human&&skillBased?`<label>${L("roll.attribute")}${select("attribute",Object.keys(ATTRS).map(k=>[k,label(k)]),b.attribute)}</label>`:"";
 const combatFields=isAttack?`<div class="eld-grid2"><label>${L("roll.range")}${select("range",[[0,L("ranges.short")],[-3,L("ranges.engaged")],[-1,L("ranges.medium")],[-2,L("ranges.long")],[-3,L("ranges.extreme")],[3,L("ranges.helpless")]],0)}</label><label>${L("roll.size")}${select("size",[[0,L("sizes.normal")],[2,L("sizes.large")],[-2,L("sizes.small")]],0)}</label></div>${ranged?check("aim",L("roll.aim"))+check("dark",L("roll.dark"))+((item?.system.automatic)?check("auto",L("roll.automatic")):""):""}${check("action",L("roll.useSlow"),!!game.combat?.started)}`:"";
 const options=`<div class="eld-form"><p class="eld-base">${E(a.name)} · ${L("roll.base")} <strong>${b.base}</strong> · ${L("roll.condition")} <strong>${calcMod(a,magical?b.attributes:b.attribute,magical?b.skill:key,kind)}</strong></p>
 ${magical?`<div class="eld-strip"><strong>${E(castingFormula)}</strong><p>${E(L("magic.fixedModifier"))}: ${fixedModifier>=0?"+":""}${fixedModifier} · ${E(kind==="ritual"?L("magic.ceremony"):L("magic."+magicAction))}${kind==="ritual"?" · "+E(L("labels.ritualCost"))+": "+(item?.system.ritualCost??1):""}</p>${spell?.effect?`<p>${E(spell.effect)}</p>`:""}${spell?.bonusEffect?`<p><b>${E(L("labels.bonusEffect"))}:</b> ${E(spell.bonusEffect)}</p>`:""}${spell?.duration?`<p>${E(L("labels.duration"))}: ${E(spell.duration)}</p>`:""}<p>${E(L("magic.resistRule"))}</p></div>`:""}
 ${attrBox}<div class="eld-grid2">${input("modifier",magical&&item?0:opts.modifier??0,-30,30,L("roll.modifier"))}${input("bonus",bonus,-20,30,L("roll.gear"))}
 ${magical&&item?`<label>${E(L("roll.required"))}<input readonly name="required" value="${required}"></label>`:input("required",required,1,100,L("roll.required"))}${input("opposed",opts.opposed??0,0,100,L("roll.opposed"))}
 ${skillBased?input("help",0,0,3,L("roll.help")):input("hazard",opts.hazard??0,0,100,L("roll.extraDice"))}
 ${isPC&&skillBased?input("team",0,0,Math.min(2,gmState.teamwork),L("roll.team")):""}</div>
 ${kind==="horror"?check("greater",L("roll.greater"),opts.greater)+check("familiar",L("roll.familiar")):""}
 ${kind==="spell"?`<div class="eld-grid2">${input("fuelHarm",0,0,s.body.value,L("roll.fuelHarm"))}${input("fuelHorror",0,0,human?s.mind.value:0,L("roll.fuelHorror"))}</div>${game.combat?.started?check("action",L("magic."+magicAction),true):""}`:""}
 ${spell?.otherworldModifier?check("otherworld",L("magic.otherworld")):""}
 ${spell?.key==="bloodPact"?`<label>${L("magic.attributeChoice")}${select("magicAttribute",Object.keys(ATTRS).map(k=>[k,label(k)]),"wits")}</label>`:""}
 ${["otherworldlyMind","pactOfKnowledge"].includes(spell?.key)?`<label>${L("magic.skillChoice")}${select("magicSkill",Object.keys(SKILLS).map(k=>[k,label(k)]),"occult")}</label>`:""}
 ${human&&s.conditions.corrupted&&s.corruption?check("corruption",L("roll.corruption")):""}${combatFields}
 ${kind==="wealth"?input("capital",0,0,s.capital,L("roll.capital")):""}
 <label>${L("roll.visibility")}${select("visibility",[["public",L("roll.public")],["gm",L("roll.gm")],["blind",L("roll.blind")],["self",L("roll.self")]],mode())}</label></div>`;
 const p=await ask(title,options,L("actions.roll"));if(!p)return;
 // Defensive side cannot push in opposed tests; user chooses active party at start.
 const bb=baseFor(a,key,kind,item,kind==="ritual"?p.ritualSkill:p.attribute);
 if(magical)key=bb.skill||"spell";
 const team=clamp(p.team,0,Math.min(2,gmState.teamwork)),help=clamp(p.help,0,3);
 const capital=kind==="wealth"?clamp(p.capital,0,s.capital):0;
 let count=bb.base+fixedModifier+(p.otherworld?value(spell?.otherworldModifier)-fixedModifier:0)+value(p.modifier)+value(p.bonus)+calcMod(a,magical?bb.attributes:bb.attribute,key,kind)+help+team+value(p.hazard);
 let armorFuel=0,mindFuel=0;
 if(kind==="spell"){armorFuel=clamp(p.fuelHarm,0,s.body.value);mindFuel=clamp(p.fuelHorror,0,s.mind.value);if((armorFuel+mindFuel)%2){warn(L("errors.fuel"));return;}count+=(armorFuel+mindFuel)/2;}
 count+=p.corruption?2:0;
 if(isAttack&&ranged){count+=value(p.range)+value(p.size)+(p.aim?(talent.includes("marksman")?3:2):0)+(p.dark?-2:0)+(p.auto?-3:0);}
 if(isAttack&&!ranged)count+=value(p.size);
 count=pool(count);
 if(kind==="horror"&&p.familiar&&s.focus){if(await yes(title,L("roll.spendFocus"))){await a.update({"system.focus":0});return notice(title,L("roll.ignored"),a,p.visibility);}}
 if(isAttack&&item?.system.ranged&&game.settings.get(ID,"ammo")!=="none"&&item.system.shots>=3){warn(L("errors.reload"));return;}
 if(p.action&&game.combat?.started&&!(magicAction==="fast"?s.fast:s.slow)){warn(L(magicAction==="fast"?"errors.noFast":"errors.noAction"));return;}
 if(p.action&&p.aim&&game.combat?.started&&!s.fast){warn(L("errors.noFast"));return;}
 if(item?.system.doom&&!await changeTable("doomSpend",{amount:item.system.doom,actorUuid:a.uuid})){warn(L("errors.doom"));return;}
 if(team&&!await changeTable("teamSpend",{amount:team,actorUuid:a.uuid})){if(item?.system.doom&&game.user.isGM)await changeTable("doomAdd",{amount:item.system.doom,actorUuid:a.uuid});warn(L("errors.team"));return;}
 if(armorFuel||mindFuel)await applyDamage(a,armorFuel,mindFuel,{ignoreArmor:true,ignoreWards:true,mode:p.visibility});
 if(capital)await a.update({"system.capital":s.capital-capital});
 if(p.corruption)await a.update({"system.corruption":s.corruption-1});
 if(kind==="defense"&&!opts.resistMagic&&game.combat?.started){if(!s.fast&&!s.slow)return warn(L("errors.noAction"));await a.update(s.fast?{"system.fast":0}:{"system.slow":0});}
 if(p.action&&game.combat?.started)await a.update(magicAction==="fast"?{"system.fast":0}:{"system.slow":0,...p.aim?{"system.fast":0}:{}});
 const ammo=game.settings.get(ID,"ammo");
 if(isAttack&&item?.system.ranged&&ammo!=="none")await item.update({"system.shots":clamp(item.system.shots+1,0,3)});
 for(const it of combatMagic.filter(i=>i.system.key==="magic-intervention-modifier"))await it.update({"system.active":false});
 const r=await rollDice(count),values=raw(r);
 const st={actorUuid:a.uuid,itemUuid:item?.uuid??null,title,key,kind,attribute:bb.attribute,values,required:magical&&item?required:clamp(p.required,1,100),opposed:clamp(p.opposed,0,100),automatic:capital,normalPushes:0,focusUsed:false,limit:normalPushLimit(kind,a.type,talent,bb.attribute),greater:!!p.greater,corruption:!!p.corruption,autoFire:!!p.auto,ones:values.filter(x=>x===1).length,
  harm:(item?.system.harm??(kind==="attack"?(talent.includes("pugilist")?2:1):0))+harmMagic,horror:item?.system.horror??0,spent:0,final:false,mode:p.visibility??mode(),targetUuids:[...game.user.targets].map(t=>t.actor?.uuid).filter(Boolean),ranged,ritualCost:item?.system.ritualCost??1,wasBackground:false,wasDarkness:false,...(magical?{magic:spell,castingFormula:[...bb.attributes.map(label),...(bb.skill?[label(bb.skill)]:[])].join(" + "),magicAttribute:p.magicAttribute||"",magicSkill:p.magicSkill||"",magicBonus:false,magicApplied:false}: {})};
 
 if(opts.defending)st.limit=0;
 if(kind==="hazard")st.limit=0;
 if(!count){st.limit=0;st.noDice=true;}
 if(magical)st.magicBonus=magicResult(st).bonusAvailable;
 return createCard(st,a,r);
}
// Mechanical effects are resolved from the finalized spell snapshot, never from free-text input.
const APPLY_MAGIC=new Set(["alchemicalTransmutation","alterReality","bestialPower","blessing","bloodMagic","bloodPact","callStorm","clearMind","commune","eldritchFire","gate","healing","influenceMind","livingShadows","otherworldlyMist","otherworldlyMind","pactOfKnowledge","scrying","senseGate","otherworldlySigils","spiritStorm","strengthOfMind","eldritchPower","eldritchRazor","enchantWeapon","blessWeapon","intervention","occultGift","ethereal","wardProtection","wardBody","wardMind","withering","weakenEldritch"]);
function magicCanApply(key){return APPLY_MAGIC.has(key);}
async function applyMagicResult(st,caster){
 const m=st.magic,key=m.key,bonus=!!st.magicBonus&&magicResult(st).bonusAvailable;
 const targetOptions=[...new Set(st.targetUuids??[])];let targets=[];
 for(const uuid of targetOptions){const a=await actorFor(uuid);if(a)targets.push(a);}
 const targetNeeded=["blessing","bloodMagic","bloodPact","callStorm","clearMind","eldritchFire","healing","influenceMind","spiritStorm","withering","weakenEldritch","blessWeapon","enchantWeapon","intervention"].includes(key);
 const healSelf=["blessing","clearMind","healing","bloodPact","blessWeapon","enchantWeapon"].includes(key);
 if(targetNeeded&&!targets.length&&healSelf)targets=[caster];
 if(targetNeeded&&!targets.length)return warn(L("errors.target")),false;
 if(targetNeeded&&targets.some(t=>!t.isOwner))return warn(L("errors.gmDamage")),false;
 if(key==="weakenEldritch"&&targets[0]?.type!=="creature")return warn(L("magic.creatureTarget")),false;
 const names=targetNeeded?targets.map(t=>t.name).join(", "):caster.name;
 let extra="";const selected=targets[0]??caster;
 if(targetNeeded&&targets.length>1&&!["spiritStorm","callStorm","blessWeapon","enchantWeapon"].includes(key))extra+=`<label>${L("magic.targetChoice")}${select("chosenTarget",targets.map(t=>[t.uuid,t.name]),targets[0].uuid)}</label>`;
 if(key==="alterReality"){
  if(!game.user.isGM)return warn(L("errors.gm")),false;
  const clocks=tableState().clocks.filter(c=>c.value>0);
  if(clocks.length)extra+=`<label>${L("gm.tracks")}${select("clock",clocks.map(c=>[c.id,c.name+" · "+c.value+"/"+c.max]),clocks[0].id)}</label>`;
 }
 if(["blessWeapon","enchantWeapon"].includes(key)){
  const weapons=selected.items.filter(i=>i.type==="weapon");
  if(!weapons.length)return warn(L("magic.weaponTarget")),false;
  extra+=`<label>${label("weapon")}${select("weapon",weapons.map(i=>[i.id,i.name]),weapons.find(i=>i.system.equipped)?.id??weapons[0].id)}</label>`;
 }
 if(key==="eldritchRazor")extra+=`<label>${L("magic.skillChoice")}${select("bladeSkill",["fight","will"].map(k=>[k,label(k)]),"fight")}</label>`;
 
 if(key==="bloodPact"&&bonus)extra=`<label>${L("magic.secondAttribute")}${select("second",Object.keys(ATTRS).filter(k=>k!==st.magicAttribute).map(k=>[k,label(k)]),Object.keys(ATTRS).find(k=>k!==st.magicAttribute))}</label>`;
 if(key==="callStorm"&&bonus&&targets.length>1)extra=`<label>${L("labels.bonusEffect")}${select("storm",[["damage",L("magic.stormDamage")],["two",L("magic.stormTwo")]],"damage")}</label>`;
 if(key==="bloodPact"&&targets[0]?.type==="creature")return warn(L("magic.humanTarget")),false;
 if(key==="pactOfKnowledge"&&(!caster.system.skills||!Object.hasOwn(SKILLS,st.magicSkill)))return warn(L("magic.humanTarget")),false;
 const confirm=await ask(st.title,`<div class="eld-form"><p>${E(L("magic.applyConfirm"))} · ${E(names)}</p><p>${E(m.effect)}</p>${bonus?`<p>${E(m.bonusEffect)}</p>`:""}${extra}</div>`,L("magic.apply"));if(!confirm)return false;
 const t=targets.find(t=>t.uuid===confirm.chosenTarget)??targets[0]??caster,damage=(a,h=0,hr=0,opt={})=>applyDamage(a,h,hr,{mode:st.mode,...opt});
 const buff=async(a,modifier,scope,{duration=m.duration,harm=0,bonus=0,supply=0,special="modifier",effectKey="",targetItem=""}={})=>{
  const id=effectKey||"magic-"+key+"-"+special;
  const system={key:id,active:true,modifier,modifierScope:scope,duration,description:m.effect+(st.magicBonus?" · "+m.bonusEffect:""),effect:m.effect,bonus,harm,supply,targetItem};
  const previous=a.items.find(i=>i.type==="effect"&&i.system.key===id);
  if(previous)await previous.update({system});else await a.createEmbeddedDocuments("Item",[{name:st.title,type:"effect",system}]);
 };
 switch(key){
  case "alchemicalTransmutation":await caster.update({"system.capital":caster.system.capital+(bonus?2:1)});break;
  case "alterReality":if(confirm.clock)await changeTable("clockStep",{id:confirm.clock,step:-1,actorUuid:caster.uuid});if(bonus&&tableState().doom>0)await changeTable("doomSpend",{amount:1,actorUuid:caster.uuid});break;
  case "bestialPower":await buff(caster,bonus?3:2,"strength observation");break;
  case "blessing":await buff(t,1,"all",{effectKey:"blessed"});if(bonus)await heal(t,0,1);break;
  case "bloodMagic":await damage(caster,m.selfHarm||1,0,{ignoreArmor:true,ignoreWards:true});await damage(t,bonus?3:2);break;
  case "bloodPact":if(!await changeTable("doomAdd",{amount:1,actorUuid:caster.uuid}))return false;await buff(t,2,[st.magicAttribute||"wits",bonus?confirm.second:""].filter(Boolean).join(" "));break;
  case "callStorm":if(bonus&&confirm.storm==="two"){await damage(t,4);await damage(targets[1],4);}else await damage(t,bonus?5:4);break;
  case "clearMind":await heal(t,0,bonus?3:2);break;
  case "commune":if(!bonus)await damage(caster,0,1);break;
  case "eldritchFire":await damage(t,bonus?3:2);break;
  case "gate":await damage(caster,0,bonus?1:2);break;
  case "healing":await heal(t,bonus?3:2,0);break;
  case "influenceMind":if(bonus)await damage(t,0,1);break;
  case "livingShadows":await buff(caster,bonus?3:2,"stealth");break;
  case "otherworldlyMist":case "scrying":case "senseGate":if(bonus)await heal(caster,0,1);break;
  case "otherworldlyMind":await buff(caster,1,"wits",{special:"wits"});await buff(caster,2,st.magicSkill||"occult",{special:"skill"});if(bonus)await heal(caster,0,1);break;
  case "pactOfKnowledge":await caster.update({["system.skills."+st.magicSkill]:Math.min(6,(caster.system.skills[st.magicSkill]||0)+1)});break;
  case "otherworldlySigils":await buff(caster,1,"strength agility wits empathy");if(bonus)await buff(caster,1,"all",{effectKey:"blessed",duration:L("magic.dayDuration")});break;
  case "spiritStorm":for(const a of targets)await damage(a,bonus?5:4);break;
  case "strengthOfMind":await buff(caster,2,"horror",{bonus:bonus?2:1});await caster.update({"system.mind.value":Math.min(caster.system.mind.max,caster.system.mind.value+(bonus?2:1))});break;
  case "eldritchPower":await buff(caster,0,"",{bonus:bonus?3:2,harm:bonus?3:2});break;
  case "eldritchRazor":{
   const old=caster.items.find(i=>i.type==="weapon"&&i.system.key==="magic-eldritchRazor");
   const system={key:"magic-eldritchRazor",skill:confirm.bladeSkill||"fight",bonus:bonus?3:2,harm:4,ranged:false,equipped:true,duration:m.duration,description:m.effect,effect:m.effect};
   if(old)await old.update({system});else await caster.createEmbeddedDocuments("Item",[{name:st.title,type:"weapon",system}]);break;
  }
  case "enchantWeapon":await buff(t,0,"",{bonus:bonus?2:1,targetItem:confirm.weapon});break;
  case "blessWeapon":await buff(t,0,"",{harm:bonus?1:0,targetItem:confirm.weapon});break;
  case "intervention":await buff(t,0,"",{bonus:bonus?3:2,duration:L("magic.nextAttack")});break;
  case "occultGift":await buff(caster,0,"",{supply:resultCount(st)});break;
  case "ethereal":await buff(caster,bonus?2:1,"etherealEvade",{harm:1});break;
  case "wardProtection":await buff(caster,bonus?2:1,"defense");break;
  case "wardBody":case "wardMind":await buff(caster,0,"",{supply:bonus?4:3});break;
  case "withering":await damage(t,3);if(bonus)await buff(t,-1,"all",{duration:L("magic.sceneDuration")});break;
  case "weakenEldritch":await buff(t,bonus?-3:-2,"all");break;
  default:return false;
 }
 await notice(st.title,L("magic.applied"),caster,st.mode);return true;
}
function cardHTML(st,actor){
 const n=resultCount(st),ok=n>=st.required,magical=isMagic(st.kind),mr=magical?magicResult(st):null,extra=Math.max(0,n-(st.required||1)-st.spent);
 const btn=(act,t,plus="")=>`<button type="button" data-eld-act="${act}" ${plus}>${E(t)}</button>`;
 const values=st.values.map((v,i)=>`<span title="${i+1}" class="eld-die ${v===6?"hit":v===1?"one":""}">${v}</span>`).join("");
 let controls="";
 if(!st.final){
  if(st.values.some(v=>v!==6)){
   if(st.normalPushes<st.limit)controls+=btn("push",L("actions.push"));
   if(!st.focusUsed&&actor?.type==="investigator"&&actor.system.focus&&["skill","attack","horror","spell","ritual"].includes(st.kind))controls+=btn("focus",L("actions.focusPush"));
  }
  if(!st.noDice&&actor?.type==="investigator"&&["skill","attack","ritual","horror","defense"].includes(st.kind)){
   if(!actor.system.usedBackground&&!st.wasBackground&&actor.system.background)controls+=btn("background",L("actions.background"));
   if(!actor.system.darknessRevealed&&!st.wasDarkness&&actor.system.darkness)controls+=btn("darkness",L("actions.darkness"));
  }
  if(st.kind==="horror"&&!ok)controls+=btn("avoidFear",L("actions.avoidFear"));
  const faith=actor?.items.find(i=>i.type==="talent"&&i.system.key==="faith"&&!i.system.used&&i.system.active);
  if(st.kind==="horror"&&!ok&&faith)controls+=btn("faith",L("actions.faith"));
  if(!ok&&actor?.items.some(i=>i.type==="talent"&&i.system.key==="eldritchFavour"&&i.system.active)&&!actor.system.conditions.corrupted)controls+=btn("favour",L("actions.favour"));
  if(extra>0&&["skill","attack","horror","defense"].includes(st.kind)){controls+=btn("team",L("actions.team"))+btn("extra",L("actions.extra"));if(st.key==="will"&&!st.healedMind)controls+=btn("willMind",L("actions.willMind"));}
  if(magical&&mr.bonusAvailable)controls+=btn("magicBonus",L(st.magicBonus?"magic.unselectBonus":"magic.selectBonus"),st.magicBonus?'class="primary"':"");
  if(magical&&st.targetUuids?.length&&st.magic?.targetKind==="target"){controls+=btn("magicResist",L("magic.resist"));controls+=btn("magicOppose",L("magic.recordResistance"));}
  controls+=btn("final",L("actions.finish"),'class="primary"');
 }else if(ok&&st.kind==="attack"&&!st.damageApplied){controls+=btn("damage",L("actions.damage"),'class="primary"');}
 if(st.final&&magical&&ok&&st.magic&&!st.magicApplied&&magicCanApply(st.magic.key))controls+=btn("magicApply",L("magic.apply"),'class="primary"');
 if(st.final&&st.kind==="defense")controls+=btn("defend",L("actions.cancelSuccess"));
 if(st.final&&st.kind==="ritual"&&ok&&n<st.ritualCost)controls+=`<small>${E(L("roll.ritualConsequence"))}</small>`;
 return `<article class="eld-card" data-eld-card><div class="eld-eyebrow">${E(actor?.name??"ELDRITCH")} · ${E(label(st.kind))}</div><h3>${E(st.title)}</h3><div class="eld-dice">${values||'<span>—</span>'}</div><div class="eld-result ${ok?"success":"failure"}"><strong>${n} / ${st.required}</strong><span>${E(ok?L("roll.success"):L("roll.failure"))}${extra?" · "+extra+" "+L("roll.extras"):""}</span></div>
 ${magical?`<div class="eld-magic-summary"><p><b>${E(st.castingFormula??"")}</b>${st.kind==="ritual"?" · "+E(L("labels.ritualCost"))+": "+st.ritualCost:""}</p>${st.magic?.effect?`<p>${E(st.magic.effect)}</p>`:""}${st.magic?.duration?`<p>${E(L("labels.duration"))}: ${E(st.magic.duration)}</p>`:""}${st.magic?.bonusEffect?`<p><b>${E(L("labels.bonusEffect"))}${st.magicBonus&&mr.bonusAvailable?" ✓":""}:</b> ${E(st.magic.bonusEffect)}</p>`:""}${!ok&&st.magic?.failureEffect?`<p><b>${E(L("magic.failureEffect"))}:</b> ${E(st.magic.failureEffect)}</p>`:""}${st.final&&st.magicApplied?`<p>${E(L("magic.applied"))}</p>`:""}</div>`:""}
 <div class="eld-meta">${st.opposed?E(L("roll.opposed"))+": "+st.opposed+" · ":""}${st.automatic?E(L("roll.autoSuccess"))+": "+st.automatic+" · ":""}${st.normalPushes?E(L("actions.push"))+": "+st.normalPushes+" · ":""}${st.focusUsed?E(L("labels.focus"))+" · ":""}${st.final?E(L("roll.finished")):""}</div><div class="eld-card-actions">${controls}</div></article>`;
}
async function createCard(st,a,r,previous=null){
 // Each physical roll is its own native chat roll; this lets Dice So Nice animate only new dice.
 const data=chatData({speaker:ChatMessage.getSpeaker({actor:a}),content:cardHTML(st,a),rolls:r?[r]:[],flags:{[ID]:{roll:st}}},st.mode);
 if(previous){data.whisper=previous.whisper;data.blind=previous.blind;}
 return ChatMessage.create(data);
}
async function updateCard(msg,st,a){return msg.update({content:cardHTML(st,a),[`flags.${ID}.roll`]:st});}
async function supersede(msg,st,a){await msg.update({content:cardHTML({...st,final:true,damageApplied:true},a)+`<p class="eld-meta">${E(L("roll.superseded"))}</p>`,[`flags.${ID}.roll`]:{...st,closed:true,final:true,damageApplied:true}});}
export async function onChatAction(msg,action){
 if(locks.has(msg.id))return;
 locks.add(msg.id);
 try{
 const original=msg.getFlag(ID,"roll");if(!original||original.closed)return;
 const st=foundry.utils.deepClone(original),a=await actorFor(st.actorUuid);
 if(!a?.isOwner||!(msg.isAuthor||game.user.isGM)){warn(L("errors.owner"));return;}
 const s=a.system,ok=resultCount(st)>=st.required,extra=extraCount(st)-st.spent;
 if(st.final&&!["damage","defend","magicApply"].includes(action))return;
 if(action==="magicBonus"){if(!magicResult(st).bonusAvailable)return;st.magicBonus=!st.magicBonus;}
 if(action==="magicOppose"){const p=await ask(L("magic.resist"),input("opposed",st.opposed,0,100,L("roll.opposed")));if(!p)return;st.opposed=clamp(p.opposed);if(!magicResult(st).bonusAvailable)st.magicBonus=false;}
 if(action==="magicResist"){const t=await actorFor(st.targetUuids?.[0]);if(!t?.isOwner)return warn(L("errors.owner"));return startRoll(t,t.type==="creature"?"might":"will",{kind:"defense",resistMagic:true,defending:true});}
 if(action==="magicApply"){if(!st.final||!ok||st.magicApplied||!st.magic)return;if(!await applyMagicResult(st,a))return;st.magicApplied=true;}
 if(action==="push"||action==="focus"){
  const useFocus=action==="focus";
  if(useFocus&&(!s.focus||st.focusUsed||a.type!=="investigator"))return;
  if(!useFocus&&st.normalPushes>=st.limit)return;
  const selectable=st.values.map((v,i)=>v===6?"":check("d"+i,`#${i+1} · ${v}`,true)).join("");
  const p=await ask(L("actions.push"),`<div class="eld-form"><p>${E(L("roll.selectDice"))}</p><div class="eld-push">${selectable}</div></div>`,L("actions.roll"));if(!p)return;
  const indices=validRerolls(st.values,Object.keys(p).filter(k=>/^d\d+$/.test(k)).map(k=>Number(k.slice(1))));if(!indices.length)return;
  if(useFocus){await a.update({"system.focus":0});st.focusUsed=true;}
  else {const amount=a.type==="investigator"?(s.conditions.doomed?2:1):1;
   if(!await changeTable(a.type==="investigator"?"doomAdd":"doomSpend",{amount,actorUuid:a.uuid})){warn(L("errors.doom"));return;}
   st.normalPushes++;
  }
  const hadBonus=isMagic(st.kind)&&magicResult(st).bonusAvailable;const r=await rollDice(indices.length),v=raw(r);st.values=rerolled(st.values,indices,v);if(isMagic(st.kind)&&!hadBonus&&magicResult(st).bonusAvailable)st.magicBonus=true;st.ones+=v.filter(x=>x===1).length;
  await supersede(msg,original,a);return createCard(st,a,r,msg);
 }
 if(action==="background"){if(st.noDice||s.usedBackground||st.wasBackground||!s.background)return;await a.update({"system.usedBackground":true});st.automatic++;st.wasBackground=true;}
 if(action==="darkness"){if(st.noDice||s.darknessRevealed||st.wasDarkness||!s.darkness)return;await a.update({"system.darknessRevealed":true});st.automatic+=st.kind==="horror"?Math.max(1,st.required+st.opposed-successes(st.values)-st.automatic):1;st.wasDarkness=true;}
 if(action==="faith"){const it=a.items.find(i=>i.type==="talent"&&i.system.key==="faith"&&!i.system.used&&i.system.active);if(ok||!it||st.kind!=="horror")return;await it.update({"system.used":true});st.automatic+=Math.max(0,st.required+st.opposed-successes(st.values)-st.automatic);}
 if(action==="favour"){if(ok||s.conditions.corrupted||!keys(a).includes("eldritchFavour"))return;await a.update({"system.conditions.corrupted":1});st.automatic+=Math.max(0,st.required+st.opposed-successes(st.values)-st.automatic);}
 if(action==="extra"){if(extra<1)return;const p=await ask(L("actions.extra"),`<label>${L("roll.explainExtra")}<input name="effect"></label>`);if(!p?.effect)return;st.spent++;await notice(L("actions.extra"),p.effect,a,st.mode);}
 if(action==="willMind"){if(extra<1||st.key!=="will"||st.healedMind)return;st.spent++;st.healedMind=true;await heal(a,0,1);}
 if(action==="team"){if(extra<1)return;if(!await changeTable("teamAdd",{amount:1,actorUuid:a.uuid})){warn(L("errors.team"));return;}st.spent++;}
 if(action==="avoidFear"){if(st.kind!=="horror"||ok)return;if(!await yes(L("actions.avoidFear"),L("roll.avoidConfirm")))return;st.avoidFear=true;action="final";}
 if(action==="final"){
   st.final=true;
   if(st.kind==="defense"&&st.key==="mobility")await a.update({"system.conditions.prone":1});
   if(st.kind==="luck")await a.update({"system.luck":clamp(s.luck+(ok?-1:1),0,100)});
   if(st.kind==="wealth"&&st.normalPushes&&successes(st.values)>0)await a.update({"system.wealth":clamp(s.wealth-1,0,12)});
   if(st.kind==="horror"){
     const loss=horrorLoss(ok,st.greater,st.avoidFear);
     if(loss)await applyDamage(a,0,loss,{mode:st.mode});
     if(!ok&&!st.avoidFear)await drawTable("fear",a,{mode:st.mode});
   }
   if(isMagic(st.kind)){
    const mr=magicResult(st);st.magicBonus=!!st.magicBonus&&mr.bonusAvailable;
    if(!mr.success&&st.magic?.specificFailure){
     await notice(st.title,st.magic.failureEffect,a,st.mode);
     if(st.magic.key==="otherworldlyMind")await applyDamage(a,0,a.system.mind.value,{mode:st.mode});
    }else if(mr.consequence||(!mr.success&&st.kind==="spell"&&st.focusUsed))await drawTable("magic",a,{mode:st.mode});
    if(mr.success&&st.magic?.onceScene){const it=await actorFor(st.itemUuid);if(it&&globalThis.canvas?.scene?.id)await it.setFlag(ID,"castScene",globalThis.canvas.scene.id);}
   }
   if(st.kind==="longterm"){if(!ok)await notice(L("roll.longterm"),L("roll.longtermFail"),a,st.mode);else await a.update({[`system.broken${st.key==="body"?"Body":"Mind"}`]:0});}
   if(s.conditions.corrupted&&!ok&&["attack","skill","horror","ritual","defense"].includes(st.kind)){if(st.corruption)await drawTable("gift",a,{mode:st.mode});else await a.update({"system.corruption":clamp(s.corruption+1,0,4)});}
   if(st.autoFire&&st.ones){const it=await actorFor(st.itemUuid);if(it)await it.update({"system.shots":3});}
   if(st.autoFire){for(const u of st.targetUuids){let target=await actorFor(u);if(target?.isOwner)await target.update({"system.conditions.suppressed":1});}}
 }
 if(action==="damage"){
   if(!st.final||!ok||st.damageApplied||st.kind!=="attack")return;
   const targets=[...game.user.targets].map(t=>t.actor).filter(Boolean);
   const t=targets.length===1?targets[0]:st.targetUuids.length===1?await actorFor(st.targetUuids[0]):null;
   if(!t){warn(L("errors.target"));return;}
   if(!t.isOwner){await notice(L("actions.damage"),`${t.name}: ${st.harm} + ${Math.max(0,extra)} ${L("labels.harm")} / ${st.horror} ${L("labels.horror")} · ${L("errors.gmDamage")}`,a,st.mode);return;}
   const p=await ask(L("actions.damage"),`<div class="eld-form">${input("extra",Math.max(0,extra),0,Math.max(0,extra),L("roll.extraHarm"))}${input("cover",st.ranged?t.system.cover:0,0,3,L("labels.cover"))}${input("cancel",0,0,100,L("roll.cancelled"))}</div>`);if(!p)return;
   const opposed=clamp(p.cancel,0,resultCount(st));const net=resultCount(st)-opposed;
   if(net>=st.required)await applyDamage(t,st.harm+Math.min(clamp(p.extra,0,extra),net-st.required),st.horror,{cover:clamp(p.cover,0,3),mode:st.mode});
   st.damageApplied=true;
 }
 if(action==="defend"){await notice(L("actions.cancelSuccess"),`${resultCount(st)} ${L("roll.successes")}`,a,st.mode);return;}
 await updateCard(msg,st,a);
 }finally{locks.delete(msg.id);}
}
export async function drawD66(){const r=await new Roll("1d6 * 10 + 1d6").evaluate();return {r,n:r.total};}
export async function drawTable(type,a=null,options={}){
 const {r,n:rolled}=await drawD66();let n=rolled;
 if(type==="fear"&&a&&game.settings.get(ID,"narrativeFear")){const p=await ask(L("tables.fear"),`<label>${L("roll.selectFear")}${select("value",d66values().map(v=>[v,`${v}: ${tr(tableEntry("fear",v).en,tableEntry("fear",v).pt)}`]),rolled)}</label>`);if(p)n=Number(p.value);}
 if(type==="fear"&&a&&keys(a).some(k=>["hardened","nervesOfSteel"].includes(k))){if(await yes(L("tables.fear"),tr("Reverse the two digits?","Inverter os dois algarismos?"))){if(keys(a).includes("hardened")||await changeTable("doomAdd",{amount:1,actorUuid:a.uuid}))n=(n%10)*10+Math.floor(n/10);}}
 const e=tableEntry(type,n);if(!e)return;
 const entry=tr(e.en,e.pt),detail=`${L("tables.reference")} ${e.page} · D66 ${n}`;
 await ChatMessage.create(chatData({speaker:ChatMessage.getSpeaker({actor:a}),rolls:[r],content:`<article class="eld-card"><div class="eld-eyebrow">${E(L("tables."+type))}</div><h3>${n} · ${E(entry)}</h3><p>${E(detail)}</p>${e.fatal?`<p>${E(L("labels.fatal"))}: ${E(e.fatal)}</p>`:""}</article>`},options.mode??mode()));
 if(!a?.isOwner)return {n,e};
 if(["injury","trauma","fear","gift"].includes(type)){
  let days=0;if(e.heal?.includes("d6")){const heal=await new Roll(e.heal).evaluate();days=heal.total;await heal.toMessage({speaker:ChatMessage.getSpeaker({actor:a}),flavor:L("labels.healDays")},{messageMode:messageMode(options.mode??mode())});}
  const row=CATALOG.find(x=>x[4].some(r=>r.type===type&&r.en===e.en))?.[4].find(r=>r.type===type&&r.en===e.en);
  const source=row?localization(row,game.i18n.lang?.startsWith("pt")):null;
  await a.createEmbeddedDocuments("Item",[{name:entry,type,system:{...source?.system,description:source?.system.description||detail,modifier:e.modifier||0,modifierScope:e.scope||"",healDays:days,fatal:e.fatal||"",reference:source?.system.reference||detail}}]);
  if(e.fatal==="instant")await a.update({"system.dead":true});else if(e.fatal)await a.update({"system.dying":true});
  if(type==="fear"){await a.update({"system.fearText":entry,...(n>=31&&n<=33?{}:n>=34&&n<=36?{"system.slow":0}:{})});}
 }
 if(type==="gift"&&n>=61&&a.type!=="creature"){const at=a.system.attributes;let update={};
  if(n===61)update={"system.attributes.agility":Math.max(0,at.agility-1),"system.attributes.strength":at.strength+1,...at.agility<=1?{"system.dead":true}:{}};
  if(n===62)update={"system.attributes.empathy":Math.max(0,at.empathy-1)};
  if(n===63)update={"system.attributes.strength":at.agility,"system.attributes.agility":at.strength};
  if(n===64)update={"system.attributes.wits":at.empathy,"system.attributes.empathy":at.wits};
  if(n===65)update={"system.attributes.wits":Math.max(0,at.wits-1),"system.attributes.strength":at.strength+1};
  if(n===66)update={"system.attributes.strength":Math.max(0,at.strength-1),"system.attributes.wits":at.wits+1,...at.strength<=1?{"system.dead":true}:{}};
  if(await yes(entry,L("roll.giftConfirm")))await a.update(update);
 }
 if(type==="magic"){
  if(["exhaustion","cursed","doomed","corrupted"].includes(e.effect))await a.update({[`system.conditions.${e.effect}`]:1});
  else if(e.effect==="darkness")await a.update({"system.darknessRevealed":true});
  else if(e.effect==="harm2")await applyDamage(a,2,0,{ignoreArmor:true,mode:options.mode});
  else if(e.effect==="horror2")await applyDamage(a,0,2,{mode:options.mode});
  else if(e.effect==="both")await applyDamage(a,1,1,{ignoreArmor:true,mode:options.mode});
  else if(e.effect==="breakBody")await applyDamage(a,a.system.body.value,0,{ignoreArmor:true,mode:options.mode});
  else if(e.effect==="breakMind")await applyDamage(a,0,a.system.mind.value,{mode:options.mode});
  else if(e.effect==="permBody")await a.update({"system.body.permanent":a.system.body.permanent+1});
  else if(e.effect==="permMind")await a.update({"system.mind.permanent":a.system.mind.permanent+1});
 }
 return {n,e};
}
export async function applyDamage(a,harm,horror,{cover=0,ignoreArmor=false,ignoreWards=false,mode:visibility=mode()}={}){
 if(!a?.isOwner)return warn(L("errors.owner"));
 const s=a.system,oldBody=s.body.value,oldMind=s.mind.value,human=a.type!=="creature",armorItems=a.items.filter(i=>i.type==="armor"&&i.system.equipped).sort((x,y)=>y.system.armor-x.system.armor);
 const armor=ignoreArmor?0:(armorItems[0]?.system.armor??s.armor);
 const reduction=damageReduction(clamp(harm),clamp(cover,0,3),armor);harm=reduction.harm;horror=human?clamp(horror):0;
 if(reduction.absorbed){const r=await rollDice(reduction.absorbed),loss=raw(r).filter(x=>x===1).length;
 if(loss){if(armorItems[0])await armorItems[0].update({"system.armor":clamp(armor-loss,0,100)});else await a.update({"system.armor":clamp(armor-loss,0,100)});}
 await r.toMessage({speaker:ChatMessage.getSpeaker({actor:a}),flavor:`${L("labels.armor")} · ${reduction.absorbed} / -${loss}`},{messageMode:messageMode(visibility)});}
 if(!ignoreWards){
  if(harm>0&&a.items.some(i=>i.type==="effect"&&i.system.active&&i.system.key==="magic-ethereal-modifier"))harm=Math.max(0,harm-1);
  for(const [key,amount] of [["magic-wardBody-modifier",harm],["magic-wardMind-modifier",horror]]){
   const ward=a.items.find(i=>i.type==="effect"&&i.system.key===key&&i.system.active&&i.system.supply>0);
   if(!ward||amount<=0)continue;
   const absorbed=Math.min(amount,ward.system.supply),remaining=ward.system.supply-absorbed;
   await ward.update({"system.supply":remaining,"system.active":remaining>0});
   if(key.includes("wardBody"))harm-=absorbed;else horror-=absorbed;
   await notice(ward.name,L("magic.absorbed")+": "+absorbed,a,visibility);
  }
 }
 const body=Math.max(0,s.body.value-harm),mind=human?Math.max(0,s.mind.value-horror):0;
 const breakBody=harm>0&&s.body.value>0&&body===0,breakMind=horror>0&&s.mind.value>0&&mind===0;
 const update={"system.body.value":body};if(human)update["system.mind.value"]=mind;
 if(breakBody)update["system.brokenBody"]=s.brokenBody+1;if(breakMind)update["system.brokenMind"]=s.brokenMind+1;
 await a.update(update);
 await notice(L("actions.damage"),`${L("labels.harm")}: ${harm} · ${L("labels.horror")}: ${horror} · ${L("labels.body")}: ${body}${human?" · "+L("labels.mind")+": "+mind:""}`,a,visibility);
 if(human&&breakBody)await drawTable("injury",a,{mode:visibility});
 if(human&&breakMind)await drawTable("trauma",a,{mode:visibility});
 if(human&&horror>0&&oldMind===0&&!breakMind)await notice(L("tables.trauma"),L("roll.permanentTrauma"),a,visibility);
 if(human&&harm>0&&oldBody===0&&!breakBody)await notice(L("tables.injury"),L("roll.brokenHit"),a,visibility);
}
export async function heal(a,body=0,mind=0,{medical=false}={}){
 const s=a.system;if(!canRecover(s.conditions)&&!medical){warn(L("errors.recover"));return;}
 const update={"system.body.value":clamp(s.body.value+body,0,s.body.max)};
 if(a.type!=="creature"){
  if(game.settings.get(ID,"deepHorror")&&mind>0){let permanent=0;const r=await rollDice(Math.min(mind,s.mind.max-s.mind.value));permanent=raw(r).filter(x=>x===1).length;if(permanent){update["system.mind.permanent"]=s.mind.permanent+permanent;mind-=permanent;}if(r)await r.toMessage({speaker:ChatMessage.getSpeaker({actor:a}),flavor:L("settings.deepHorror")});}
  update["system.mind.value"]=clamp(s.mind.value+mind,0,s.mind.max-(update["system.mind.permanent"]?update["system.mind.permanent"]-s.mind.permanent:0));
 }
 await a.update(update);
}
export async function damageDialog(a){const p=await ask(a.name,`<div class="eld-form">${input("harm",0,0,100,L("labels.harm"))}${input("horror",0,0,100,L("labels.horror"))}${input("cover",0,0,3,L("labels.cover"))}${check("ignore",L("roll.ignoreArmor"))}</div>`,L("actions.damage"));if(p)await applyDamage(a,value(p.harm),value(p.horror),{cover:value(p.cover),ignoreArmor:!!p.ignore});}
export async function tableDialog(a){const p=await ask(L("actions.table"),`<label>${select("table",["fear","injury","trauma","magic","gift","artifactForm","artifactPower","artifactCurse","artifactLimit","event"].map(k=>[k,L("tables."+k)]),"fear")}</label>`,L("actions.roll"));if(p)await drawTable(p.table,a);}
