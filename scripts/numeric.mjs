// Single-click adjustment and double-click text editing shared across all Eldritch windows.
const attached=new WeakSet();
export const NUMERIC_HINT={pt:"Clique esquerdo: +1 • Clique direito: −1 • Duplo clique: selecionar e digitar",en:"Left click: +1 • Right click: −1 • Double click: select and type"};
export function adjustedNumber(value,direction,min="",max=""){
 const v=Number(value),lo=min===""?-Infinity:Number(min),hi=max===""?Infinity:Number(max);
 return Math.max(lo,Math.min(hi,(Number.isFinite(v)?v:0)+direction));
}
export function wireNumericControls(root,lang="en"){
 for(const el of root.querySelectorAll('input[type="number"]')){
  if(attached.has(el))continue;attached.add(el);
  el.title=NUMERIC_HINT[lang.startsWith("pt")?"pt":"en"];
  let timer=null,editing=false,original="";
  const clear=()=>{if(timer!==null)clearTimeout(timer);timer=null;};
  const commit=()=>el.dispatchEvent(new Event("change",{bubbles:true}));
  const adjust=direction=>{
   if(el.disabled||el.readOnly||editing||!el.isConnected)return;
   const next=adjustedNumber(el.value,direction,el.min,el.max);
   if(String(next)===el.value)return;
   el.value=String(next);el.dispatchEvent(new Event("input",{bubbles:true}));commit();
  };
  el.addEventListener("click",event=>{
   if(event.button!==0||el.disabled||el.readOnly||editing)return;
   clear();
   if(event.detail===1)timer=setTimeout(()=>{timer=null;adjust(1);},400);
  });
  el.addEventListener("contextmenu",event=>{
   if(el.disabled||el.readOnly)return;
   event.preventDefault();event.stopPropagation();clear();
   if(editing){finish();return;}
   adjust(-1);
  });
  const finish=(cancel=false)=>{
   if(!editing)return;
   const typed=el.value.replace(",",".").trim();
   const parsed=typed!==""&&Number.isFinite(Number(typed))?Number(typed):Number(original)||0;
   const next=cancel?original:String(adjustedNumber(parsed,0,el.min,el.max));
   editing=false;el.type="number";el.value=next;el.classList.remove("eld-number-editing");
   if(next!==original)commit();
  };
  el.addEventListener("dblclick",event=>{
   if(el.disabled||el.readOnly)return;
   event.preventDefault();clear();
   if(!editing){original=el.value;editing=true;el.type="text";el.inputMode="decimal";el.classList.add("eld-number-editing");}
   el.focus();el.select();
  });
  el.addEventListener("change",event=>{if(editing)event.stopImmediatePropagation();},true);
  el.addEventListener("keydown",event=>{
   if(!editing)return;
   if(event.key==="Enter"||event.key==="Escape"){event.preventDefault();event.stopPropagation();finish(event.key==="Escape");el.blur();}
  });
  el.addEventListener("blur",()=>finish());
 }
}
