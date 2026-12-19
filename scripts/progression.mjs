// Point allocation and XP advancement in Core Rules v1.2, pp. 4–5 and 11.
// There is no general character level; the progress panel reports actual points and recorded XP.
import {ATTRS,SKILLS,initialBudget,creationCheck,clamp} from "./rules.mjs";
export const XP_CATEGORIES=["skills","talents","recovery","wealth"];
const sum=(obj,keys)=>keys.reduce((n,k)=>n+(Number(obj?.[k])||0),0);
const snapshot=(values,keys)=>Object.fromEntries(keys.map(k=>[k,Number(values?.[k])||0]));
export function initialProgression(s,{legacy=false}={}){
 return {initialized:true,legacy,ageGroup:s.ageGroup||"middle",attributes:snapshot(s.attributes,Object.keys(ATTRS)),skills:snapshot(s.skills,Object.keys(SKILLS)),xpSpent:Object.fromEntries(XP_CATEGORIES.map(k=>[k,0]))};
}
export function advancementPatch(s,category,cost){
 if(!XP_CATEGORIES.includes(category)||!Number.isInteger(cost)||cost<0||Number(s.xp)<cost)throw Error("Invalid XP purchase");
 const p=s.progression?.initialized?s.progression:initialProgression(s,{legacy:true});
 const xpSpent={...snapshot(p.xpSpent,XP_CATEGORIES),[category]:(Number(p.xpSpent?.[category])||0)+cost};
 return {"system.xp":Number(s.xp)-cost,"system.progression":{initialized:true,legacy:!!p.legacy,ageGroup:p.ageGroup,attributes:snapshot(p.attributes,Object.keys(ATTRS)),skills:snapshot(p.skills,Object.keys(SKILLS)),xpSpent}};
}
function card(total,budget,creation){
 const difference=total-budget;
 return {total,budget,meterValue:Math.min(total,budget),remaining:budget-total,difference,deltaText:(difference>0?"+":"")+difference,pct:budget?Math.min(100,Math.max(0,total/budget*100)):0,over:creation&&difference>0,complete:creation&&difference===0};
}
export function progressionSummary(s,items=[]){
 const creating=!!s.creation,p=s.progression?.initialized?s.progression:null;
 const [attrBudget,skillBudget]=initialBudget(creating?s.ageGroup:p?.ageGroup||s.ageGroup);
 const attrsTotal=sum(s.attributes,Object.keys(ATTRS)),skillsTotal=sum(s.skills,Object.keys(SKILLS));
 const validation=creationCheck(s.attributes,s.skills,s.ageGroup,s.keyAttribute,s.keySkill);
 const xpSpent=Object.fromEntries(XP_CATEGORIES.map(k=>[k,Number(p?.xpSpent?.[k])||0]));
 return {creating,ageGroup:creating?s.ageGroup:p?.ageGroup||s.ageGroup,attributes:card(attrsTotal,attrBudget,creating),skills:card(skillsTotal,skillBudget,creating),
  valid:validation.valid,invalid:creating?validation.invalid:[],xp:Number(s.xp)||0,xpSpent,xpSpentTotal:Object.values(xpSpent).reduce((a,b)=>a+b,0),legacy:!creating&&(!p||p.legacy),
  baselineRecorded:!!p,attributeChange:p?attrsTotal-sum(p.attributes,Object.keys(ATTRS)):null,skillChange:p?skillsTotal-sum(p.skills,Object.keys(SKILLS)):null,
  talents:items.filter(i=>i.type==="talent").length,
  groups:Object.entries(ATTRS).map(([key,keys])=>({key,attribute:Number(s.attributes?.[key])||0,skills:sum(s.skills,keys),keyAttribute:s.keyAttribute===key}))};
}
// Rebalance only the requested group when choosing a key attribute or skill.
// Preserve legal points where possible; the designated key receives priority;
// fill or remove the fewest other points necessary to reach the initial budget.
export function rebalancePoints(values,keys,key,budget,min,ordinaryMax,keyMax){
 const result=Object.fromEntries(keys.map(k=>[k,clamp(values?.[k],min,k===key?keyMax:ordinaryMax)]));
 if(!keys.includes(key))return result;
 result[key]=keyMax;
 let total=sum(result,keys);
 while(total>budget){
  const candidates=keys.filter(k=>k!==key&&result[k]>min);
  const pick=candidates.sort((a,b)=>result[b]-result[a])[0]??(result[key]>min?key:null);
  if(!pick)break;result[pick]--;total--;
 }
 while(total<budget){
  const candidates=keys.filter(k=>k!==key&&result[k]<ordinaryMax);
  const pick=candidates.sort((a,b)=>result[a]-result[b])[0]??(result[key]<keyMax?key:null);
  if(!pick)break;result[pick]++;total++;
 }
 return result;
}
export function creationChoicePatch(s,choice,value){
 const keyAttribute=choice==="keyAttribute"?value:s.keyAttribute,keySkill=choice==="keySkill"?value:s.keySkill;
 const ageGroup=choice==="ageGroup"?value:s.ageGroup;
 if(!Object.hasOwn(ATTRS,keyAttribute)||!Object.hasOwn(SKILLS,keySkill)||!["young","middle","old"].includes(ageGroup))return {};
 const [ap,sp]=initialBudget(ageGroup),patch={["system."+choice]:value};
 if(!s.creation)return patch;
 if(choice==="keyAttribute"||choice==="ageGroup")patch["system.attributes"]=rebalancePoints(s.attributes,Object.keys(ATTRS),keyAttribute,ap,2,4,5);
 if(choice==="keySkill"||choice==="ageGroup")patch["system.skills"]=rebalancePoints(s.skills,Object.keys(SKILLS),keySkill,sp,0,2,3);
 return patch;
}
