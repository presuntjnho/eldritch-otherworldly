// Core Rules v1.2, pp. 34–37. Independent rules metadata used by the sheet,
// compendium, dialog and chat card; rituals have a suggested source, not a fixed skill in the book.
import {SKILLS,resultCount} from "./rules.mjs";
export const RITUAL_SKILLS=["learning","occult","will"];
const rows=s=>s.trim().split("\n").map(r=>r.split("|"));
const metadata=rows(`
abjureMagic|scene|target|Redireciona a magia anulada.|Redirect the negated spell.
alchemicalTransmutation|instant|self|Transforma dois objetos em vez de um.|Transmute two objects instead of one.
alterFate|instant|self|| 
alterReality|instant|scene|Remove 1 Perdição da reserva do mestre.|Remove 1 Doom from the GM pool.
astralTravel|instant|self|Permite atravessar para outro mundo.|Travel into another world.
banish|instant|target|Impede novo portal no local por um ano.|Prevent a new gate there for one year.
bestialPower|scene|self|Eleva o bônus de Força e Observação para +3.|Raise Strength and Observation bonuses to +3.
binding|scene|target|A criatura deve obedecer ao conjurador enquanto presa.|The bound creature must obey the caster.
blessWeapon|scene|target|A arma causa +1 Dano.|The weapon causes +1 Harm.
blessing|scene|target|Recupera também 1 Mente.|Also restore 1 Mind.
blindingLight|nextTurn|zone|Prolonga por mais um turno.|Extend by one turn.
bloodMagic|instant|target|Causa 3 Dano em vez de 2.|Inflict 3 Harm instead of 2.
bloodMoon|scene|scene|Aumenta o Dano em 2 em vez de 1.|Increase Harm by 2 rather than 1.
bloodPact|scene|target|Afeta dois atributos em vez de um.|Affect two attributes rather than one.
callStorm|instant|target|Causa 5 Dano ou afeta um segundo alvo.|Inflict 5 Harm or affect a second target.
clairvoyance|instant|self|Obtém informação adicional sobre a visão.|Gain further insight from the vision.
clearMind|instant|target|Recupera 3 Mente em vez de 2.|Restore 3 Mind instead of 2.
commune|instant|self|Não sofre Horror.|No Horror is suffered.
conjure|instant|self|Conjura um segundo objeto ou um maior.|Conjure a second object or a larger one.
eldritchFire|scene|target|Causa 3 Dano ao alvo no lançamento.|Inflict 3 Harm on the target when cast.
eldritchInsight|instant|self|Obtém duas pistas em vez de uma.|Gain two clues rather than one.
eldritchPower|scene|self|Eleva bônus de ataque e Dano a +3.|Raise attack bonus and Harm bonus to +3.
eldritchRazor|scene|self|Eleva bônus de ataque a +3; Dano permanece 4.|Raise attack bonus to +3; Harm remains 4.
enchantWeapon|hour|target|Eleva bônus de ataque da arma a +2.|Raise the weapon attack bonus to +2.
ethereal|scene|self|Eleva bônus de Vontade para esquivar ou fugir a +2.|Raise Will bonus for escape or evasion to +2.
gate|instant|self|Sofre apenas 1 Horror.|Suffer only 1 Horror.
healing|instant|target|Recupera 3 Corpo em vez de 2.|Restore 3 Body instead of 2.
influenceMind|instant|target|Causa também 1 Horror ao alvo.|Also inflict 1 Horror on the target.
intervention|instant|target|Eleva bônus do próximo ataque ou esquiva do aliado a +3.|Raise the ally's attack or evade bonus to +3.
livingShadows|scene|self|Eleva bônus de Furtividade a +3.|Raise Stealth bonus to +3.
otherworldlyMist|scene|self|Recupera também 1 Mente.|Also restore 1 Mind.
occultGift|scene|scene||
otherworldlyMind|scene|self|Recupera também 1 Mente.|Also restore 1 Mind.
pactOfKnowledge|permanent|self||
poisonMist|scene|zone|Eleva potência do veneno para 9.|Raise poison Potency to 9.
seekingRitual|instant|self|Encontra algo adicional.|Find something additional.
scrying|instant|self|Recupera também 1 Mente.|Also restore 1 Mind.
seal|instant|scene||
senseGate|instant|self|Recupera também 1 Mente.|Also restore 1 Mind.
otherworldlySigils|maintained|self|Concede Abençoado por um dia.|Grant Blessed for one day.
spiritStorm|instant|zone|Causa 5 Dano a cada inimigo na zona.|Inflict 5 Harm on each enemy in the zone.
strengthOfMind|scene|self|Eleva o ganho de Mente atual e máxima a +2.|Raise current and maximum Mind gain to +2.
summonGhost|instant|scene|Invoca um segundo espírito.|Summon another spirit.
summoning|instant|scene||
otherworldlyVoice|scene|scene|+1 nos testes feitos com a ação lenta adicional.|+1 to rolls using the extra slow action.
wardProtection|scene|self|Eleva bônus de esquiva e defesa para +2.|Raise dodge and defense bonus to +2.
wardBody|scene|self|Absorve os próximos 4 Dano em vez de 3.|Absorb the next 4 Harm instead of 3.
wardMind|scene|self|Absorve os próximos 4 Horror em vez de 3.|Absorb the next 4 Horror instead of 3.
withering|instant|target|O alvo sofre também −1 em todos os testes pela cena.|Target additionally takes −1 on all rolls for the scene.
weakenEldritch|scene|target|Eleva a penalidade dos testes da criatura para −3.|Increase the creature's roll penalty to −3.
`);
const recommended={bloodPact:"occult",commune:"will",occultGift:"occult",pactOfKnowledge:"learning",seekingRitual:"occult",seal:"occult",summonGhost:"will",summoning:"occult"};
const failures={
 bestialPower:["Assume forma bestial; o mestre define as consequências dessa transformação.","Assume a bestial form; GM adjudicates the transformation."],
 binding:["A criatura fica fortalecida: +2 em todos os testes.","The creature is empowered: +2 on all rolls."],
 otherworldlyMind:["O conjurador sofre ruptura mental.","The caster becomes mentally Broken."],
 otherworldlySigils:["A vontade do conjurador se despedaça; adjudique esse efeito.","The caster's will shatters; adjudicate this effect."]
};
const durations={instant:["Instantâneo","Instant"],scene:["Até o fim da cena","Until scene ends"],nextTurn:["Até após o próximo turno dos inimigos","Until after enemies' next turn"],hour:["1 hora","1 hour"],permanent:["Permanente","Permanent"],maintained:["Enquanto mantida; novo teste a cada hora","Maintained; retest hourly"]};
export function magicMetadata(index,ritual){
 const [key,duration,target,ptBonus,enBonus]=metadata[index];
 const skill=ritual?(recommended[key]??"occult"):"";
 const failure=failures[key]??["Falha após forçar: consequência mágica D66 ou consequência narrativa definida pelo mestre.","Failed pushed casting: D66 magical consequence or GM narrative consequence."];
 return {key,testKind:ritual?"ritual":"spell",castingAttribute:ritual?SKILLS[skill]:"wits",secondaryAttribute:ritual?"":"empathy",skill,actionKind:ritual?"ceremony":key==="alterFate"?"fast":"slow",targetKind:target,spellDuration:duration,localizedDuration:durations[duration],localizedFailure:[failure[1],failure[0]],localizedBonus:[enBonus?.trim()||"",ptBonus?.trim()||""],specificFailure:!!failures[key],onceScene:key==="alterReality",otherworldModifier:key==="summoning"?-2:0,resistSkill:"will",bonusHarm:({bloodMagic:3,callStorm:5,eldritchFire:3,spiritStorm:5})[key]||0,selfHarm:key==="bloodMagic"?1:0,selfHorror:({commune:1,gate:2})[key]||0,successDoom:key==="bloodPact"?1:0};
}
export function castingProfile(actor,kind,item=null,chosenSkill=null){
 const s=actor.system??{},at=s.attributes??{},sk=s.skills??{},talents=actor.items?.filter(i=>i.type==="talent"&&i.system.active).map(i=>i.system.key)??[];
 if(actor.type==="creature")return {kind,attribute:"might",attributes:["might"],skill:"",base:Number(at.might)||0,affinity:0};
 if(kind==="ritual"){
  const skill=RITUAL_SKILLS.includes(chosenSkill)?chosenSkill:RITUAL_SKILLS.includes(item?.system?.skill)?item.system.skill:"occult";
  const attribute=SKILLS[skill];return {kind,attribute,attributes:[attribute],skill,base:(at[attribute]||0)+(sk[skill]||0),affinity:0};
 }
 if(talents.includes("eldritchLore"))return {kind,attribute:"wits",attributes:["wits"],skill:"learning",base:(at.wits||0)+(sk.learning||0),affinity:talents.includes("magicalAffinity")?1:0};
 return {kind,attribute:null,attributes:["wits","empathy"],skill:"",base:(at.wits||0)+(at.empathy||0),affinity:talents.includes("magicalAffinity")?1:0};
}
export function magicResult(st){
 const n=resultCount(st),threshold=st.required||1,cost=st.kind==="ritual"?Math.max(threshold,st.ritualCost||threshold):threshold;
 return {success:n>=threshold,costMet:n>=cost,bonusAvailable:!!st.magic?.bonusEffect&&n>cost,consequence:st.kind==="ritual"?n>=threshold&&n<cost:! (n>=threshold)&&!!st.normalPushes};
}
export const isMagic=kind=>kind==="spell"||kind==="ritual";
export function magicSnapshot(item){
 if(!item)return null;
 const d=item.system;return Object.fromEntries(["key","effect","description","bonusEffect","failureEffect","duration","specificFailure","targetKind","actionKind","selfHarm","selfHorror","successDoom","bonusHarm","harm","horror","onceScene","otherworldModifier"].map(k=>[k,d[k]??""]));
}
