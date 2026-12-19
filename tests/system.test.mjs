import {test} from "node:test";
import assert from "node:assert/strict";
import {readFile,readdir} from "node:fs/promises";
import {ID,ATTRS,SKILLS,TYPES,CONDITIONS} from "../scripts/rules.mjs";
const root=new URL("../",import.meta.url);
const load=async name=>JSON.parse(await readFile(new URL(name,root),"utf8"));
test("manifest declares real files and matching document types",async()=>{
 const m=await load("system.json");assert.equal(m.id,ID);assert.equal(m.compatibility.verified,"14.365");assert.deepEqual(Object.keys(m.documentTypes.Actor),["investigator","npc","creature"]);assert.deepEqual(Object.keys(m.documentTypes.Item),TYPES);
 for(const p of [...m.esmodules,...m.styles,...m.languages.map(x=>x.path)])assert.ok((await readFile(new URL(p,root))).length>0,p);
});
test("bilingual keys, actual template references and translation coverage",async()=>{
 const en=await load("lang/en.json"),pt=await load("lang/pt-BR.json");
 const flatten=(o,p="")=>Object.entries(o).flatMap(([k,v])=>typeof v==="object"?flatten(v,p+k+"."):[p+k]).sort();
 assert.deepEqual(flatten(en),flatten(pt));
 const keys=new Set(flatten(en));
 for(const dir of ["scripts","templates"])for(const file of await readdir(new URL(dir+"/",root))){
  const str=await readFile(new URL(dir+"/"+file,root),"utf8");
  for(const m of str.matchAll(/\bL\(["']([^"']+)["']\)|localize\s+["'](ELD\.[A-Za-z.]+)["']/g))assert.ok(keys.has(m[1]?"ELD."+m[1]:m[2]),file+" "+m[0]);
 }
 for(const k of [...Object.keys(ATTRS),...Object.keys(SKILLS),...TYPES,...CONDITIONS])assert.ok(keys.has("ELD.labels."+k),k);
});
test("system module imports and registers against a minimal Foundry API mock",async()=>{
 const callbacks=new Map(),registered=[],sets=new Map();
 class DataModel{}
 class Field{constructor(data){this.options=data;}}
 class SchemaField extends Field{}
 class Doc{}
 class App{}
 globalThis.foundry={data:{fields:{NumberField:Field,StringField:Field,BooleanField:Field,SchemaField}},abstract:{TypeDataModel:DataModel},documents:{Actor:Doc,Item:Doc,Combat:Doc,Combatant:Doc,ChatMessage:Doc},dice:{Roll:class{}},applications:{api:{ApplicationV2:App,HandlebarsApplicationMixin:Base=>class extends Base{}},sheets:{ActorSheetV2:App,ItemSheetV2:App},apps:{DocumentSheetConfig:{registerSheet(...a){registered.push(a);}}}}};
 globalThis.Hooks={once:(n,f)=>callbacks.set(n,f),on:(n,f)=>callbacks.set(n,f)};
 globalThis.CONFIG={Actor:{},Item:{},Combat:{},Combatant:{}};
 globalThis.Handlebars={helpers:{},registerHelper(){}};
 globalThis.game={i18n:{localize:k=>k},settings:{register(_id,k,v){sets.set(k,v);}}};
 await import("../scripts/system.mjs");
 callbacks.get("init")();
 assert.equal(registered.length,2);assert.equal(Object.keys(CONFIG.Actor.dataModels).length,3);assert.equal(Object.keys(CONFIG.Item.dataModels).length,TYPES.length);assert.ok(sets.has("initiative"));assert.ok(game.eldritch.startRoll);
 const human=CONFIG.Actor.dataModels.investigator.defineSchema();assert.ok(human.attributes.options.strength);assert.ok(human.skills.options.will);assert.ok(human.body.options.max);
 const creature=CONFIG.Actor.dataModels.creature.defineSchema();assert.ok(creature.attributes.options.might);assert.ok(!creature.skills);
 assert.ok(callbacks.has("renderChatMessageHTML"));assert.ok(callbacks.has("diceSoNiceReady"));
 const {itemEnrichment,legacyIdentityItems}=await import("../scripts/compendia.mjs");
 assert.deepEqual(itemEnrichment({id:"x",type:"gear",system:{description:"My notes",effect:""}},{type:"gear",system:{description:"Book",effect:"Rule"}}),{_id:"x","system.effect":"Rule"});
 const actor={type:"investigator",system:{contact:"My doctor",debt:"A favor"},items:[]};
 const legacy=legacyIdentityItems(actor,true);assert.deepEqual(legacy.map(i=>i.type),["contact","debt"]);
 assert.equal(legacy[0].system.description,"My doctor");
 assert.deepEqual(legacyIdentityItems({...actor,items:[...legacy]},true),[]);

});
