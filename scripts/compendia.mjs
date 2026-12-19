import {CATALOG, localization} from "./catalog.mjs";
import {ID} from "./rules.mjs";
import {L,tr,warn} from "./ui.mjs";
export const CATALOG_VERSION=1;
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
let provisionPromise;
export async function provisionCatalog({force=false}={}){
 if(!game.user.isGM||game.users.activeGM?.id&&game.users.activeGM.id!==game.user.id)return;
 if(provisionPromise)return provisionPromise;
 if(!force&&game.settings.get(ID,"catalogVersion")>=CATALOG_VERSION)return provisionMacros();
 provisionPromise=(async()=>{
  const pt=game.i18n.lang?.startsWith("pt"),compendium=foundry.documents.collections.CompendiumCollection;
  let created=0,errors=[];
  for(const [key,ptLabel,enLabel,type,rows] of CATALOG){
   try{
    const id="eldritch-"+key;let pack=game.packs.get("world."+id);
    if(!pack)pack=await compendium.createCompendium({label:"Eldritch · "+(pt?ptLabel:enLabel),name:id,type,package:"world"});
    const locked=pack.locked;if(locked)await pack.configure({locked:false});
    try{
     const existing=await pack.getDocuments();
     const keys=new Set(existing.map(d=>d.getFlag(ID,"catalogKey")).filter(Boolean));
     const byName=new Set(existing.map(d=>d.name));
     const docs=rows.map((row,i)=>{
      const source=localization(row,pt);
      return {...source,img:type==="Actor"?"icons/svg/mystery-man.svg":{weapon:"icons/svg/sword.svg",armor:"icons/svg/shield.svg",spell:"icons/svg/sun.svg",ritual:"icons/svg/circle.svg",fear:"icons/svg/terror.svg",injury:"icons/svg/blood.svg",trauma:"icons/svg/daze.svg",gift:"icons/svg/aura.svg",talent:"icons/svg/star.svg",ability:"icons/svg/lightning.svg",gear:"icons/svg/item-bag.svg",artifact:"icons/svg/diamond.svg",contact:"icons/svg/mystery-man.svg"}[source.type]||"icons/svg/item-bag.svg",flags:{[ID]:{catalogKey:key+":"+i}}};
     }).filter(d=>!keys.has(d.flags[ID].catalogKey)&&!byName.has(d.name));
     const cls=pack.documentClass??CONFIG[type].documentClass;
     if(docs.length){await cls.createDocuments(docs,{pack:pack.collection});created+=docs.length;}
    }finally{if(locked)await pack.configure({locked:true});}
   }catch(e){errors.push(key);console.error(ID,"Catalog",key,e);}
  }
  try{await provisionMacros(pt);}catch(e){errors.push("macros");console.error(ID,"Macros",e);}
  if(!errors.length)await game.settings.set(ID,"catalogVersion",CATALOG_VERSION);
  if(errors.length)warn(tr("Eldritch: some packs could not be populated. Re-run Install compendia. "+errors.join(", "),"Eldritch: alguns compêndios falharam. Execute novamente Instalar compêndios. "+errors.join(", ")));
  else if(created||force)ui.notifications.info(tr("Eldritch compendia and GM macros ready. "+created+" records added.","Compêndios e macros do mestre prontos. "+created+" registros adicionados."));
  return {created,errors};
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
