/* FLOWER R13A: owner-only, explicitly scoped catalog routing; DEMO unchanged. */
document.addEventListener('DOMContentLoaded',()=>{
  'use strict';
  const d=window.DPRO,c=window.DPRO_FLOWER_CONFIG;
  if(!d||!c)return;
  const baseDemo=c.SHOP_CODE==='dpro_flower_demo';
  if(baseDemo&&d.isDemo())return;
  const shop=c.SHOP_CODE;
  const enabled=!d.isDemo()&&typeof shop==='string'&&/^[A-Za-z0-9_-]{1,100}$/.test(shop)&&!/_demo$/i.test(shop)&&c.API_BASE_URL==='https://cbknucemarcpbscirzyv.supabase.co/functions/v1/flower-product-ready-v2';
  const edge='https://cbknucemarcpbscirzyv.supabase.co/functions/v1/flower-product-ready-v2';
  const worker='https://dpro-flower-line-api.dpromstk2000.workers.dev';
  const uuid='[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}';
  let token='',generation=0;
  sessionStorage.removeItem('dpro_flower_owner_token');
  sessionStorage.removeItem('dpro_flower_admin_code');
  async function request(host,path,method,body,auth=''){
    const url=host+path;
    const headers={Accept:'application/json'};
    if(auth)headers.Authorization='Bearer '+auth;
    if(body!==undefined)headers['Content-Type']='application/json';
    const r=await fetch(url,{method,headers,body:body===undefined?undefined:JSON.stringify(body),cache:'no-store',redirect:'error',credentials:'omit'});
    const j=await r.json().catch(()=>null);
    if(!r.ok||j?.ok!==true){const e=new Error(typeof j?.message==='string'?j.message:'処理結果を確認できません。');e.status=r.status;e.data={code:j?.code||j?.error||''};throw e;}
    return j;
  }
  const scope='?'+new URLSearchParams({shop_code:shop});
  const revoke=t=>t?request(edge,'/api/owner/session'+scope,'DELETE',undefined,t).catch(()=>{}):Promise.resolve();
  function clear(){const t=token;token='';generation++;sessionStorage.removeItem('dpro_flower_owner_token');return revoke(t);}
  for(const id of ['logoutButton','clearCodeButton','deleteSavedCodeButton'])document.querySelector('#'+id)?.addEventListener('click',clear,{capture:true});
  d.api=async(path,o={})=>{
    if(!enabled||!o.admin)throw Error('店舗の接続設定またはオーナー認証を確認してください。');
    if(typeof path!=='string'||!path.startsWith('/api/')||path.includes('#'))throw Error('許可されていない接続先です。');
    const u=new URL(path,'https://scope.invalid'),p=u.pathname,m=String(o.method||'GET').toUpperCase();
    if(u.origin!=='https://scope.invalid'||u.searchParams.getAll('shop_code').length>1||(u.searchParams.has('shop_code')&&u.searchParams.get('shop_code')!==shop))throw Error('店舗の接続設定が一致しません。');
    u.searchParams.set('shop_code',shop);
    const target=p+u.search;
    if(p==='/api/admin/login'&&m==='POST'){
      const pending=clear(),g=generation;await pending;if(g!==generation)throw Error('ログイン状態が変更されました。');const code=String(o.adminCode||'').trim();
      if(!code)throw Error('管理コードを入力してください。');
      const j=await request(edge,'/api/owner/session'+scope,'POST',{shop_code:shop,code,ttl_minutes:480});
      if(g!==generation||j.demo!==false||j.shop_code!==shop||typeof j.token!=='string'||!/^[0-9a-f]{64}$/.test(j.token)){if(j.shop_code===shop&&typeof j.token==='string'&&/^[0-9a-f]{64}$/.test(j.token))await revoke(j.token);throw Error('店舗別オーナー認証を確認できません。');}
      token=j.token;const input=document.querySelector('#adminCode');if(input)input.value='';return {ok:true,shop_code:shop};
    }
    if(!token)throw Error('オーナー認証が必要です。');
    const config=(p==='/api/owner/config'&&['GET','POST'].includes(m))||(p==='/api/owner/staff-key'&&m==='POST');
    const catalog=(['/api/admin/products','/api/admin/categories'].includes(p)&&['GET','POST'].includes(m))||(m==='PATCH'&&new RegExp('^/api/admin/(products|categories)/'+uuid+'$').test(p))||(m==='POST'&&new RegExp('^/api/admin/products/'+uuid+'/photos$').test(p))||(m==='DELETE'&&o.body===undefined&&new RegExp('^/api/admin/products/'+uuid+'/photos/'+uuid+'$').test(p));
    if(!config&&!catalog)throw Error('この本番業務は契約前準備中です。');
    if(o.body!==undefined&&(!o.body||typeof o.body!=='object'||Array.isArray(o.body)||['shop_code','shop_id','id','storage_path','public_url','photo_url'].some(k=>Object.hasOwn(o.body,k))))throw Error('不正な保存先指定です。');
    const g=generation,t=token;
    try{const j=await request(config?edge:worker,target,m,o.body,t);if(g!==generation||token!==t)throw Error('ログイン状態が変更されました。');return j;}
    catch(e){if(e.status===401&&g===generation)await clear();throw e;}
  };
});
