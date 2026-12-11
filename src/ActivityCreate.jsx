import { Fragment, useRef, useState } from 'react';
import { PlusOutlined, UpOutlined, DownOutlined, RightOutlined, ClockCircleOutlined, DeleteOutlined, CheckCircleFilled, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { Dialog } from './pages.jsx';
import { RichText } from './RichText.jsx';
import { DateTimePicker } from './DateTimePicker.jsx';
import { readDemo } from './demo-store.js';
import { initialStaff } from './staff-data.js';

const CURRENT_ACCOUNT='charlie.chen@gmail.com';
const paymentOptions=['信用卡','Apple Pay','Google Pay','LINE Pay','超商代碼','ATM 轉帳'];
const buttonLabels=['活動資訊','籌辦單位','報名查詢','立即報名','回活動頁'];
const mailTypes=['報名成功','付款通知','等待審核','審核不通過','審核報名成功（付費活動）','審核報名成功（免費活動）'];
const variables=[['姓名','user_name'],['聯絡電話','phone'],['序號','signup_serial'],['報名日','signup_date'],['Email','email'],['QR Code','qrcode_url'],['外貿協會 QR Code','taitra_qrcode_url'],['活動名稱','activity_name'],['活動開始日期','activity_start_date'],['活動結束日期','activity_end_date'],['報名開始日期','signup_start_date'],['報名結束日期','signup_end_date'],['活動連結','activitity_url'],['報名查詢','signup_query_url'],['付款連結','paypage_url']].map(([label,code])=>[label,`%＜${code}＞`]);
const signupSuccessContent='<p>您已完成「%＜activity_name＞」活動報名。活動當天請出示以下電子票券，或提供報到序號進行報到。</p><p>報到資訊：</p><ul><li><p>報到序號：%＜signup_serial＞</p></li><li><p>姓名：%＜user_name＞</p></li><li><p>聯絡電話：%＜phone＞</p></li><li><p>電子票券：<br>%＜qrcode_url＞</p></li></ul><p>如有任何活動相關問題，請聯繫主辦單位。<br>感謝您的報名與參與，期待活動當天與您見面！</p><p>前往活動頁：%＜activitity_url＞</p>';
const paymentNoticeContent='<p>感謝您報名「%＜activity_name＞」活動！請於繳費期限內完成付款，付款完成後才算完成活動報名。</p><p>報名資訊：</p><ul><li><p>姓名：%＜user_name＞</p></li><li><p>聯絡電話：%＜phone＞</p></li></ul><p>付款連結：%＜paypage_url＞</p><p>注意事項：</p><ul><li><p>活動錄取以完成付款為準。付款完成後，系統將寄送「電子票券」與「報到序號」，活動當天請出示電子票券或提供報到序號進行報到。</p></li><li><p>超商代碼繳費及 ATM 轉帳的繳費期限為 7 天，請於期限內完成付款。逾期後繳費代碼將失效，如需重新繳費，請聯繫客服人員協助處理。</p></li></ul><p>如有任何活動相關問題，請聯繫主辦單位。感謝您的報名！</p><p>前往活動頁：%＜activitity_url＞</p>';
const mailDefaults={0:{subject:'【報名成功】%＜activity_name＞',content:signupSuccessContent},1:{subject:'【報名完成待付款】%＜activity_name＞',content:paymentNoticeContent},2:{subject:'【等待審核】%＜activity_name＞',content:'<p>感謝您報名「%＜activity_name＞」活動，您的報名資料已送出，目前正在審核中。</p><p>報名資訊：</p><ul><li><p>報名日期：%＜signup_date＞</p></li><li><p>活動日期：%＜activity_start_date＞～%＜activity_end_date＞</p></li></ul><p>審核完成後，系統將透過電子郵件通知您審核結果，請留意您的信箱。</p><p>如有任何活動相關問題，請聯繫主辦單位。感謝您的報名與參與！</p><p>前往活動頁：%＜activitity_url＞</p>'},3:{subject:'【審核結果通知】%＜activity_name＞',content:'<p>感謝您報名「%＜activity_name＞」活動。很遺憾，本次報名經審核後未通過。</p><p>如對審核結果或活動內容有任何疑問，請聯繫主辦單位。感謝您的報名與關注！</p><p>前往活動頁：%＜activitity_url＞</p>'},4:{subject:'【審核通過待付款】%＜activity_name＞',content:'<p>您已通過「%＜activity_name＞」活動資格審核！請於繳費期限內完成付款，付款完成後才算完成活動報名。</p><p>報名資訊：</p><ul><li><p>姓名：%＜user_name＞</p></li><li><p>聯絡電話：%＜phone＞</p></li></ul><p>付款連結：%＜paypage_url＞</p><p>注意事項：</p><ul><li><p>活動錄取以完成付款為準。付款完成後，系統將寄送「電子票券」與「報到序號」，活動當天請出示電子票券或提供報到序號進行報到。</p></li><li><p>超商代碼繳費及 ATM 轉帳的繳費期限為 7 天，請於期限內完成付款。逾期後繳費代碼將失效，如需重新繳費，請聯繫客服人員協助處理。</p></li></ul><p>如有任何活動相關問題，請聯繫主辦單位。感謝您的報名，期待與您相見！</p><p>前往活動頁：%＜activitity_url＞</p>'},5:{subject:'【報名成功】%＜activity_name＞',content:'<p>您已通過「%＜activity_name＞」活動資格審核，並完成活動報名！活動當天請出示以下電子票券，或提供報到序號進行報到。</p><p>報到資訊：</p><ul><li><p>報到序號：%＜signup_serial＞</p></li><li><p>姓名：%＜user_name＞</p></li><li><p>聯絡電話：%＜phone＞</p></li><li><p>電子票券：<br>%＜qrcode_url＞</p></li></ul><p>如有任何活動相關問題，請聯繫主辦單位。感謝您的報名與參與，期待活動當天與您見面！</p><p>前往活動頁：%＜activitity_url＞</p>'}};
const defaultMail=(type,index)=>mailDefaults[index]||{subject:`【${type}】%＜activity_name＞`,content:''};
const taipeiNow=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).format(Date.now());
const statusFor=data=>{const now=taipeiNow();return now>data.eventEnd?'活動已結束':now>=data.signupStart&&now<=data.signupEnd?'報名中':'未開放報名';};
const savedNames=key=>(readDemo(`${key}:records`,null)||readDemo(key,[])).map(record=>(record.values||record)[0]).filter(Boolean);

function NumberField({value,onChange,min=0,label,invalid}) {
  const step=delta=>onChange(String(Math.max(min,(Number(value)||0)+delta)));
  return <span className={`ac-number ${invalid?'invalid':''}`}><input aria-label={label} inputMode="numeric" value={value} onChange={event=>onChange(event.target.value.replace(/\D/g,''))} onBlur={()=>{if(value!==''&&Number(value)<min)onChange(String(min));}}/><span><button type="button" aria-label={`增加${label}`} onClick={()=>step(1)}><UpOutlined/></button><button type="button" aria-label={`減少${label}`} disabled={value===''||Number(value)<=min} onClick={()=>step(-1)}><DownOutlined/></button></span></span>;
}

function RangeField({label,start,end,onStart,onEnd,endPlaceholder,invalid}) {
  return <span className={`ac-range ${invalid?'invalid':''}`}><ClockCircleOutlined/><DateTimePicker bare label={`${label}開始時間`} placeholder="開始時間" value={start} onChange={onStart} defaultTime="00:00:00"/><span className="ac-range-mark">～</span><DateTimePicker bare label={`${label}${endPlaceholder}`} placeholder={endPlaceholder} value={end} onChange={onEnd} defaultTime="23:59:59"/></span>;
}

function ManagerPicker({managers,setManagers}) {
  const staff=readDemo('admin/staff',initialStaff).filter(row=>row[5]!=='停用');
  const [query,setQuery]=useState(''),[open,setOpen]=useState(false),[picked,setPicked]=useState(null);
  const options=staff.filter(row=>!managers.some(manager=>manager.account===row[1])&&`${row[0]} ${row[1]} ${row[2]}`.toLowerCase().includes(query.trim().toLowerCase())).slice(0,8);
  const add=()=>{if(!picked)return;setManagers([...managers,{account:picked[1],name:picked[0],canExport:true}]);setPicked(null);setQuery('');};
  return <div className="ac-managers">
    <div className="ac-manager-search"><span className={`ac-combobox ${open?'open':''}`}><input role="combobox" aria-expanded={open} aria-label="搜尋並選擇人員" placeholder="搜尋並選擇人員" value={query} onFocus={()=>setOpen(true)} onBlur={()=>window.setTimeout(()=>setOpen(false),120)} onChange={event=>{setQuery(event.target.value);setPicked(null);setOpen(true);}}/><DownOutlined/>{open&&<ul role="listbox">{options.length?options.map(row=><li key={row[1]} role="option" aria-selected={picked?.[1]===row[1]} onMouseDown={event=>{event.preventDefault();setPicked(row);setQuery(row[0]===row[1]?row[0]:`${row[0]}（${row[1]}）`);setOpen(false);}}>{row[0]}{row[0]!==row[1]&&<small>{row[1]}</small>}</li>):<li className="empty">無符合人員</li>}</ul>}</span><button type="button" className="ac-light-button" disabled={!picked} onClick={add}>加入</button></div>
    {managers.length>0&&<table className="ac-manager-table"><colgroup><col/><col style={{width:80}}/><col style={{width:80}}/></colgroup><thead><tr><th>姓名</th><th>可匯出</th><th>操作</th></tr></thead><tbody>{managers.map(manager=><tr key={manager.account}><td>{manager.name}</td><td><input type="checkbox" aria-label={`${manager.name}可匯出`} checked={manager.canExport} onChange={event=>setManagers(managers.map(item=>item.account===manager.account?{...item,canExport:event.target.checked}:item))}/></td><td><button type="button" className="ac-text-danger" onClick={()=>setManagers(managers.filter(item=>item.account!==manager.account))}>刪除</button></td></tr>)}</tbody></table>}
  </div>;
}

const decodeCsv=buffer=>{try{return new TextDecoder('utf-8',{fatal:true}).decode(buffer);}catch{return new TextDecoder('big5').decode(buffer);}};
const csvCell=line=>{const cell=line.split(',')[0].trim();return cell.startsWith('"')&&cell.endsWith('"')?cell.slice(1,-1).replace(/""/g,'"').trim():cell;};
function EntranceCodes({events,value,onChange,notify}) {
  const input=useRef(null);
  const sample=()=>{const url=URL.createObjectURL(new Blob([String.fromCharCode(0xfeff)+['序號','A0001','A0002','A0003'].join(String.fromCharCode(13,10))],{type:'text/csv;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download='展場入場序號範例.csv';link.click();window.setTimeout(()=>URL.revokeObjectURL(url),1000);};
  const pick=async event=>{
    const file=event.target.files[0];event.target.value='';if(!file)return;
    if(!/\.csv$/i.test(file.name)){notify('請選擇 CSV 檔案');return;}
    const lines=decodeCsv(await file.arrayBuffer()).replace(/^\uFEFF/,'').split(/\r?\n/).map(csvCell);
    if(lines[0]!=='序號'){notify('CSV 第一列標題須為「序號」');return;}
    const existing=new Set(events.flatMap(item=>item.entranceCodes||[])),codes=[],seen=new Set();let skipped=0,invalid=0;
    lines.slice(1).filter(Boolean).forEach(code=>{if(code.length>50){invalid+=1;return;}if(existing.has(code)||seen.has(code)){skipped+=1;return;}seen.add(code);codes.push(code);});
    onChange({file:file.name,codes,skipped,invalid});notify(`已讀取 ${codes.length} 筆序號，儲存活動後開始匯入`);
  };
  return <div className="ac-row ac-entrance"><span className="ac-label"/><div className="ac-control">
    <p>啟用並上傳序號後，報名完成頁將僅顯示您上傳的 QR code。</p>
    <p>CSV 檔案上傳說明：</p>
    <ol><li>第一列為標題，標題須為「序號」；第二列起每列填入一個序號（每個最多 50 字元）。</li><li>檔案請存成 UTF-8 或 Big5 編碼的 CSV。</li><li>每次上傳的序號都會加入既有序號中，不會覆蓋原資料；已存在的序號（含其他活動）會被略過。</li><li>上傳後須<strong>儲存活動</strong>才會開始匯入，匯入結果請以下方票券狀態為準。</li><li><button type="button" className="ac-link" onClick={sample}>下載範例檔案</button></li></ol>
    <div className="ac-inline"><button type="button" className="ac-light-button" onClick={()=>input.current.click()}>選擇 CSV 檔案</button>{value&&<span className="ac-note">{value.file}：待匯入 {value.codes.length} 筆{value.skipped>0&&`，重複略過 ${value.skipped} 筆`}{value.invalid>0&&`，超過 50 字元 ${value.invalid} 筆`}<button type="button" className="ac-text-danger" onClick={()=>onChange(null)}>移除</button></span>}</div>
    <input ref={input} hidden type="file" accept=".csv,text/csv" onChange={pick}/>
  </div></div>;
}

const unitOptions=events=>[...new Set([...savedNames('admin/units'),...events.map(event=>event.unit),'行動發展部','經濟日報新聞部'].filter(Boolean))];
const withTime=(value,end)=>!value?'':String(value).length===10?`${value} ${end?'23:59:59':'00:00:00'}`:String(value).replace('T',' ').slice(0,19);
export function initialActivityData(events,event) {
  const staff=readDemo('admin/staff',initialStaff),me=staff.find(row=>row[1]===CURRENT_ACCOUNT),units=unitOptions(events);
  const base={name:'',bilingual:false,nameEn:'',unit:units[0]||'',managers:[{account:CURRENT_ACCOUNT,name:me?.[0]||CURRENT_ACCOUNT,canExport:true}],type:'免費',review:false,paymentMethods:[],acceptUdn:false,acceptDirect:true,udnLogin:'UDN 會員登入',o2oUrl:'',eventStart:'',eventEnd:'',signupStart:'',signupEnd:'',capacity:'',hideCapacity:false,retention:'3',url:'',sms:false,head:'',body:'',entrance:'停用',entranceImport:null,notes:'',image:'',showDate:'顯示',showSignup:'顯示',introTitleMode:'預設',introTitle:'',introTitleEn:'',intro:'',introEn:'',venue:'',venueEn:'',address:'',addressEn:'',gps:'',buttons:Object.fromEntries(buttonLabels.map(label=>[label,{mode:'預設',text:'',textEn:''}])),hostTitleMode:'預設',hostTitle:'',hostTitleEn:'',hosts:[],partnerTitleMode:'預設',partnerTitle:'',partnerTitleEn:'',partners:[],contactVisible:'隱藏',contact:'',contactEn:'',mails:mailTypes.map((type,index)=>defaultMail(type,index))};
  if(!event)return base;
  const merged={...base,...event,buttons:{...base.buttons,...(event.buttons||{})},mails:base.mails.map((mail,index)=>event.mails?.[index]||mail)};
  return {...merged,unit:event.unit||base.unit,managers:Array.isArray(event.managers)?event.managers:base.managers,eventStart:withTime(event.eventStart,false),eventEnd:withTime(event.eventEnd,true),signupStart:withTime(event.signupStart,false),signupEnd:withTime(event.signupEnd,true),capacity:event.capacity==null?'':String(event.capacity),retention:event.retention==null?'3':String(event.retention),hosts:(event.hosts||[]).map((org,index)=>({uid:org.uid||`h${index}`,nameEn:'',logo:'',url:'',...org})),partners:(event.partners||[]).map((org,index)=>({uid:org.uid||`p${index}`,nameEn:'',logo:'',url:'',...org})),entranceImport:null};
}
export function validateActivity(data) {
  const next={},web=/^https?:\/\/\S+$/i;
  if(!data.name.trim())next.name='請輸入活動名稱';
  if(!data.acceptUdn&&!data.acceptDirect)next.accept='請至少選擇一種報名身分';
  if(data.acceptUdn&&data.udnLogin==='O2O Token 登入'&&data.o2oUrl&&!web.test(data.o2oUrl))next.o2oUrl='請輸入 http:// 或 https:// 開頭的完整網址';
  if(!data.eventStart||!data.eventEnd)next.eventTime='請選擇活動開始與結束時間';else if(data.eventEnd<data.eventStart)next.eventTime='結束時間不得早於開始時間';
  if(!data.signupStart||!data.signupEnd)next.signupTime='請選擇報名開始與截止時間';else if(data.signupEnd<data.signupStart)next.signupTime='截止時間不得早於開始時間';else if(data.eventEnd&&data.signupEnd>data.eventEnd)next.signupTime='報名截止時間不得晚於活動結束時間';
  if(!/^\d+$/.test(String(data.capacity))||Number(data.capacity)<1)next.capacity='請輸入大於 0 的活動名額';
  if(!/^\d+$/.test(String(data.retention))||Number(data.retention)<1)next.retention='資料保存時間最少 1 年';
  if(data.url&&!web.test(data.url))next.url='請輸入 http:// 或 https:// 開頭的完整網址';
  if(data.gps&&!/^\s*-?\d{1,2}(\.\d+)?\s*,\s*-?\d{1,3}(\.\d+)?\s*$/.test(data.gps))next.gps='格式為「緯度,經度」，如 25.0330,121.5654';
  ['hosts','partners'].forEach(key=>data[key].forEach((org,index)=>{if(key==='hosts'&&!org.name.trim())next[`${key}${index}`]='請輸入名稱';if(org.url&&!web.test(org.url))next[`${key}${index}url`]='請輸入 http:// 或 https:// 開頭的完整網址';}));
  return next;
}
export function cleanActivity(data) {
  const imported=data.entrance==='啟用'?data.entranceImport?.codes||[]:[];
  const clean={...data,entranceCodes:[...new Set([...(data.entranceCodes||[]),...imported])],name:data.name.trim(),capacity:Number(data.capacity),retention:Number(data.retention),hosts:data.hosts.map(org=>({...org,name:org.name.trim()})),partners:data.partners.map(org=>({...org,name:org.name.trim()})),manager:data.managers.map(manager=>manager.name).join('、'),updatedAt:taipeiNow(),updatedBy:CURRENT_ACCOUNT};
  delete clean.entranceImport;
  return {...clean,status:statusFor(clean)};
}

export function Steps({current}) {
  return <ol className="ac-steps" aria-label="建立活動步驟">{[['Step 1','建立活動'],['Step 2','設定報名表'],['Step 3','發布']].map(([step,caption],index)=><li key={step} className={index<current?'done':index===current?'current':''} aria-current={index===current?'step':undefined}><span className="ac-step-dot">{index<current?<CheckOutlined aria-label="已完成"/>:index+1}</span><strong>{step}</strong><small>{caption}</small></li>)}</ol>;
}
export function SaveDoneDialog({stay,list,next,nextLabel}) {
  return <div className="modal-backdrop ac-done-backdrop" onKeyDown={event=>{if(event.key==='Escape')stay();}}><div className="modal ac-done-dialog" role="alertdialog" aria-modal="true" aria-labelledby="ac-done-title" aria-describedby="ac-done-text">
    {!next&&<button type="button" className="icon-button ac-done-close" aria-label="關閉" onClick={stay}><CloseOutlined/></button>}
    <h2 id="ac-done-title">儲存完成</h2>
    <p id="ac-done-text"><CheckCircleFilled/>資料已儲存成功</p>
    <div className="ac-done-actions"><button type="button" className="secondary-button" onClick={stay}>留在此頁</button><button type="button" className={next?'secondary-button':'primary-button'} autoFocus={!next} onClick={list}>回到列表</button>{next&&<button type="button" className="primary-button" autoFocus onClick={next}>{nextLabel}</button>}</div>
  </div></div>;
}
export function SuccessToast({text}) {
  return <div className="sales-export-success" role="status"><CheckCircleFilled/><span>{text}</span></div>;
}

export function ActivityCreate({events,save,navigate,notify,mode='create',draft,setDraft,onSave,onPublish,wizard=false}) {
  const [created,setCreated]=useState(null);
  const editing=mode==='edit';
  const units=unitOptions(events);
  const [own,setOwn]=useState(()=>initialActivityData(events));
  const data=draft||own,setData=setDraft||setOwn;
  const [errors,setErrors]=useState({}),[preview,setPreview]=useState(false),[openMail,setOpenMail]=useState(null);
  const imageInput=useRef(null),mailTargets=useRef({});
  const update=(key,value)=>{setData(previous=>({...previous,[key]:value}));setErrors(previous=>previous[key]?{...previous,[key]:''}:previous);};
  const clearError=key=>setErrors(previous=>previous[key]?{...previous,[key]:''}:previous);
  const en=data.bilingual;
  const row=(label,control,{required,error,top,hint,className=''}={})=><div className={`ac-row ${top?'top':''} ${className}`}><span className="ac-label">{required&&<em>* </em>}{label}</span><div className="ac-control">{control}{hint&&<p className="ac-hint">{hint}</p>}{error&&<p className="ac-error" role="alert">{error}</p>}</div></div>;
  const text=(key,placeholder,{max,label}={})=><span className={`ac-input ${max?'counted':''} ${errors[key]?'invalid':''}`}><input aria-label={label} aria-invalid={!!errors[key]} maxLength={max} placeholder={placeholder} value={data[key]} onChange={event=>update(key,event.target.value)}/>{max&&<small>{data[key].length} / {max}</small>}</span>;
  const radios=(name,options,value,onChange,disabled=false)=><div className={`ac-radios ${disabled?'disabled':''}`} role="radiogroup">{options.map(([option,caption])=><label key={option} className={value===option?'checked':''}><input type="radio" name={name} disabled={disabled} checked={value===option} onChange={()=>onChange(option)}/>{caption||option}</label>)}</div>;
  const toggle=(key,label)=><button type="button" role="switch" aria-checked={data[key]} aria-label={label} className={`ac-switch ${data[key]?'on':''}`} onClick={()=>update(key,!data[key])}><span/></button>;
  const customTitle=(prefix,label,defaultName)=>row(label,<div className="ac-inline">{radios(`${prefix}Mode`,[['預設',defaultName?`預設（${defaultName}）`:'預設'],['自訂']],data[`${prefix}Mode`],value=>update(`${prefix}Mode`,value))}{data[`${prefix}Mode`]==='自訂'&&<span className="ac-input ac-inline-input"><input aria-label={`自訂${label}`} placeholder={`請輸入自訂${label}`} value={data[prefix]} onChange={event=>update(prefix,event.target.value)}/></span>}</div>);
  const setOrg=(key,index,field,value)=>{update(key,data[key].map((item,i)=>i===index?{...item,[field]:value}:item));if(field==='name')clearError(`${key}${index}`);};
  const pickLogo=(key,index,file)=>{if(!file)return;if(!/^image\/(jpeg|png|webp)$/.test(file.type)){notify('Logo 僅支援 JPEG / PNG / Webp');return;}if(file.size>=500*1024){notify('Logo 圖檔須小於 500 KB');return;}const reader=new FileReader();reader.onload=()=>setOrg(key,index,'logo',reader.result);reader.readAsDataURL(file);};
  const orgList=(key,label)=><>{data[key].map((org,index)=><div className="ac-org-card" key={org.uid}>
    <div className="ac-org-head"><strong>{label} {index+1}</strong><button type="button" className="ac-danger-button" onClick={()=>{update(key,data[key].filter((_,i)=>i!==index));setErrors(previous=>Object.fromEntries(Object.entries(previous).filter(([name])=>!name.startsWith(key))));}}><DeleteOutlined/>刪除</button></div>
    <div className="ac-org-fields">
      {row('名稱',<span className={`ac-input ${errors[`${key}${index}`]?'invalid':''}`}><input aria-label={`${label}${index+1}名稱`} aria-invalid={!!errors[`${key}${index}`]} placeholder={key==='hosts'?`${label}名稱（必填）`:`${label}名稱`} value={org.name} onChange={event=>setOrg(key,index,'name',event.target.value)}/></span>,{required:key==='hosts',error:errors[`${key}${index}`]})}
      {en&&row('名稱（英文）',<span className="ac-input"><input aria-label={`${label}${index+1}名稱（英文）`} placeholder="Name in English（選填）" value={org.nameEn} onChange={event=>setOrg(key,index,'nameEn',event.target.value)}/></span>)}
      {row('Logo 上傳',<><div className="ac-inline"><label className="ac-plain-button">{org.logo?'更換 Logo':'選擇 Logo'}<input hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={event=>{pickLogo(key,index,event.target.files[0]);event.target.value='';}}/></label>{org.logo&&<button type="button" className="ac-text-danger" onClick={()=>setOrg(key,index,'logo','')}>移除</button>}</div>{org.logo&&<img className="ac-org-logo" src={org.logo} alt={`${org.name||label}Logo`}/>}</>,{hint:'圖片尺寸 w360 x h120，支援 JPEG / PNG / Webp，圖檔須小於 500 KB'})}
      {row('Logo 連結',<span className={`ac-input ${errors[`${key}${index}url`]?'invalid':''}`}><input aria-label={`${label}${index+1}Logo 連結`} placeholder="Logo 點擊連結網址" value={org.url} onChange={event=>{setOrg(key,index,'url',event.target.value);clearError(`${key}${index}url`);}}/></span>,{error:errors[`${key}${index}url`]})}
    </div>
  </div>)}<button type="button" className="ac-add-org" onClick={()=>update(key,[...data[key],{uid:`${Date.now()}-${Math.random().toString(36).slice(2)}`,name:'',nameEn:'',logo:'',url:''}])}><PlusOutlined/>新增{label}</button></>;
  const pickImage=event=>{const file=event.target.files[0];event.target.value='';if(!file)return;if(!/^image\/(jpeg|png|webp)$/.test(file.type)){notify('僅支援 JPEG / PNG / Webp 圖檔');return;}if(file.size>=500*1024){notify('圖檔須小於 500 KB');return;}const reader=new FileReader();reader.onload=()=>update('image',reader.result);reader.readAsDataURL(file);};
  const insertVariable=(index,variable)=>{const target=mailTargets.current[index];if(target?.type==='subject'&&target.input){const input=target.input,start=input.selectionStart??input.value.length,end=input.selectionEnd??start;const subject=input.value.slice(0,start)+variable+input.value.slice(end);setData(previous=>({...previous,mails:previous.mails.map((mail,i)=>i===index?{...mail,subject}:mail)}));window.requestAnimationFrame(()=>{input.focus();input.setSelectionRange(start+variable.length,start+variable.length);});}else target?.insert?.(variable);};
  const submit=(event,kind=editing?'save':'create')=>{
    event?.preventDefault();
    const next=validateActivity(data);setErrors(next);
    const first=Object.keys(next)[0];
    if(first){notify(next[first]);window.requestAnimationFrame(()=>document.querySelector('.ac-row .invalid input, .ac-row .invalid, .ac-error')?.closest('.ac-row')?.scrollIntoView({behavior:'smooth',block:'center'}));return;}
    const clean=cleanActivity(data);
    if(kind==='create'){if(created)return;setCreated(save({...clean,createdBy:CURRENT_ACCOUNT,createdAt:clean.updatedAt}));}
    else (kind==='publish'?onPublish:onSave)?.(clean);
  };
  const sections=['基本設定','活動頁顯示','主辦 / 協辦單位','Email 通知信'];
  const nav=['基本設定','活動頁顯示','主辦 / 協辦單位','聯絡資訊','Email 通知信'];
  const scrollTo=label=>document.getElementById(`ac-${nav.indexOf(label)}`)?.scrollIntoView({behavior:'smooth',block:'start'});
  return <div className="ac-page">
    {!editing&&<><div className="page-heading"><h1>新增活動</h1></div><Steps current={0}/></>}
    <form className="ac-layout" noValidate onSubmit={event=>submit(event)}>
      <aside className="ac-nav"><h2>快速導覽</h2>{nav.map(label=><button type="button" key={label} onClick={()=>scrollTo(label)}>{label}</button>)}</aside>
      <div className="ac-main">
        <section className="ac-card" id="ac-0" aria-labelledby="ac-title-0"><h2 id="ac-title-0">{sections[0]}</h2><div className="ac-card-body">
          {editing&&row('活動 ID',<div className="ac-readonly" aria-label="活動 ID">{data.id}</div>)}
          {row('活動名稱',text('name','請輸入活動名稱',{label:'活動名稱'}),{required:true,error:errors.name})}
          {row('啟用雙語版本',<div className="ac-inline">{toggle('bilingual','啟用雙語版本')}<span className="ac-note">啟用後，活動介紹頁與報名表單會出現中/英切換按鈕；以下英文欄位皆為選填，未填時前台自動顯示中文</span></div>)}
          {en&&row('活動名稱（英文）',text('nameEn','Activity name in English（選填）',{label:'活動名稱（英文）'}))}
          {row('活動所屬單位',<span className="ac-select"><select aria-label="活動所屬單位" value={data.unit} onChange={event=>update('unit',event.target.value)}>{units.map(unit=><option key={unit}>{unit}</option>)}</select><DownOutlined/></span>)}
          {row('活動管理人員',<ManagerPicker managers={data.managers} setManagers={value=>update('managers',value)}/>,{top:true})}
          {row('活動類型',radios('type',[['免費'],['付費']],data.type,value=>update('type',value),editing))}
          {data.type==='付費'&&row('付費方式',<div className="ac-checks">{paymentOptions.map(method=><label key={method} className={(data.paymentMethods||[]).includes(method)?'checked':''}><input type="checkbox" checked={(data.paymentMethods||[]).includes(method)} onChange={event=>update('paymentMethods',event.target.checked?paymentOptions.filter(item=>item===method||(data.paymentMethods||[]).includes(item)):(data.paymentMethods||[]).filter(item=>item!==method))}/>{method}</label>)}</div>)}
          {row('報名審核',<div className="ac-inline">{toggle('review','報名審核')}<span className="ac-note">啟用後經管理員審核通過才算報名成功</span></div>)}
          {row('接受報名身分',<div className={`ac-checks ${errors.accept?'invalid':''}`}>{[['acceptUdn','UDN 會員'],['acceptDirect','直接報名']].map(([key,label])=><label key={key} className={data[key]?'checked':''}><input type="checkbox" checked={data[key]} onChange={event=>{update(key,event.target.checked);clearError('accept');}}/>{label}</label>)}</div>,{required:true,error:errors.accept})}
          {data.acceptUdn&&<div className="ac-subrows">{row('UDN 登入服務',<span className="ac-select"><select aria-label="UDN 登入服務" value={data.udnLogin} onChange={event=>update('udnLogin',event.target.value)}>{['UDN 會員登入','O2O Token 登入'].map(option=><option key={option}>{option}</option>)}</select><DownOutlined/></span>)}{data.udnLogin==='O2O Token 登入'&&row('O2O 登入頁網址',text('o2oUrl','https://...',{label:'O2O 登入頁網址'}),{error:errors.o2oUrl})}</div>}
          {row('活動時間',<RangeField label="活動" start={data.eventStart} end={data.eventEnd} onStart={value=>{update('eventStart',value);clearError('eventTime');}} onEnd={value=>{update('eventEnd',value);clearError('eventTime');}} endPlaceholder="結束時間" invalid={errors.eventTime}/>,{required:true,error:errors.eventTime})}
          {row('報名時間',<RangeField label="報名" start={data.signupStart} end={data.signupEnd} onStart={value=>{update('signupStart',value);clearError('signupTime');}} onEnd={value=>{update('signupEnd',value);clearError('signupTime');}} endPlaceholder="截止時間" invalid={errors.signupTime}/>,{required:true,error:errors.signupTime})}
          {row('活動名額',<div className="ac-inline"><NumberField label="活動名額" min={1} value={data.capacity} onChange={value=>update('capacity',value)} invalid={errors.capacity}/><label className={`ac-check ${data.hideCapacity?'checked':''}`}><input type="checkbox" checked={data.hideCapacity} onChange={event=>update('hideCapacity',event.target.checked)}/>隱藏（活動頁不顯示活動名額）</label></div>,{required:true,error:errors.capacity})}
          {row('資料保存時間',<div className="ac-inline"><NumberField label="資料保存時間" min={1} value={data.retention} onChange={value=>update('retention',value)} invalid={errors.retention}/><span className="ac-note">年（最少 1 年，預設 3 年）</span></div>,{error:errors.retention})}
          {row('自訂活動頁網址',text('url','請輸入欲導向的完整網址',{label:'自訂活動頁網址'}),{error:errors.url})}
          {row('簡訊通知',<label className={`ac-check ${data.sms?'checked':''}`}><input type="checkbox" checked={data.sms} onChange={event=>update('sms',event.target.checked)}/>報名成功時發送簡訊</label>)}
          {row('追蹤碼（head）',<textarea className="ac-textarea" aria-label="追蹤碼（head）" placeholder="插入至 <head> 的追蹤碼" value={data.head} onChange={event=>update('head',event.target.value)}/>,{top:true})}
          {row('追蹤碼（body）',<textarea className="ac-textarea" aria-label="追蹤碼（body）" placeholder="插入至 <body> 的追蹤碼" value={data.body} onChange={event=>update('body',event.target.value)}/>,{top:true})}
          {row('展場入場登錄',radios('entrance',[['停用'],['啟用']],data.entrance,value=>update('entrance',value)))}
          {data.entrance==='啟用'&&<EntranceCodes events={events} value={data.entranceImport} onChange={value=>update('entranceImport',value)} notify={notify}/>}
          {row('備註（內部）',<span className="ac-textarea-count"><textarea className="ac-textarea" aria-label="備註（內部）" maxLength={100} placeholder="內部備註，不對外顯示" value={data.notes} onChange={event=>update('notes',event.target.value)}/><small>{data.notes.length} / 100</small></span>,{top:true})}
          {editing&&row('最近編輯時間',<div className="ac-readonly" aria-label="最近編輯時間">{data.updatedAt||''}</div>)}
          {editing&&row('編輯人',<div className="ac-readonly" aria-label="編輯人">{data.updatedBy||''}</div>)}
        </div></section>

        <section className="ac-card" id="ac-1" aria-labelledby="ac-title-1"><h2 id="ac-title-1">{sections[1]}</h2><div className="ac-card-body">
          {row('活動名稱（預覽）',<div className="ac-readonly" aria-label="活動名稱預覽">{data.name}</div>)}
          {row('活動圖檔',<>{data.image&&<img className="ac-image above" src={data.image} alt="活動圖檔預覽"/>}<div className="ac-inline"><button type="button" className="ac-light-button" onClick={()=>imageInput.current.click()}>{data.image?'重新上傳':'選擇圖片'}</button>{data.image&&<button type="button" className="ac-text-danger" onClick={()=>update('image','')}>移除</button>}<input ref={imageInput} hidden type="file" accept="image/jpeg,image/png,image/webp" onChange={pickImage}/></div></>,{top:true,hint:'w1280 x h448 或等比例，支援 JPEG / PNG / Webp，圖檔須小於 500 KB。比例不符時會自動裁切，上方預覽即為活動頁實際顯示的範圍'})}
          {row('活動時間顯示',radios('showDate',[['顯示'],['隱藏']],data.showDate,value=>update('showDate',value)))}
          {row('報名時間顯示',radios('showSignup',[['顯示'],['隱藏']],data.showSignup,value=>update('showSignup',value)))}
          {customTitle('introTitle','簡介標題','活動簡介')}
          {row('活動簡介',<RichText label="活動簡介" value={data.intro} onChange={value=>update('intro',value)}/>,{top:true})}
          {en&&row('活動簡介（英文）',<RichText label="活動簡介（英文）" placeholder="Activity introduction in English（選填）" value={data.introEn} onChange={value=>update('introEn',value)}/>,{top:true,hint:'未填寫時，英文版活動頁會 fallback 顯示中文活動簡介'})}
          {row('活動地點名稱',text('venue','例：台北國際會議中心',{max:50,label:'活動地點名稱'}))}
          {en&&row('活動地點名稱（英文）',text('venueEn','Venue name in English（選填）',{max:255,label:'活動地點名稱（英文）'}))}
          {row('活動地址',text('address','請輸入完整地址',{label:'活動地址'}))}
          {en&&row('活動地址（英文）',text('addressEn','Address in English（選填）',{label:'活動地址（英文）'}))}
          {row('GPS 座標',text('gps','緯度,經度（如 25.0330,121.5654）',{label:'GPS 座標'}),{error:errors.gps})}
          <div className="ac-divider"><span>按鈕顯示文字</span></div>
          {buttonLabels.map(label=><Fragment key={label}>{row(label,<div className="ac-inline">{radios(`button-${label}`,[['預設'],['自訂']],data.buttons[label].mode,value=>update('buttons',{...data.buttons,[label]:{...data.buttons[label],mode:value}}))}{data.buttons[label].mode==='自訂'&&<span className="ac-input ac-inline-input"><input aria-label={`${label}自訂文字`} placeholder={`請輸入「${label}」按鈕文字`} value={data.buttons[label].text} onChange={event=>update('buttons',{...data.buttons,[label]:{...data.buttons[label],text:event.target.value}})}/></span>}</div>)}</Fragment>)}
        </div></section>

        <section className="ac-card" id="ac-2" aria-labelledby="ac-title-2"><h2 id="ac-title-2">{sections[2]}</h2><div className="ac-card-body ac-org-body">
          <h3>主辦單位</h3>{customTitle('hostTitle','名稱標題')}{orgList('hosts','主辦單位')}
          <h3>協辦單位</h3>{customTitle('partnerTitle','名稱標題')}{orgList('partners','協辦單位')}
          <h3 id="ac-3">聯絡資訊</h3>
          {row('顯示設定',<div className="ac-inline">{radios('contactVisible',[['顯示'],['隱藏']],data.contactVisible,value=>update('contactVisible',value))}<span className="ac-note">設為「顯示」且內容非空時，才會呈現於活動頁</span></div>)}
          {row('聯絡資訊',<RichText label="聯絡資訊" link={false} value={data.contact} onChange={value=>update('contact',value)}/>,{top:true,hint:'活動頁的 Email 與電話只會顯示純文字，不會建立可點擊的連結'})}
          {en&&row('聯絡資訊（英文）',<RichText label="聯絡資訊（英文）" link={false} value={data.contactEn} onChange={value=>update('contactEn',value)}/>,{top:true,hint:'未填寫時，英文版活動頁會 fallback 顯示中文聯絡資訊'})}
        </div></section>

        <section className="ac-card" id="ac-4" aria-labelledby="ac-title-4"><h2 id="ac-title-4">{sections[3]}</h2><div className="ac-card-body ac-mail-body">
          <div className="ac-mail-info"><strong>動態變數說明</strong><p>點擊動態變數按鈕，系統將於編輯位置自動插入對應的變數代碼；信件發送時，系統會將代碼替換為實際內容。</p></div>
          <div className="ac-mails">{mailTypes.map((type,index)=><div key={type} className={`ac-mail ${openMail===index?'open':''}`}>
            <button type="button" className="ac-mail-head" aria-expanded={openMail===index} aria-controls={`ac-mail-${index}`} onClick={()=>setOpenMail(openMail===index?null:index)}><span>[{index}] {type}</span><RightOutlined/></button>
            {openMail===index&&<div className="ac-mail-panel" id={`ac-mail-${index}`}>
              {row('插入變數',<div className="ac-variables">{variables.map(([label,code])=><button type="button" key={code} title={code} onMouseDown={event=>event.preventDefault()} onClick={()=>insertVariable(index,code)}>{label}</button>)}</div>,{className:'top'})}
              {row('信件主旨',<span className="ac-input"><input aria-label={`${type}信件主旨`} value={data.mails[index].subject} onFocus={event=>{mailTargets.current[index]={...mailTargets.current[index],type:'subject',input:event.target};}} onChange={event=>update('mails',data.mails.map((mail,i)=>i===index?{...mail,subject:event.target.value}:mail))}/></span>)}
              {row('信件內容',<div onFocusCapture={event=>{if(event.target.closest('.rich-body'))mailTargets.current[index]={...mailTargets.current[index],type:'content'};}}><RichText label={`${type}信件內容`} minHeight={200} value={data.mails[index].content} onChange={value=>update('mails',data.mails.map((mail,i)=>i===index?{...mail,content:value}:mail))} insertRef={insert=>{mailTargets.current[index]={...mailTargets.current[index],insert};}}/></div>,{top:true})}
            </div>}
          </div>)}</div>
        </div></section>
      </div>
      <div className="ac-footer"><button type="button" className="secondary-button" onClick={()=>navigate('activities')}>取消</button><button type="button" className="secondary-button" disabled={!data.name.trim()} onClick={()=>setPreview(true)}>預覽活動頁</button>{editing?<><button type="submit" className="primary-button">儲存</button>{!wizard&&<button type="button" className="ac-publish-button" onClick={()=>submit(null,'publish')}>發佈</button>}</>:<button type="submit" className="primary-button" disabled={!!created}>建立活動</button>}</div>
    </form>
    {created&&<><SuccessToast text="活動建立成功"/><SaveDoneDialog stay={()=>navigate(`activities/${created}/setup`)} list={()=>navigate('activities')} next={()=>navigate(`activities/${created}/setup/form`)} nextLabel="前往下一步驟（設定報名表）"/></>}
    {preview&&<Dialog className="program-dialog ac-preview-dialog" title="預覽活動頁" close={()=>setPreview(false)}>
      {data.image&&<img className="ac-image" src={data.image} alt="活動圖檔"/>}
      <h2>{data.name}</h2>
      {data.showDate==='顯示'&&data.eventStart&&<p>活動時間：{data.eventStart} ～ {data.eventEnd}</p>}
      {data.showSignup==='顯示'&&data.signupStart&&<p>報名時間：{data.signupStart} ～ {data.signupEnd}</p>}
      {(data.venue||data.address)&&<p>活動地點：{data.venue} {data.address}</p>}
      <h3>{data.introTitleMode==='自訂'&&data.introTitle.trim()?data.introTitle:'活動簡介'}</h3>
      <iframe className="ac-preview-frame" title="活動簡介預覽" sandbox="" srcDoc={`<!doctype html><meta charset="utf-8"><style>body{margin:0;font:14px/1.7 'Noto Sans TC',sans-serif;color:#303133}img{max-width:100%}</style>${data.intro||'<p style="color:#909399">尚未填寫活動簡介</p>'}`}/>
      <button type="button" className="primary-button" onClick={()=>notify('預覽模式無法報名')}>{data.buttons['立即報名'].mode==='自訂'&&data.buttons['立即報名'].text.trim()?data.buttons['立即報名'].text:'立即報名'}</button>
    </Dialog>}
  </div>;
}
