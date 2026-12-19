import {ATTRS,SKILLS,CREATURES,CONDITIONS,TYPES,stats,clamp} from "./rules.mjs";
const f=foundry.data.fields;
const base=foundry.abstract.TypeDataModel;
const num=(initial=0,min=0,max=100)=>new f.NumberField({required:true,nullable:false,integer:true,initial,min,max});
const str=(initial="")=>new f.StringField({required:true,nullable:false,initial});
const bool=(initial=false)=>new f.BooleanField({initial});
const schema=o=>new f.SchemaField(o);
const map=(keys,fn)=>schema(Object.fromEntries(keys.map(k=>[k,fn(k)])));
const resource=(initial=6)=>schema({value:num(initial),max:num(initial,1),permanent:num(0)});
const common=()=>({
  body:resource(),mind:resource(),notes:str(),appearance:str(),armor:num(0),cover:num(0,0,3),
  fast:num(1,0,1),slow:num(1,0,1),conditions:map(CONDITIONS,()=>num(0,0,10)),corruption:num(0,0,4),
  darknessRevealed:bool(),darknessModifier:num(0,-20,20),darknessRequired:num(1,1,10),horrorModifier:num(0,-20,20),
  fearText:str(),brokenBody:num(0),brokenMind:num(0),dead:bool(),dying:bool()
});
function human(){return {...common(),attributes:map(Object.keys(ATTRS),()=>num(3,0,20)),skills:map(Object.keys(SKILLS),()=>num(0,0,6)),
  fixedStats:bool(false),ageGroup:str("middle"),age:num(30,0,150),background:str(),motivation:str(),darkness:str(),memento:str(),contact:str(),
  keyAttribute:str("strength"),keySkill:str("fight"),luck:num(6,0,100),focus:num(0,0,1),wealth:num(5,0,12),wealthPeak:num(5,0,12),capital:num(2,0,100),debt:str(),
  xp:num(0,0,9999),progression:schema({initialized:bool(),legacy:bool(),ageGroup:str("middle"),attributes:map(Object.keys(ATTRS),()=>num(0,0,20)),skills:map(Object.keys(SKILLS),()=>num(0,0,6)),xpSpent:map(["skills","talents","recovery","wealth"],()=>num(0,0,999999))}),usedBackground:bool(),usedMotivation:bool(),usedFocus:bool(),usedMemento:bool(),gmReveals:num(0,0,2),creation:bool(true)};
}
class Human extends base {
 static defineSchema(){return human();}
 prepareDerivedData(){
   const {body,mind}=this.fixedStats&&this.parent?.type==="npc"?{body:this.body.max,mind:this.mind.max}:stats(this,this.parent?.items??[]);
   this.body.max=body;this.mind.max=mind;this.body.value=clamp(this.body.value,0,body);this.mind.value=clamp(this.mind.value,0,mind);
 }
}
export class Investigator extends Human {}
export class NPC extends Human {}
export class Creature extends base{
 static defineSchema(){return {...common(),attributes:map(CREATURES,()=>num(6,0,100)),description:str(),traits:str(),frightening:bool(),greaterHorror:bool(),horrorDifficulty:num(0,-20,20),classification:str("creature")};}
 prepareDerivedData(){this.body.value=clamp(this.body.value,0,this.body.max);}
}
class Entry extends base {
 static defineSchema(){return {description:str(),key:str(),active:bool(true),equipped:bool(false),modifier:num(0,-20,20),modifierScope:str(),cost:num(0),costMax:num(0),blast:num(0),bonus:num(0,-20,20),harm:num(0),horror:num(0),range:num(0,0,20),ranged:bool(),automatic:bool(),shots:num(0,0,3),reloads:num(0),supply:num(0),quantity:num(1),weight:new f.NumberField({initial:1,min:0}),armor:num(0),doom:num(0),threshold:num(1,1,100),ritualCost:num(1,1,100),skill:str(),testKind:str(),castingAttribute:str(),secondaryAttribute:str(),targetItem:str(),actionKind:str(),targetKind:str(),spellDuration:str(),failureEffect:str(),specificFailure:bool(),onceScene:bool(),otherworldModifier:num(0,-20,20),resistSkill:str(),bonusHarm:num(0),selfHarm:num(0),selfHorror:num(0),successDoom:num(0),effect:str(),bonusEffect:str(),duration:str(),form:str(),power:str(),curse:str(),limitation:str(),uses:num(0),maxUses:num(0),perSession:bool(),used:bool(),healDays:num(0),healingFormula:str(),fatal:str(),permanent:bool(),reference:str()};}
}
export const ACTOR_MODELS={investigator:Investigator,npc:NPC,creature:Creature};
export const ITEM_MODELS=Object.fromEntries(TYPES.map(t=>[t,class extends Entry{}]));
