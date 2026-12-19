export const ID = "eldritch-otherworldly";
export const ATTRS = {
  strength: ["fight","force","machinery","stamina"],
  agility: ["driving","mobility","shoot","stealth"],
  wits: ["learning","medicine","observation","occult"],
  empathy: ["culture","influence","insight","will"]
};
export const SKILLS=Object.fromEntries(Object.entries(ATTRS).flatMap(([a,ss])=>ss.map(s=>[s,a])));
export const CREATURES=["might","mobility","observation"];
export const CONDITIONS=["blessed","cursed","doomed","exhaustion","freezing","inebriated","hungry","clumsy","confused","doubtful","weakened","corrupted","prone","grappled","suppressed"];
export const TYPES=["weapon","armor","gear","talent","spell","ritual","artifact","contact","ability","injury","trauma","gift","debt","fear","effect"];
export const clamp=(v,min=0,max=100)=>Math.max(min,Math.min(max,Math.trunc(Number(v)||0)));
export const successes=values=>values.filter(v=>v===6).length;
export const pool=(...terms)=>clamp(terms.reduce((n,x)=>n+(Number(x)||0),0),0,100);
export const d66=(tens,ones)=>10*tens+ones;
export const d66values=()=>Array.from({length:36},(_,i)=>d66(1+Math.floor(i/6),1+i%6));
export const validRerolls=(values,indices)=>[...new Set(indices)].filter(i=>Number.isInteger(i)&&i>=0&&i<values.length&&values[i]!==6);
export function rerolled(values,indices,newValues){
  const valid=validRerolls(values,indices);
  if(valid.length!==newValues.length)throw Error("Reroll mismatch");
  const result=[...values]; valid.forEach((i,k)=>result[i]=newValues[k]); return result;
}
export const initialBudget=age=>({young:[15,10],middle:[14,12],old:[13,14]}[age]??[14,12]);
export function creationCheck(a,s,age,keyAttribute,keySkill) {
  const [ap,sp]=initialBudget(age);
  let attrPts=0,skillPts=0,invalid=[];
  for(const k of Object.keys(ATTRS)){const v=Number(a[k]??0); attrPts+=v;if(v<2||v>(k===keyAttribute?5:4))invalid.push(k);}
  for(const k of Object.keys(SKILLS)){const v=Number(s[k]??0);skillPts+=v;if(v<0||v>(k===keySkill?3:2))invalid.push(k);}
  return {attributes:ap-attrPts,skills:sp-skillPts,invalid,valid:attrPts===ap&&skillPts===sp&&!invalid.length};
}
export const capitalFor=wealth=>wealth>=11?8:wealth>=9?6:wealth>=7?4:wealth>=5?2:0;
export const skillCost=target=>clamp(target,1,5)*5;
export const canRecover=c=>!(c.exhaustion||c.freezing||c.hungry);
export function stats(s,items=[],creature=false){
  const bonus=(key)=>items.filter(i=>i.type==="talent"&&i.system?.key===key&&i.system?.active!==false).length*2;
  const mindMagic=items.filter(i=>i.type==="effect"&&i.system?.key==="magic-strengthOfMind-modifier"&&i.system.active).reduce((n,i)=>n+(i.system.bonus||0),0);
  return creature?{body:clamp(s.body.max,1,100),mind:0}:{
    body:Math.max(1,(s.attributes.strength+s.attributes.agility)+bonus("toughBody")-s.body.permanent),
    mind:Math.max(1,(s.attributes.wits+s.attributes.empathy)+bonus("strongMind")+mindMagic-s.mind.permanent)
  };
}
export function conditionModifier(s,attribute,skill,kind,items=[]){
  const c=s.conditions??{}; let m=(c.blessed?1:0)-(c.cursed?1:0)-2*(c.inebriated||0);
  const attrs=Array.isArray(attribute)?attribute:[attribute];
  for(const attr of attrs)m-=2*({strength:c.weakened,agility:c.clumsy,wits:c.confused,empathy:c.doubtful}[attr]||0);
  if(skill==="shoot"&&c.suppressed)m-=3;
  if(s.darknessRevealed)m+=Number(s.darknessModifier)||0;
  if(kind==="horror")m+=Number(s.horrorModifier)||0;
  for(const it of items)if(it.system?.active!==false){
    if(["injury","trauma","fear","armor","talent","effect"].includes(it.type)){
      const d=it.system; if(it.type==="armor"&&!d.equipped)continue;
      if(it.type==="effect"&&CONDITIONS.includes(d.key)&&c[d.key])continue; // status already counted above
      if(d.modifier&&(!d.modifierScope||String(d.modifierScope).split(/\s+/).some(k=>[...attrs,skill,kind,"all"].includes(k)||k==="physical"&&attrs.some(a=>["strength","agility"].includes(a))||k==="panic"&&skill!=="stamina"||k==="etherealEvade"&&kind==="defense"&&skill==="will")))m+=d.modifier;
    }
  }
  return m;
}
export function resultCount(state){return Math.max(0,successes(state.values)+(state.automatic||0)-(state.opposed||0));}
export function extraCount(state){return Math.max(0,resultCount(state)-(state.required||1));}
export function horrorLoss(ok,greater,avoidFear=false){return (greater?1:0)+(ok?0:1)+(ok?0:avoidFear?1:0);}
export function damageReduction(harm,cover,armor){const afterCover=Math.max(0,harm-cover);return {absorbed:Math.min(afterCover,armor),harm:Math.max(0,afterCover-armor)};}
export const normalPushLimit=(kind,actorType,keys,attribute)=>kind==="luck"?(keys.includes("lucky")?1:0):["hazard","longterm","defense"].includes(kind)?0:actorType!=="investigator"?1:keys.includes({strength:"strong",agility:"agile",wits:"clever",empathy:"empathetic"}[attribute])?2:1;
// Reference coordinates, neutral summary labels and numerical mechanics (not reproduced narrative text).
export const FEAR=[
 [11,16,"Unease","Inquietação",0,""],[21,23,"Shaking","Tremor",-1,"physical"],[24,26,"Drop held objects","Soltar objetos",0,""],
 [31,33,"Involuntary motion","Movimento involuntário",0,""],[34,36,"Cry; lose slow action","Grito; perde ação lenta",0,""],
 [41,43,"Despair","Desespero",-1,"all"],[44,46,"Panic","Pânico",-2,"panic"],[51,52,"Freeze","Paralisia",0,""],
 [53,54,"Hide","Esconder-se",0,""],[55,56,"Escape","Fuga",0,""],[61,62,"Fight / retreat","Lutar / recuar",0,""],
 [63,64,"Appease","Apaziguar",0,""],[65,65,"Unconscious","Desmaio",0,""],[66,66,"Unable to respond","Sem reação",0,""]
];
export const INJURY=[
 [11,"Wind knocked out","Falta de ar","",0,""],[12,"Dazed","Atordoamento","",0,""],[13,"Acute pain","Dor aguda","",0,""],
 [14,"Ankle sprain","Entorse","0",-2,"mobility"],[15,"Eye bleeding","Sangue nos olhos","0",-2,"observation shoot"],[16,"Head impact","Concussão","1d6",-2,"mobility"],
 [21,"Ear injury","Lesão na orelha","1d6",-2,"observation"],[22,"Toe fractures","Fratura nos dedos do pé","1d6",0,""],[23,"Hand fracture","Fratura da mão","1d6",0,""],
 [24,"Facial injury","Lesão facial","1d6",-2,"influence"],[25,"Thigh injury","Lesão na coxa","2d6",0,""],[26,"Shoulder injury","Lesão no ombro","1d6",0,""],
 [31,"Nasal fracture","Fratura nasal","1d6",-1,"influence observation"],[32,"Abdominal injury","Ferida abdominal","1d6",0,""],[33,"Rib fractures","Costelas fraturadas","2d6",-2,"mobility observation"],
 [34,"Eye trauma","Trauma ocular","2d6",-2,"shoot observation"],[35,"Knee injury","Lesão no joelho","2d6",0,""],[36,"Arm fracture","Braço fraturado","2d6",0,""],
 [41,"Leg fracture","Perna fraturada","2d6",0,""],[42,"Foot crushed","Pé esmagado","3d6",0,""],[43,"Elbow crushed","Cotovelo esmagado","3d6",0,""],
 [44,"Lung injury","Lesão pulmonar","1d6",-2,"stamina mobility","1 day"],[45,"Abdominal bleeding","Hemorragia abdominal","1d6",0,"","2d6 h"],[46,"Internal injury","Ferida interna","2d6",0,"","2d6 h"],
 [51,"Internal trauma","Trauma interno","2d6",-2,"mobility","1 day"],[52,"Major arm injury","Trauma grave no braço","1d6",0,"","2d6 min"],[53,"Major leg injury","Trauma grave na perna","1d6",0,"","2d6 min"],
 [54,"Loss of arm","Perda do braço","",0,"","2d6 h"],[55,"Loss of leg","Perda da perna","",0,"","2d6 h"],[56,"Spinal injury","Lesão na coluna","3d6",0,""],
 [61,"Critical bleeding","Hemorragia crítica","2d6",-1,"stamina","1 round"],[62,"Major bleeding","Hemorragia grave","3d6",-2,"stamina","1 round"],
 [63,"Fatal abdominal wound","Ferimento abdominal fatal","",0,"","instant"],[64,"Fatal head wound","Ferimento craniano fatal","",0,"","instant"],[65,"Fatal head injury","Trauma craniano fatal","",0,"","instant"],[66,"Fatal chest injury","Ferimento torácico fatal","",0,"","instant"]
];
export const TRAUMA=[
 [11,13,"Tremor","Tremor","1d6",-1,"agility"],[14,16,"Disturbed thoughts","Pensamentos perturbados","1d6",-1,"wits"],
 [21,23,"Physical distress","Mal-estar físico","1d6",-1,"strength"],[24,26,"Withdrawal","Retraimento","1d6",-1,"empathy"],
 [31,33,"Anxiety","Ansiedade","1d6",0,""],[34,36,"Nightmares","Pesadelos","1d6",0,""],[41,43,"Phobia","Fobia","1d6",0,""],
 [44,44,"Nocturnal wakefulness","Vigília noturna","2d6",0,""],[45,45,"Dependence","Dependência","1d6",0,""],[46,46,"Fearfulness","Temor","1d6",-1,"horror"],
 [51,51,"Mistrust","Desconfiança","2d6",0,""],[52,52,"False conviction","Convicção falsa","1d6",0,""],[53,53,"Hallucination","Alucinação","1d6",0,""],
 [54,54,"Personality shift","Alteração de personalidade","1d6",0,""],[55,55,"Memory loss","Perda de memória","2d6",0,""],[56,56,"Missing time","Tempo perdido","",0,""],
 [61,61,"Melancholy","Melancolia","2d6",-1,"influence insight"],[62,62,"Fixation","Fixação","2d6",0,""],[63,63,"Unresponsive","Sem resposta","2d6",0,""],
 [64,64,"Irreversible collapse","Colapso irreversível","",0,""],[65,66,"Irreversible break","Ruptura irreversível","",0,""]
];
export const MAGIC=[
 [11,12,"Exhaustion","Exaustão","exhaustion"],[13,14,"Curse","Maldição","cursed"],[15,16,"Doom","Condenação","doomed"],[21,22,"Corruption","Corrupção","corrupted"],[23,24,"Reveal Darkness","Revelar Escuridão","darkness"],[25,26,"Random target","Alvo aleatório",""],[31,36,"Environmental damage","Dano ao ambiente",""],[41,42,"2 Harm","2 de Dano","harm2"],[43,44,"2 Horror","2 de Horror","horror2"],[45,46,"1 Harm + 1 Horror","1 Dano + 1 Horror","both"],[51,52,"Spell lost","Magia perdida",""],[53,54,"Physical break","Ruptura física","breakBody"],[55,56,"Mental break","Ruptura mental","breakMind"],[61,62,"Permanent Body -1","Corpo permanente -1","permBody"],[63,64,"Permanent Mind -1","Mente permanente -1","permMind"],[65,66,"Otherworldly awakening","Despertar sobrenatural",""]
];
const GIFT_NAMES=[
 ["Apocalyptic certainty","Certeza apocalíptica"],["Forbidden insight","Saber proibido"],["Dream crossings","Travessias em sonhos"],["Unknown writing","Escrita desconhecida"],["Borrowed memories","Memórias emprestadas"],["Marked flesh","Carne marcada"],
 ["Void gaze","Olhar do vazio"],["New eye","Novo olho"],["Darkened eyes","Olhos enegrecidos"],["Tentacular change","Mutação tentacular"],["Shadow limb","Membro de sombra"],["Translucent skin","Pele translúcida"],
 ["Dark blood","Sangue escuro"],["Carrion appetite","Apetite por carniça"],["Predatory appetite","Apetite predatório"],["Ominous smoke","Fumaça sinistra"],["Razor teeth","Dentes cortantes"],["Lingering wound","Ferida persistente"],
 ["Shedding skin","Muda de pele"],["Aquatic change","Mutação aquática"],["Intrusive thoughts","Pensamentos captados"],["Fungal growth","Crescimento fúngico"],["Corrosive blood","Sangue corrosivo"],["Toxic saliva","Saliva tóxica"],
 ["Insect host","Hospedeiro de insetos"],["Unfillable void","Vazio insaciável"],["Claws","Garras"],["Additional limb","Membro adicional"],["Bony growths","Crescimentos ósseos"],["Disease immunity","Imunidade a doenças"],
 ["Agility to Strength","Agilidade → Força"],["Empathy −1","Empatia −1"],["Swap physical attributes","Trocar atributos físicos"],["Swap mental attributes","Trocar atributos mentais"],["Wits to Strength","Astúcia → Força"],["Strength to Wits","Força → Astúcia"]
];
const REFERENCE_TABLES={artifactForm:[38,"Artifact form","Forma do artefato"],artifactPower:[39,"Artifact power","Poder do artefato"],artifactCurse:[39,"Artifact curse","Maldição do artefato"],artifactLimit:[39,"Artifact limitation / skill","Limitação / perícia do artefato"],event:[43,"Eldritch event","Evento sobrenatural"]};
export function tableEntry(table,n){
 if(table==="injury"){const e=INJURY.find(x=>x[0]===n);return e&&{en:e[1],pt:e[2],heal:e[3],modifier:e[4],scope:e[5],fatal:e[6]||"",page:25};}
 const source={fear:FEAR,trauma:TRAUMA,magic:MAGIC}[table];
 const e=source?.find(x=>n>=x[0]&&n<=x[1]);
 if(table==="gift"){const x=GIFT_NAMES[d66values().indexOf(n)];return x&&{en:x[0],pt:x[1],page:29};}
 if(REFERENCE_TABLES[table]){const [page,en,pt]=REFERENCE_TABLES[table];return {en,pt,page};}
 if(!e)return null;
 return {en:e[2],pt:e[3],page:{fear:23,trauma:26,magic:34}[table],...(table==="fear"?{modifier:e[4],scope:e[5]}:table==="trauma"?{heal:e[4],modifier:e[5],scope:e[6]}:{effect:e[4]})};
}
