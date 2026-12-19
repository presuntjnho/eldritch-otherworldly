import {ATTRS,SKILLS,initialBudget,creationCheck,capitalFor,stats} from "./rules.mjs";
import {initialProgression} from "./progression.mjs";

// At age 50 keep the existing adult bracket; 51+ is elder, matching the localized sheet.
export function ageCategory(age){
 if(!Number.isInteger(age)||age<16||age>150)return null;
 return age<=25?"young":age<=50?"middle":"old";
}
export function suggestedAllocation(ageGroup,keyAttribute,keySkill,{random=false,rng=Math.random}={}){
 if(!["young","middle","old"].includes(ageGroup)||!Object.hasOwn(ATTRS,keyAttribute)||!Object.hasOwn(SKILLS,keySkill))throw new Error("Invalid creation choices");
 const [attrBudget,skillBudget]=initialBudget(ageGroup);
 const attributes=Object.fromEntries(Object.keys(ATTRS).map(k=>[k,k===keyAttribute?5:2]));
 const skills=Object.fromEntries(Object.keys(SKILLS).map(k=>[k,k===keySkill?3:0]));
 // A suggested spread prioritizes the key skill's related skills; random mode varies all other choices.
 const otherSkills=Object.keys(SKILLS).filter(k=>k!==keySkill);
 const skillOrder=[...otherSkills.filter(k=>SKILLS[k]===SKILLS[keySkill]),...otherSkills.filter(k=>SKILLS[k]!==SKILLS[keySkill])];
 const distribute=(values,budget,keys,max)=>{
  let remaining=budget-Object.values(values).reduce((a,b)=>a+b,0);
  while(remaining>0){
   const available=keys.filter(k=>values[k]<max(k));
   if(!available.length)throw new Error("Insufficient allocation capacity");
   const key=random?available[Math.min(available.length-1,Math.max(0,Math.floor(rng()*available.length)))]:available.reduce((best,k)=>values[k]<values[best]?k:best,available[0]);
   values[key]++;remaining--;
  }
 };
 distribute(attributes,attrBudget,Object.keys(ATTRS).filter(k=>k!==keyAttribute),()=>4);
 distribute(skills,skillBudget,skillOrder,()=>2);
 return {attributes,skills};
}
export function allocationCheck(attributes,skills,ageGroup,keyAttribute,keySkill){
 const validKeys=Object.hasOwn(ATTRS,keyAttribute)&&Object.hasOwn(SKILLS,keySkill)&&["young","middle","old"].includes(ageGroup);
 const parsed=creationCheck(attributes,skills,ageGroup,keyAttribute,keySkill);
 const integer=Object.keys(ATTRS).every(k=>Number.isInteger(attributes[k]))&&Object.keys(SKILLS).every(k=>Number.isInteger(skills[k]));
 return {...parsed,valid:validKeys&&integer&&parsed.valid};
}
export function investigatorData({name,age,ageGroup,keyAttribute,keySkill,wealth,attributes,skills,background,appearance,motivation,darkness,memento,contact,items,ownerId,ownerLevel=3}){
 if(!String(name??"").trim()||ageCategory(age)!==ageGroup||!Number.isInteger(wealth)||wealth<1||wealth>12||!allocationCheck(attributes,skills,ageGroup,keyAttribute,keySkill).valid)throw new Error("Invalid investigator creation data");
 if(!Array.isArray(items)||items.filter(i=>i.type==="talent").length!==1||items.filter(i=>i.type==="contact").length!==1)throw new Error("Investigator requires one talent and one contact");
 const system={age,ageGroup,keyAttribute,keySkill,wealth,wealthPeak:wealth,capital:capitalFor(wealth),attributes,skills,background,appearance,motivation,darkness,memento,contact:"",creation:false,luck:6,focus:0,xp:0,body:{permanent:0},mind:{permanent:0}};
 system.progression=initialProgression(system);
 const maximum=stats(system,items);
 system.body={value:maximum.body,max:maximum.body,permanent:0};
 system.mind={value:maximum.mind,max:maximum.mind,permanent:0};
 return {name:name.trim(),type:"investigator",system,items,ownership:{default:0,...(ownerId?{[ownerId]:ownerLevel}:{})},prototypeToken:{actorLink:true,name:name.trim()}};
}
