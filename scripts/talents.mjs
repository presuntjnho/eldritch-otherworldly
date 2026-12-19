import {CATALOG,localization} from "./catalog.mjs";
import {ATTRS,SKILLS} from "./rules.mjs";
export const TALENTS=CATALOG.find(x=>x[0]==="talents")[4];
export function linkedAttribute(scope){
 const parts=String(scope??"").split(/\s+/).filter(Boolean);
 const attributes=[...new Set(parts.map(k=>Object.hasOwn(ATTRS,k)?k:SKILLS[k]).filter(Boolean))];
 return attributes.length===1?attributes[0]:"";
}
export function talentPreset(key,pt){
 const row=TALENTS.find(t=>t.system.key===key);if(!row)return null;
 const source=localization(row,pt),d=source.system,scope=d.modifierScope||"";
 return {...source,img:"icons/svg/star.svg",system:{...d,active:true,used:false,perSession:!!d.perSession,uses:0,maxUses:0,bonus:d.bonus||0,modifier:d.modifier||0,
  modifierScope:scope,skill:d.skill||(Object.hasOwn(SKILLS,scope)?scope:""),castingAttribute:d.castingAttribute||linkedAttribute(scope),description:d.description||"",effect:d.effect||d.description||"",bonusEffect:d.bonusEffect||""}};
}
export function talentSelectionUpdate(key,pt){
 const preset=talentPreset(key,pt);if(!preset)return null;
 return {name:preset.name,...Object.fromEntries(Object.entries(preset.system).map(([k,v])=>["system."+k,v]))};
}
