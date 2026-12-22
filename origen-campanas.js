'use strict';
(()=>{
const params=new URLSearchParams(location.search),origen=params.get('origen');
const permitidos=new Set(['llavero','moto','volante','facebook','negocio']);
if(!permitidos.has(origen))return;
const base='https://gyvoyzxsgckpfkagzjtf.supabase.co';
const key='sb_publishable_i9NtjLajxExcefezErM2wQ_JDHUPvlD';
const uuid=()=>{
 if(globalThis.crypto?.randomUUID)return crypto.randomUUID();
 return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,c=>{const r=Math.random()*16|0,v=c==='x'?r:(r&3|8);return v.toString(16);});
};
let visitante;
try{
 visitante=localStorage.getItem('efc_visitante_campanas');
 if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(visitante||'')){
  visitante=uuid();localStorage.setItem('efc_visitante_campanas',visitante);
 }
}catch{visitante=uuid();}
fetch(base+'/rest/v1/rpc/campana_visita_registrar',{
 method:'POST',
 headers:{apikey:key,'Content-Type':'application/json'},
 body:JSON.stringify({origen,visitante}),
 cache:'no-store',
 keepalive:true
}).catch(()=>{});
params.delete('origen');
const limpia=location.pathname+(params.toString()?'?'+params:'')+location.hash;
history.replaceState(null,'',limpia);
})();
