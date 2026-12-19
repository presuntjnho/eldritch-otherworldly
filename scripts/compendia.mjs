import {CATALOG, localization} from "./catalog.mjs";
import {talentPreset} from "./talents.mjs";
import {ID} from "./rules.mjs";
import {initialProgression} from "./progression.mjs";
import {L,tr,warn} from "./ui.mjs";
export const CATALOG_VERSION=4;
export const MACROS=[
 ["central","Central do Mestre","GM console","icons/svg/eye.svg"],
 ["createInvestigator","Gerar investigador","Create investigator","icons/svg/mystery-man.svg"],
 ["doom","Contador de Perdição","Doom counter","icons/svg/skull.svg"],
 ["request","Solicitar teste","Request test","icons/svg/d20.svg"],
 ["damage","Aplicar Dano / Horror","Apply Harm / Horror","icons/svg/blood.svg"],
 ["horror","Solicitar Horror","Request Horror","icons/svg/terror.svg"],
 ["table","Tabelas D66","D66 tables","icons/svg/dice-target.svg"],
 ["hazard","Perigos","Hazards","icons/svg/fire.svg"],
 ["darkness","Revelar / ocultar Escuridão","Reveal / conceal Darkness","icons/svg/eye.svg"],
 ["swap","Trocar iniciativa","Swap initiative","icons/svg/clockwork.svg"],
 ["actions","Restaurar ações","Reset actions","icons/svg/clockwork.svg"],
 ["catalog","Instalar compêndios","Install compendia","icons/svg/book.svg"]
];
export function registerCatalogSetting(){
 game.settings.register(ID,"catalogVersion",{scope:"world",config:false,type:Number,default:0});
}
// Update only unfilled annotations and newly introduced fields. Never overwrite player edits.
export function itemEnrichment(doc,source){
 const patch={_id:doc.id};
 if(!source||doc.type!==source.type)return patch;
 for(const k of ["description","effect","bonusEffect","reference","healingFormula","fatal","form","power","curse","limitation","duration","blast","costMax"]){
  const value=source.system?.[k],current=doc.system?.[k];
  if(value!==undefined&&value!==""&&value!==0&&(current===undefined||current===null||current===""||current===0||(k==="description"&&current===doc.system?.reference)))patch["system."+k]=value;
 }
 if(doc.type==="talent"&&source.system?.key){
  const d=source.system,old=doc.system??{},incomplete=!old.description||!old.reference;
  for(const k of ["key","modifierScope","skill","castingAttribute"]){
   if(!old[k]&&d[k])patch["system."+k]=d[k];
  }
  if(incomplete){
   for(const k of ["bonus","modifier","perSession","maxUses","uses"]){
    if(d[k]!==undefined&&(!old[k]||old[k]===0))patch["system."+k]=d[k];
   }
   if(/^(novo talento|new talent)$/i.test(doc.name))patch.name=source.name;
  }
 }
 if(["spell","ritual"].includes(doc.type)&&source.system?.testKind){
  const d=source.system;
  // Only enrich known catalogue entries. Prior releases had no key/profile and all rituals
  // defaulted to Occult. Retain explicitly chosen Learning/Will and custom prose.
  if(!doc.system?.key||!doc.system?.testKind){
   for(const k of ["key","testKind","castingAttribute","secondaryAttribute","actionKind","targetKind","spellDuration","failureEffect","specificFailure","onceScene","otherworldModifier","resistSkill","bonusHarm","selfHarm","selfHorror","successDoom","modifier","threshold","ritualCost","harm","horror","duration","bonusEffect"]){
    if(d[k]!==undefined)patch["system."+k]=d[k];
   }
   const current=doc.system?.skill;
   if(doc.type==="spell"||!current||current==="occult"){
    patch["system.skill"]=d.skill;patch["system.castingAttribute"]=d.castingAttribute;
   }else if(["learning","will"].includes(current))patch["system.castingAttribute"]=current==="will"?"empathy":"wits";
  }
 }
 return patch;
}
const byCatalogKey=new Map(CATALOG.flatMap(([k,,,type,rows])=>type==="Item"?rows.map((r,i)=>[k+":"+i,r]):[]));
const flatRows=CATALOG.flatMap(([, , ,type,rows])=>type==="Item"?rows:rows.flatMap(r=>r.items??[]));
function sourceFor(doc,pt){
 const key=doc.getFlag?.(ID,"catalogKey");
 if(doc.type==="talent"&&doc.system?.key){const source=talentPreset(doc.system.key,pt);if(source)return source;}
 const row=byCatalogKey.get(key)??flatRows.find(r=>r.type===doc.type&&(r.pt===doc.name||r.en===doc.name)&&(r.system.reference===doc.system.reference||["spell","ritual"].includes(doc.type)));
 return row?localization(row,pt):null;
}
async function enrichEmbedded(actor,pt,sourceItems=[]){
 const updates=actor.items.map(doc=>{
  const source=sourceItems.find(i=>i.type===doc.type&&i.name===doc.name)??sourceFor(doc,pt);
  return itemEnrichment(doc,source);
 }).filter(p=>Object.keys(p).length>1);
 if(updates.length)await actor.updateEmbeddedDocuments("Item",updates);
 return updates.length;
}
export function legacyIdentityItems(actor,pt){
 if(!["investigator","npc"].includes(actor.type)||actor.getFlag?.(ID,"identityMigrated"))return [];
 const docs=[];
 for(const type of ["contact","debt"]){
  const value=String(actor.system?.[type]??"").trim();if(!value)continue;
  if(actor.items.some(i=>i.type===type&&(i.name===value||i.system.description===value||i.getFlag?.(ID,"legacyIdentity")===type)))continue;
  docs.push({name:type==="contact"?value:(pt?"Dívida":"Debt"),type,system:{description:value},flags:{[ID]:{legacyIdentity:type}}});
 }
 return docs;
}
async function enrichWorld(pt){
 const items=game.items.map(d=>itemEnrichment(d,sourceFor(d,pt))).filter(p=>Object.keys(p).length>1);
 if(items.length)await CONFIG.Item.documentClass.updateDocuments(items);
 for(const actor of game.actors){
  await enrichEmbedded(actor,pt);
  if(actor.type==="investigator"&&!actor.system.creation&&!actor.system.progression?.initialized)await actor.update({"system.progression":initialProgression(actor.system,{legacy:true})});
  const docs=legacyIdentityItems(actor,pt);
  if(docs.length)await actor.createEmbeddedDocuments("Item",docs);
  if(["investigator","npc"].includes(actor.type)&&!actor.getFlag(ID,"identityMigrated"))await actor.setFlag(ID,"identityMigrated",true);
 }
}
let provisionPromise;
export async function provisionCatalog({force=false}={}){
 if(!game.user.isGM||game.users.activeGM?.id&&game.users.activeGM.id!==game.user.id)return;
 if(provisionPromise)return provisionPromise;
 if(!force&&game.settings.get(ID,"catalogVersion")>=CATALOG_VERSION)return provisionMacros();
 provisionPromise=(async()=>{
  const pt=game.i18n.lang?.startsWith("pt"),compendium=foundry.documents.collections.CompendiumCollection;
  let created=0,updated=0,errors=[];
  for(const [key,ptLabel,enLabel,type,rows] of CATALOG){
   try{
    const id="eldritch-"+key;let pack=game.packs.get("world."+id);
    if(!pack)pack=await compendium.createCompendium({label:"Eldritch · "+(pt?ptLabel:enLabel),name:id,type,package:"world"});
    const locked=pack.locked;if(locked)await pack.configure({locked:false});
    try{
     const existing=await pack.getDocuments();
     const keys=new Set(existing.map(d=>d.getFlag(ID,"catalogKey")).filter(Boolean));
     const byName=new Set(existing.map(d=>d.name));
     const all=rows.map((row,i)=>{
      const source=row.type==="talent"?talentPreset(row.system.key,pt):localization(row,pt);
      return {...source,img:type==="Actor"?"icons/svg/mystery-man.svg":{weapon:"icons/svg/sword.svg",armor:"icons/svg/shield.svg",spell:"icons/svg/sun.svg",ritual:"icons/svg/circle.svg",fear:"icons/svg/terror.svg",injury:"icons/svg/blood.svg",trauma:"icons/svg/daze.svg",gift:"icons/svg/aura.svg",talent:"icons/svg/star.svg",ability:"icons/svg/lightning.svg",gear:"icons/svg/item-bag.svg",artifact:"icons/svg/diamond.svg",contact:"icons/svg/mystery-man.svg",effect:"icons/svg/aura.svg"}[source.type]||"icons/svg/item-bag.svg",flags:{[ID]:{catalogKey:key+":"+i}}};
     });
     const docs=all.filter(d=>!keys.has(d.flags[ID].catalogKey)&&!byName.has(d.name));
     const cls=pack.documentClass??CONFIG[type].documentClass;
     if(docs.length){await cls.createDocuments(docs,{pack:pack.collection});created+=docs.length;}
     if(type==="Item"){
      const patches=existing.map(d=>itemEnrichment(d,all.find(x=>x.flags[ID].catalogKey===d.getFlag(ID,"catalogKey")||x.name===d.name))).filter(p=>Object.keys(p).length>1);
      if(patches.length){await cls.updateDocuments(patches,{pack:pack.collection});updated+=patches.length;}
     }else for(const actor of existing){
      const source=all.find(x=>x.flags[ID].catalogKey===actor.getFlag(ID,"catalogKey")||x.name===actor.name);
      if(source)updated+=await enrichEmbedded(actor,pt,source.items??[]);
     }
    }finally{if(locked)await pack.configure({locked:true});}
   }catch(e){errors.push(key);console.error(ID,"Catalog",key,e);}
  }
  try{await enrichWorld(pt);}catch(e){errors.push("world-items");console.error(ID,"World item enrichment",e);}
  try{await provisionMacros(pt);}catch(e){errors.push("macros");console.error(ID,"Macros",e);}
  if(!errors.length)await game.settings.set(ID,"catalogVersion",CATALOG_VERSION);
  if(errors.length)warn(tr("Eldritch: some packs could not be populated. Re-run Install compendia. "+errors.join(", "),"Eldritch: alguns compêndios falharam. Execute novamente Instalar compêndios. "+errors.join(", ")));
  else if(created||updated||force)ui.notifications.info(tr("Eldritch compendia and GM macros ready. "+created+" records added; "+updated+" enriched.","Compêndios e macros do mestre prontos. "+created+" registros adicionados; "+updated+" enriquecidos."));
  return {created,updated,errors};
 })();
 try{return await provisionPromise;}finally{provisionPromise=null;}
}
export async function provisionMacros(pt=game.i18n.lang?.startsWith("pt")){
 if(!game.user.isGM)return;
 const folderName=pt?"Eldritch · Mestre":"Eldritch · GM";
 let folder=game.folders.find(f=>f.type==="Macro"&&(f.getFlag(ID,"gmFolder")||f.name===folderName));
 if(!folder)folder=await foundry.documents.Folder.create({name:folderName,type:"Macro",flags:{[ID]:{gmFolder:true}}});
 const existing=new Set(game.macros.map(m=>m.getFlag(ID,"gmMacro")).filter(Boolean));
 const docs=MACROS.filter(([key])=>!existing.has(key)).map(([key,ptName,enName,img])=>({name:"Eldritch · "+(pt?ptName:enName),type:"script",img,folder:folder.id,command:`if (!game.user.isGM) return; await game.eldritch.gmAction("${key}");`,ownership:{default:0},flags:{[ID]:{gmMacro:key}}}));
 if(docs.length)await foundry.documents.Macro.createDocuments(docs);
}
