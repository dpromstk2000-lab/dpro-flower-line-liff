/* FLOWER R1.3A: authenticated owner configuration. No DEMO writes. */
(function(root){
"use strict";
const validShop = s => typeof s==='string' && /^[A-Za-z0-9_-]{1,100}$/.test(s) && !/_demo$/i.test(s);
const canEdit = (d,c) => !d.isDemo() && validShop(c.SHOP_CODE);
function client(d,c){
  if(!canEdit(d,c)) throw Error('DEMOでは保存できません。');
  const path='/api/owner/config?'+new URLSearchParams({shop_code:c.SHOP_CODE});
  return {get:()=>d.api(path,{admin:true}),save:(action,payload,version)=>{
    if(!canEdit(d,c)) throw Error('DEMOでは保存できません。');
    if(!Number.isSafeInteger(version)||version<0||version>999999999)throw Error('設定バージョンが不正です。');
    if(!['shop_save','hours_save','blackout_add','blackout_remove','staff_save'].includes(action)||!payload||Array.isArray(payload)||typeof payload!=='object'||'shop_code' in payload||'shop_id' in payload)throw Error('不正な設定操作です。');
    return d.api(path,{admin:true,method:'POST',body:{action,payload:{...payload,expected_version:version}}});
  }};
}
const generations=new WeakMap(), days=['日','月','火','水','木','金','土'];
function el(tag,parent,text,cls){const e=document.createElement(tag);if(text!==undefined)e.textContent=String(text);if(cls)e.className=cls;if(parent)parent.appendChild(e);return e;}
function field(parent,key,label,value,opt={}){
  const wrap=el('label',parent,undefined,'field');el('span',wrap,label);let x;
  if(opt.choices){x=el('select',wrap);for(const [v,t] of opt.choices){const o=el('option',x,t);o.value=v;}x.value=value??'';}
  else{x=el('input',wrap);x.type=opt.type||'text';if(x.type==='checkbox')x.checked=Boolean(value);else x.value=value??'';}
  x.name=key;if(opt.required)x.required=true;if(opt.maxLength)x.maxLength=opt.maxLength;if(opt.pattern)x.pattern=opt.pattern;if(opt.min)x.min=opt.min;if(opt.step)x.step=opt.step;if(opt.readOnly)x.readOnly=true;return x;
}
function block(parent,title){const s=el('section',parent,undefined,'owner-content-card');s.style.marginTop='14px';el('h3',s,title);return s;}
function button(parent,label,type='button'){const b=el('button',parent,label,'btn btn-secondary');b.type=type;return b;}
function clear(host){generations.set(host,(generations.get(host)||0)+1);host.replaceChildren();}
async function render(host,d,c,saved=false){
  const api=client(d,c),gen=(generations.get(host)||0)+1;generations.set(host,gen);const current=()=>generations.get(host)===gen;
  host.replaceChildren();host.style.whiteSpace='normal';let busy=false,locked=false,version;
  const status=el('p',host,'店舗設定を取得中…','alert');status.setAttribute('role','status');status.dataset.configStatus='1';
  const body=el('div',host),reload=button(host,'設定を再読み込み');reload.dataset.configReload='1';
  reload.addEventListener('click',()=>{if(!busy&&current())render(host,d,c).catch(()=>{});});
  function msg(t,error=false){if(current()){status.textContent=t;status.className=error?'alert alert-error':'alert alert-success';}}
  let data;try{data=await api.get();if(!current())return;version=data.settings_version;if(data.ok!==true||!Number.isSafeInteger(version)||version<0||!data.shop||!Array.isArray(data.hours)||!Array.isArray(data.blackouts)||!Array.isArray(data.staff))throw Error('invalid response');}
  catch(e){msg(saved?'保存済みですが再取得できません。再読み込みしてください。':'設定を取得できません。認証・接続設定を確認してください。',true);return;}
  msg(saved?'保存しました。最新の設定を表示しています。':'認証済みオーナー専用の設定画面です。');
  async function save(action,payload){
    if(busy||locked||!current())return;clearIssuedKey();busy=true;reload.disabled=true;
    const controls=[...body.querySelectorAll('input,select,button')];controls.forEach(x=>x.disabled=true);
    try{const result=await api.save(action,payload,version);if(result.ok!==true||!Number.isSafeInteger(result.settings_version)||result.settings_version<=version)throw Error('invalid save response');if(!current())return;locked=true;await render(host,d,c,true);}
    catch(e){if(!current())return;locked=true;msg(e.status===409||e.data?.code==='VERSION_CONFLICT'?'別の操作で設定が変更されました。再読み込みしてから入力し直してください。':'保存を確認できませんでした。再読み込みして状態を確認してください。',true);}
    finally{busy=false;if(current())reload.disabled=false;}
  }
  function submit(parent,action,read){parent.dataset.configAction=action;button(parent,'保存','submit');parent.addEventListener('submit',e=>{e.preventDefault();if(parent.reportValidity())save(action,read());});}
  const sf=el('form',block(body,'店舗基本情報')),shop={};
  for(const [k,l,m] of [['shop_name','店舗名',200],['phone','電話番号',30],['postal_code','郵便番号',12],['address','所在地',500],['email','メールアドレス',254]])shop[k]=field(sf,k,l,data.shop[k],{required:k==='shop_name',maxLength:m,type:k==='email'?'email':'text'});
  submit(sf,'shop_save',()=>Object.fromEntries(Object.entries(shop).map(([k,x])=>[k,x.value.trim()])));
  const hs=block(body,'営業時間・定休日');for(let w=0;w<7;w++){
    const h=data.hours.find(x=>Number(x.weekday)===w)||{is_closed:true};const f=el('form',hs);f.dataset.weekday=String(w);el('h4',f,days[w]+'曜日');
    const closed=field(f,'is_closed','定休日',h.is_closed,{type:'checkbox'});
    const start=field(f,'open_time','開店',String(h.open_time||'09:00').slice(0,5),{type:'time',step:'1800',required:true});
    const end=field(f,'close_time','閉店',String(h.close_time||'18:00').slice(0,5),{type:'time',step:'1800',required:true});
    const toggle=()=>{start.disabled=end.disabled=closed.checked;};closed.addEventListener('change',toggle);toggle();
    submit(f,'hours_save',()=>({weekday:w,is_closed:closed.checked,open_time:closed.checked?null:start.value,close_time:closed.checked?null:end.value}));
  }
  const bs=block(body,'臨時休業'),bf=el('form',bs);const date=field(bf,'date','休業日','',{type:'date',min:d.todayJst(),required:true}),reason=field(bf,'reason','理由','',{maxLength:300});submit(bf,'blackout_add',()=>({date:date.value,reason:reason.value.trim()}));
  for(const v of data.blackouts){const line=el('div',bs);el('span',line,String(v.blackout_date)+' '+String(v.reason||''));if(v.blackout_date>=d.todayJst()){const x=button(line,'休業設定を取り消す');x.dataset.blackoutId=v.id;x.addEventListener('click',()=>{if(root.confirm('この休業設定を取り消しますか？'))save('blackout_remove',{id:v.id});});}}
  const ss=block(body,'スタッフ管理');el('p',ss,'スタッフ情報を保存した後、個別認証キーを発行できます。再発行・権限変更時は旧認証が失効します。キーは本人に安全な方法で渡してください。');const roles=[['manager','管理担当'],['designer','制作担当'],['delivery','配達担当'],['staff','一般スタッフ']];
  function clearIssuedKey(){body.querySelectorAll('[data-issued-key]').forEach(x=>x.remove());}
  async function issueKey(st,f){
    if(busy||locked||!current()||!canEdit(d,c)||!st.is_active)return;
    if(!root.confirm('認証キーを発行します。旧キー・既存セッションは失効します。よろしいですか？'))return;
    clearIssuedKey();busy=true;reload.disabled=true;
    const controls=[...body.querySelectorAll('input,select,button')],old=controls.map(x=>x.disabled);controls.forEach(x=>x.disabled=true);
    try{
      const r=await d.api('/api/owner/staff-key?'+new URLSearchParams({shop_code:c.SHOP_CODE}),{admin:true,method:'POST',body:{staff_id:st.id}});
      if(!current())return;
      if(r.ok!==true||r.staff_code!==st.staff_code||typeof r.access_key!=='string'||!/^[0-9a-f]{32}$/.test(r.access_key))throw Error('invalid response');
      const area=el('div',f,undefined,'alert alert-success');area.dataset.issuedKey='1';
      el('p',area,'新しい認証キー（この画面でのみ表示）');
      const value=el('code',area,r.access_key);value.style.overflowWrap='anywhere';
      button(area,'表示を閉じる').addEventListener('click',()=>area.remove());
      msg('認証キーを発行しました。本人以外には共有しないでください。');
    }catch(e){msg('発行結果を確認できません。必要に応じて再発行してください。',true);}
    finally{busy=false;if(current()){reload.disabled=false;controls.forEach((x,i)=>x.disabled=old[i]);}}
  }
  function staffForm(st){const f=el('form',ss);f.dataset.staffId=st?.id||'new';el('h4',f,st?st.display_name:'新規スタッフ');if(st&&(st.role==='owner'||!roles.some(([v])=>v===st.role))){el('p',f,'この役割はここでは変更できません。');return;}
    const code=field(f,'staff_code','スタッフコード',st?.staff_code||'',{required:true,maxLength:32,pattern:'[A-Za-z0-9_\\-]{1,32}',readOnly:Boolean(st)}),name=field(f,'display_name','氏名',st?.display_name||'',{required:true,maxLength:100}),role=field(f,'role','役割',st?.role||'staff',{choices:roles,required:true});
    const active=field(f,'is_active','利用中',st?.is_active??true,{type:'checkbox'}),produce=field(f,'can_produce','制作担当',st?.can_produce??false,{type:'checkbox'}),deliver=field(f,'can_deliver','配達担当',st?.can_deliver??false,{type:'checkbox'});
    submit(f,'staff_save',()=>({...(st?{id:st.id}:{}),staff_code:code.value.trim(),display_name:name.value.trim(),role:role.value,is_active:active.checked,can_produce:produce.checked,can_deliver:deliver.checked}));
    if(st?.is_active){const keyButton=button(f,'認証キー発行・再発行');keyButton.dataset.staffKey=st.id;keyButton.addEventListener('click',()=>issueKey(st,f));}
  }
  for(const st of data.staff)staffForm(st);staffForm(null);
}
root.FlowerOwnerConfig={canEdit,client,render,clear};
})(window);
