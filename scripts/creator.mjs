import {ATTRS,SKILLS,initialBudget} from "./rules.mjs";
import {CATALOG,localization} from "./catalog.mjs";
import {ageCategory,suggestedAllocation,allocationCheck,investigatorData} from "./creator-data.mjs";
import {L,E,label,ask,input,check,select,warn,yes,tr} from "./ui.mjs";
const field=(name,caption,value="",required=false)=>`<label>${E(caption)}<input type="text" name="${E(name)}" value="${E(value)}" ${required?"required":""}></label>`;
const area=(name,caption,value="")=>`<label>${E(caption)}<textarea name="${E(name)}" rows="2">${E(value)}</textarea></label>`;
const wrap=html=>`<div class="eld-form eld-creator-form">${html}</div>`;
const rows=keys=>Object.keys(keys).map(k=>[k,label(k)]);
const indexOptions=(data,pt)=>data.map((row,i)=>[String(i),pt?row.pt:row.en]).sort((a,b)=>a[1].localeCompare(b[1]));
const title=(step)=>L("creator.title")+" · "+step+"/3";
function numMap(data,prefix,keys){
 return Object.fromEntries(Object.keys(keys).map(k=>[k,data[prefix+k]===""?NaN:Number(data[prefix+k])]));
}
function budgetText(ageGroup,keyAttribute,keySkill,attributes,skills){
 const c=allocationCheck(attributes,skills,ageGroup,keyAttribute,keySkill);
 return `${L("creator.attrRemaining")}: ${c.attributes} · ${L("creator.skillRemaining")}: ${c.skills}`;
}
// Called only for the allocation dialog; listen to both ordinary typing and the Eldritch numeric gesture.
const wiredBudgets=new WeakSet();
export function wireCreationBudget(root){
 const budget=root?.querySelector?.("[data-eld-creation-budget]");if(!budget||wiredBudgets.has(budget))return;
 wiredBudgets.add(budget);
 const refresh=()=>{
  const data=Object.fromEntries([...root.querySelectorAll("input[name^='a_'],input[name^='s_']")].map(x=>[x.name,x.value]));
  const {ageGroup,keyAttribute,keySkill}=budget.dataset;
  const a=numMap(data,"a_",ATTRS),s=numMap(data,"s_",SKILLS);
  budget.textContent=budgetText(ageGroup,keyAttribute,keySkill,a,s);
  budget.classList.toggle("invalid",!allocationCheck(a,s,ageGroup,keyAttribute,keySkill).valid);
 };
 root.addEventListener("input",refresh);root.addEventListener("change",refresh);refresh();
}
export async function createInvestigator(){
 if(!game.user.isGM)return warn(L("errors.gm"));
 const pt=game.i18n.lang?.startsWith("pt"),talents=CATALOG.find(x=>x[0]==="talents")[4],contacts=CATALOG.find(x=>x[0]==="items")[4].filter(i=>i.type==="contact");
 const users=game.users.filter(u=>!u.isGM).map(u=>[u.id,u.name]);
 let base={name:"",age:"30",keyAttribute:"wits",keySkill:"observation",wealth:"5",ownerId:"",random:""};
 let age,ageGroup,wealth;
 while(true){
  const p=await ask(title(1),wrap(`<p class="eld-creator-help">${E(L("creator.intro"))}</p>
   ${field("name",L("labels.name"),base.name,true)}
   <div class="eld-grid2">${input("age",base.age,16,150,L("labels.age"))}${input("wealth",base.wealth,1,12,L("labels.wealth"))}</div>
   <div class="eld-grid2"><label>${E(L("labels.keyAttribute"))}${select("keyAttribute",rows(ATTRS),base.keyAttribute)}</label><label>${E(L("labels.keySkill"))}${select("keySkill",rows(SKILLS),base.keySkill)}</label></div>
   <label>${E(L("creator.owner"))}${select("ownerId",[["",L("creator.gmOnly")],...users],base.ownerId)}</label>
   ${check("random",L("creator.random"),!!base.random)}`),L("creator.next"));if(!p)return;
  base=p;age=Number(p.age);ageGroup=ageCategory(age);wealth=Number(p.wealth);
  if(!p.name?.trim()||!ageGroup||!Number.isInteger(wealth)||wealth<1||wealth>12||!Object.hasOwn(ATTRS,p.keyAttribute)||!Object.hasOwn(SKILLS,p.keySkill)){warn(L("creator.invalidBase"));continue;}
  if(wealth>6&&!await yes(L("labels.wealth"),L("creator.wealthException")))continue;
  break;
 }
 const {keyAttribute,keySkill}=base,[attributePoints,skillPoints]=initialBudget(ageGroup);
 let {attributes,skills}=suggestedAllocation(ageGroup,keyAttribute,keySkill,{random:!!base.random});
 while(true){
  const attrFields=Object.keys(ATTRS).map(k=>input("a_"+k,Number.isFinite(attributes[k])?attributes[k]:2,2,k===keyAttribute?5:4,label(k))).join("");
  const skillFields=Object.keys(SKILLS).map(k=>input("s_"+k,Number.isFinite(skills[k])?skills[k]:0,0,k===keySkill?3:2,label(k))).join("");
  const p=await ask(title(2),wrap(`<p class="eld-creator-help">${E(label(ageGroup))} · ${attributePoints} ${E(L("creator.attributePoints"))} · ${skillPoints} ${E(L("creator.skillPoints"))}</p>
   <div class="eld-creator-budget" data-eld-creation-budget data-age-group="${ageGroup}" data-key-attribute="${keyAttribute}" data-key-skill="${keySkill}">${E(budgetText(ageGroup,keyAttribute,keySkill,attributes,skills))}</div>
   <div class="eld-grid2">${attrFields}</div><div class="eld-creator-skills">${skillFields}</div>`),L("creator.next"));if(!p)return;
  attributes=numMap(p,"a_",ATTRS);skills=numMap(p,"s_",SKILLS);
  const c=allocationCheck(attributes,skills,ageGroup,keyAttribute,keySkill);
  if(c.valid)break;
  warn(L("creator.invalidAllocation")+" · "+budgetText(ageGroup,keyAttribute,keySkill,attributes,skills));
 }
 let bio={background:"",appearance:"",motivation:"",darkness:"",memento:"",talent:String(0),contactIndex:String(0),customContact:"",customTalent:""};
 let chosenTalent,chosenContact;
 while(true){
  const p=await ask(title(3),wrap(`
   ${field("background",L("labels.background"),bio.background)}
   ${area("appearance",L("labels.appearance"),bio.appearance)}
   ${area("motivation",L("labels.motivation"),bio.motivation)}
   ${area("darkness",L("labels.darkness"),bio.darkness)}
   ${field("memento",L("labels.memento"),bio.memento)}
   <label>${E(L("labels.talent"))}${select("talent",[...indexOptions(talents,pt),["custom",L("labels.custom")]],bio.talent)}</label>
   ${field("customTalent",L("creator.customTalent"),bio.customTalent)}
   <label>${E(L("labels.contact"))}${select("contactIndex",[...indexOptions(contacts,pt),["custom",L("labels.custom")]],bio.contactIndex)}</label>
   ${field("customContact",L("creator.customContact"),bio.customContact)}`),L("creator.create"));if(!p)return;
  bio=p;
  chosenTalent=p.talent==="custom"?(p.customTalent?.trim()?{name:p.customTalent.trim(),type:"talent",system:{}}:null):talents[Number(p.talent)]?localization(talents[Number(p.talent)],pt):null;
  chosenContact=p.contactIndex==="custom"?(p.customContact?.trim()?{name:p.customContact.trim(),type:"contact",system:{}}:null):contacts[Number(p.contactIndex)]?localization(contacts[Number(p.contactIndex)],pt):null;
  if(chosenTalent&&chosenContact)break;
  warn(L("creator.invalidChoice"));
 }
 const items=[{...chosenTalent,img:"icons/svg/star.svg"},{...chosenContact,img:"icons/svg/mystery-man.svg"}];
 const data=investigatorData({name:base.name,age,ageGroup,keyAttribute,keySkill,wealth,attributes,skills,contact:chosenContact.name,background:bio.background||"",appearance:bio.appearance||"",motivation:bio.motivation||"",darkness:bio.darkness||"",memento:bio.memento||"",items,ownerId:users.some(([id])=>id===base.ownerId)?base.ownerId:"",ownerLevel:CONST.DOCUMENT_OWNERSHIP_LEVELS.OWNER});
 // Persist only once, after all three steps and all budget validation.
 const actor=await CONFIG.Actor.documentClass.create(data);
 if(actor){ui.notifications.info(L("creator.created")+" · "+actor.name);actor.sheet?.render(true);}
 return actor;
}
