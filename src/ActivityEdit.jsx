import { useEffect, useRef, useState } from 'react';
import { UnorderedListOutlined, CalendarOutlined, NumberOutlined, OrderedListOutlined, SelectOutlined, FontSizeOutlined, FileTextOutlined, EditOutlined, DeleteOutlined, ArrowUpOutlined, ArrowDownOutlined, PlusOutlined, CloseOutlined, HolderOutlined, InboxOutlined, ExclamationCircleFilled } from '@ant-design/icons';
import { Dialog } from './pages.jsx';
import { RichText } from './RichText.jsx';
import { DateTimePicker } from './DateTimePicker.jsx';
import { ActivityCreate, initialActivityData, validateActivity, cleanActivity, Steps, SaveDoneDialog, SuccessToast } from './ActivityCreate.jsx';

const PRIVACY_LINK='<a href="https://member.udn.com/member/privacy.htm" target="_blank" rel="noopener noreferrer">「聯合報系網站隱私權聲明」</a>';
const privacyIntro=`<p>感謝您參加本活動，以下將依據《個人資料保護法》（與施行細則）與${PRIVACY_LINK}，向您告知本活動蒐集、處理及利用個人資料事項：</p><p></p>`;
// 公版 1 / 2 / 3 wording supplied by the user.
export const privacyTemplates={
  '公版 1':`${privacyIntro}<p>使用 udn 會員身份報名：<br>請參照<a href="https://member.udn.com/member/rule.htm" target="_blank" rel="noopener noreferrer">「 udn.com會員服務條款」</a>以及${PRIVACY_LINK}。</p><p>使用非udn 會員身份報名：<br>「聯合報股份有限公司(蒐集主體)」為提供「活動訊息相關服務及行銷宣傳目的(蒐集目的)」，得於「本活動期間與結束後三年內(使用個資期間)」蒐集、處理及利用您在報名表內所填寫的的姓名、電話、地址、email...等（個資種類），利用方式包含「電話行銷、EMAIL訊息，簡訊、傳單等(個資使用範圍)」，並遵守《個人資料保護法》之規定妥善保護您的個人資訊：依據《個人資料保護法》第3條，您可向聯合報系行使的個資權利包括：查詢、閱覽、複製、補充、更正、處理、利用及刪除，主辦單位將於收悉您的請求後，儘速處理。</p>`,
  '公版 2':`${privacyIntro}<p>您知悉並同意「聯合報股份有限公司(蒐集主體)」為提供「活動訊息相關服務及行銷宣傳目的(蒐集目的)」，得於「本活動期間與結束後三年內(使用個資期間)」蒐集、處理及利用您的姓名、電話、EMAIL (個資種類)，利用方式包含「電話行銷、EMAIL訊息，簡訊、傳單等(個資使用範圍)」，及將您的個人資料提供予本公司合作之「其他機構(請具體特定)」以通知您相關活動訊息、電話行銷、EMAIL訊息，簡訊、傳單等。您依照個人資料保護法所享有的權利及權利行使的方式，請參考${PRIVACY_LINK}。</p>`,
  '公版 3':`${privacyIntro}<p>您知悉並同意「聯合報股份有限公司(蒐集主體)」與「其他機構(請具體特定)」為提供「活動訊息相關服務及行銷宣傳目的(蒐集目的)」，得於「本活動期間與結束後三年內(使用個資期間)」，共同蒐集、處理及利用您的姓名、電話、EMAIL (個資種類)，利用方式包含「電話行銷、EMAIL訊息，簡訊、傳單等(個資使用範圍)」。您依照個人資料保護法所享有的權利及權利行使的方式，請參考${PRIVACY_LINK}與其他機構官方網站之隱私權聲明。</p>`
};
const privacyOptions=[['公版 1','公版 1（個資僅由主辦單位保存）'],['公版 2','公版 2（個資提供予合作機構）'],['公版 3','公版 3（與第三方共同蒐集）'],['自訂','自訂']];

const fieldTypes=[['checkbox-group','Checkbox Group',UnorderedListOutlined],['date','Date Field',CalendarOutlined],['number','Number',NumberOutlined],['radio-group','Radio Group',OrderedListOutlined],['select','Select',SelectOutlined],['text','Text Field',FontSizeOutlined],['textarea','Text Area',FileTextOutlined]];
const choiceTypes=['checkbox-group','radio-group','select'];
const typeLabel=type=>fieldTypes.find(([key])=>key===type)?.[1]||type;
const uid=()=>`${Date.now().toString(36)}${Math.random().toString(36).slice(2,7)}`;
const basicRows=[['name','姓名 / Full Name'],['phone','聯絡電話 / Contact Number'],['email','電子信箱 / Email']];
const web=/^https?:\/\/\S+$/i;

const livePageUrl=id=>`https://a.udn.com/forums/lab/forum/${id}/index.html`;
function withDefaults(data) {
  const id=data.id,fresh=!!data.createdBy;
  return {
    formBasic:{name:{show:true,unique:false,required:true},phone:{show:true,unique:true,query:true,required:true},email:{show:true,unique:false,query:false,required:true}},
    formFields:[],optionTranslations:{},translationSnapshot:[],
    precaution:false,precautionContent:'',precautionContentEn:'',
    privacyTemplate:'公版 1',privacy:privacyTemplates['公版 1'],privacyEn:'',
    memo:false,memoContent:'',
    pageUrl:fresh&&!data.published?'':livePageUrl(id),signupPageUrl:`https://lab-a.udn.com/${fresh?'forumsV2':'forums'}/login/${id}`,formUrl:`https://sign-up-v2.udn-lab.net/api/v1/cross_platform/memberlogon?activity_id=${id}`,
    enableStart:data.signupStart,enableEnd:data.signupEnd,signupEnabled:fresh?'未啟用':'啟用',params:[],
    ...data
  };
}
const formError=data=>{
  for(const [index,field] of data.formFields.entries()){
    if(!field.label.trim())return `自訂欄位第 ${index+1} 個欄位名稱不可空白`;
    if(choiceTypes.includes(field.type)){const options=field.options.map(option=>option.trim());if(!options.length||options.some(option=>!option))return `「${field.label}」的選項不可空白`;if(new Set(options).size!==options.length)return `「${field.label}」的選項不可重複`;}
  }
  return '';
};
const publishError=data=>{
  if(!data.enableStart||!data.enableEnd)return '請設定啟用時間';
  if(data.enableEnd<data.enableStart)return '啟用結束時間不得早於開始時間';
  for(const [key,label] of [['pageUrl','活動頁網址'],['signupPageUrl','報名頁網址'],['formUrl','填寫報名表頁網址']])if(data[key]&&!web.test(data[key]))return `${label}格式不正確`;
  return '';
};

function Card({id,title,children}) {
  return <section className="ac-card" id={id} aria-labelledby={`${id}-title`}><h2 id={`${id}-title`}>{title}</h2><div className="ac-card-body">{children}</div></section>;
}
function Nav({items}) {
  return <aside className="ac-nav"><h2>快速導覽</h2>{items.map(([id,label])=><button type="button" key={id} onClick={()=>document.getElementById(id)?.scrollIntoView({behavior:'smooth',block:'start'})}>{label}</button>)}</aside>;
}
function Switch({checked,onChange,label,disabled}) {
  return <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} className={`ac-switch ${checked?'on':''}`} onClick={()=>onChange(!checked)}><span/></button>;
}

function FieldPreview({field}) {
  const name=`preview-${field.id}`;
  return <div className="fb-preview"><div className="fb-preview-label">{field.label||typeLabel(field.type)}{field.required&&<em> *</em>}</div>
    {field.type==='checkbox-group'&&field.options.map((option,index)=><label key={index} className="fb-option"><input type="checkbox" tabIndex={-1}/>{option}</label>)}
    {field.type==='radio-group'&&field.options.map((option,index)=><label key={index} className="fb-option"><input type="radio" name={name} tabIndex={-1}/>{option}</label>)}
    {field.type==='select'&&<select tabIndex={-1} aria-label={field.label}>{field.options.map((option,index)=><option key={index}>{option}</option>)}</select>}
    {field.type==='date'&&<input type="date" tabIndex={-1} aria-label={field.label}/>}
    {field.type==='number'&&<input type="number" tabIndex={-1} aria-label={field.label} placeholder={field.placeholder}/>}
    {field.type==='text'&&<input tabIndex={-1} aria-label={field.label} placeholder={field.placeholder}/>}
    {field.type==='textarea'&&<textarea tabIndex={-1} aria-label={field.label} placeholder={field.placeholder}/>}
  </div>;
}

function FormBuilder({fields,setFields}) {
  const [editing,setEditing]=useState(null),[over,setOver]=useState(null);
  const create=type=>({id:uid(),type,label:typeLabel(type),required:false,placeholder:'',options:choiceTypes.includes(type)?['選項 1']:[]});
  const insert=(type,index=fields.length)=>{const field=create(type);setFields([...fields.slice(0,index),field,...fields.slice(index)]);setEditing(field.id);};
  const move=(from,to)=>{if(to<0||to>=fields.length||from===to)return;const next=[...fields];const [item]=next.splice(from,1);next.splice(to,0,item);setFields(next);};
  const change=(id,patch)=>setFields(fields.map(field=>field.id===id?{...field,...patch}:field));
  const drop=(event,index)=>{event.preventDefault();event.stopPropagation();setOver(null);const value=event.dataTransfer.getData('text/plain');if(value.startsWith('new:'))insert(value.slice(4),index);else if(value.startsWith('move:')){const from=Number(value.slice(5));move(from,from<index?index-1:index);}};
  return <div className="fb">
    <div className={`fb-canvas ${fields.length?'':'empty'} ${over==='end'?'over':''}`} onDragOver={event=>{event.preventDefault();setOver('end');}} onDragLeave={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOver(null);}} onDrop={event=>drop(event,fields.length)} aria-label="報名表自訂欄位">
      {!fields.length&&<p className="fb-empty">Drag a field from the right to this area</p>}
      {fields.map((field,index)=><div key={field.id} className={`fb-field ${editing===field.id?'editing':''} ${over===index?'over':''}`} draggable onDragStart={event=>event.dataTransfer.setData('text/plain',`move:${index}`)} onDragOver={event=>{event.preventDefault();event.stopPropagation();setOver(index);}} onDrop={event=>drop(event,index)}>
        <div className="fb-actions"><HolderOutlined className="fb-handle" aria-hidden="true"/><button type="button" aria-label={`編輯${field.label}`} title="編輯" onClick={()=>setEditing(editing===field.id?null:field.id)}><EditOutlined/></button><button type="button" aria-label={`上移${field.label}`} title="上移" disabled={!index} onClick={()=>move(index,index-1)}><ArrowUpOutlined/></button><button type="button" aria-label={`下移${field.label}`} title="下移" disabled={index===fields.length-1} onClick={()=>move(index,index+1)}><ArrowDownOutlined/></button><button type="button" className="danger" aria-label={`刪除${field.label}`} title="刪除" onClick={()=>{setFields(fields.filter(item=>item.id!==field.id));if(editing===field.id)setEditing(null);}}><DeleteOutlined/></button></div>
        <FieldPreview field={field}/>
        {editing===field.id&&<div className="fb-editor">
          <label><span>欄位名稱</span><input value={field.label} maxLength={100} onChange={event=>change(field.id,{label:event.target.value})}/></label>
          <label className="fb-inline"><span>必填</span><input type="checkbox" checked={field.required} onChange={event=>change(field.id,{required:event.target.checked})}/></label>
          {['text','textarea','number'].includes(field.type)&&<label><span>提示文字</span><input value={field.placeholder} onChange={event=>change(field.id,{placeholder:event.target.value})}/></label>}
          {choiceTypes.includes(field.type)&&<div className="fb-options"><span>選項</span><div>{field.options.map((option,optionIndex)=><div key={optionIndex} className="fb-option-row"><input aria-label={`選項 ${optionIndex+1}`} value={option} onChange={event=>change(field.id,{options:field.options.map((item,i)=>i===optionIndex?event.target.value:item)})}/><button type="button" aria-label={`刪除選項 ${optionIndex+1}`} disabled={field.options.length<=1} onClick={()=>change(field.id,{options:field.options.filter((_,i)=>i!==optionIndex)})}><CloseOutlined/></button></div>)}<button type="button" className="ac-text-link" onClick={()=>change(field.id,{options:[...field.options,`選項 ${field.options.length+1}`]})}><PlusOutlined/> 新增選項</button></div></div>}
          <div className="fb-editor-actions"><button type="button" className="secondary-button" onClick={()=>setEditing(null)}>完成</button></div>
        </div>}
      </div>)}
    </div>
    <div className="fb-palette" role="list" aria-label="欄位類型">{fieldTypes.map(([type,label,Icon])=><button type="button" role="listitem" key={type} draggable onDragStart={event=>event.dataTransfer.setData('text/plain',`new:${type}`)} onClick={()=>insert(type)} title={`點擊或拖曳加入 ${label}`}><Icon/>{label}</button>)}</div>
  </div>;
}

function RegistrationFormTab({data,update,notify,footer}) {
  const [preview,setPreview]=useState(false);
  const choiceFields=data.formFields.filter(field=>choiceTypes.includes(field.type));
  const basic=(key,prop,value)=>update('formBasic',{...data.formBasic,[key]:{...data.formBasic[key],[prop]:value}});
  const sync=()=>{update('translationSnapshot',choiceFields.map(field=>({id:field.id,label:field.label,options:[...field.options]})));notify('已同步目前選項');};
  const translate=(fieldId,option,value)=>update('optionTranslations',{...data.optionTranslations,[fieldId]:{...(data.optionTranslations[fieldId]||{}),[option]:value}});
  const row=(label,control,{top,hint}={})=><div className={`ac-row ${top?'top':''}`}><span className="ac-label">{label}</span><div className="ac-control">{control}{hint&&<p className="ac-hint">{hint}</p>}</div></div>;
  return <>
    <div className="ac-layout"><Nav items={[['rf-basic','基本個人資料'],['rf-custom','自訂欄位'],['rf-extra','額外設定']]}/>
    <div className="ac-main">
      <Card id="rf-basic" title="基本個人資料">
        <p className="rf-hint">勾選「顯示」欄位將出現於報名表；「唯一值」用於判斷重複報名；「查詢識別」用於報名查詢頁識別身分。</p>
        <div className="rf-table-wrap"><table className="rf-table"><thead><tr><th className="center" style={{width:70}}>顯示</th><th className="center" style={{width:80}}>唯一值</th><th className="center" style={{width:90}}>查詢識別</th><th>欄位名稱</th><th className="center" style={{width:150}}>是否為必填</th></tr></thead><tbody>{basicRows.map(([key,label])=>{const value=data.formBasic[key];return <tr key={key}>
          <td className="center"><input type="checkbox" aria-label={`${label}顯示`} checked={value.show} disabled={key==='name'} onChange={event=>basic(key,'show',event.target.checked)}/></td>
          <td className="center"><input type="checkbox" aria-label={`${label}唯一值`} checked={value.unique} disabled={!value.show} onChange={event=>basic(key,'unique',event.target.checked)}/></td>
          <td className="center">{key!=='name'&&<input type="checkbox" aria-label={`${label}查詢識別`} checked={!!value.query} disabled={!value.show} onChange={event=>basic(key,'query',event.target.checked)}/>}</td>
          <td>{label}</td>
          <td className="center"><span className="ac-radios rf-required">{[['是',true],['否',false]].map(([caption,flag])=><label key={caption} className={value.required===flag?'checked':''}><input type="radio" name={`required-${key}`} disabled={!value.show} checked={value.required===flag} onChange={()=>basic(key,'required',flag)}/>{caption}</label>)}</span></td>
        </tr>;})}</tbody></table></div>
      </Card>
      <Card id="rf-custom" title="自訂欄位">
        {row('拖拉式欄位設計',<FormBuilder fields={data.formFields} setFields={value=>update('formFields',value)}/>,{top:true})}
        {data.bilingual&&<>
          <div className="ac-divider"><span>選項英文對照</span></div>
          <p className="rf-hint">下拉 / 單選 / 複選欄位的「選項」文字，formBuilder 畫布內無法直接編輯英文，請在此對照表填寫。 新增/刪除/修改畫布內選項後，請按「同步目前選項」更新此表。</p>
          <button type="button" className="ac-plain-button rf-sync" onClick={sync}>同步目前選項</button>
          {!data.translationSnapshot.length&&(choiceFields.length?<p className="rf-empty">尚未同步選項，請按「同步目前選項」。</p>:<div className="rf-empty-state"><InboxOutlined/><p>目前沒有下拉/單選/複選欄位</p></div>)}
          {data.translationSnapshot.map(field=><div className="rf-translate" key={field.id}><h3>{field.label}</h3><div className="rf-translate-body"><table className="rf-table"><thead><tr><th style={{width:200}}>選項（中文）</th><th>英文翻譯</th></tr></thead><tbody>{field.options.map(option=><tr key={option}><td>{option}</td><td><input className="rf-input" aria-label={`${option}英文翻譯`} value={data.optionTranslations[field.id]?.[option]||''} onChange={event=>translate(field.id,option,event.target.value)}/></td></tr>)}</tbody></table></div></div>)}
        </>}
      </Card>
      <Card id="rf-extra" title="額外設定">
        {row('注意事項（precaution）',<Switch label="注意事項" checked={data.precaution} onChange={value=>update('precaution',value)}/>)}
        {data.precaution&&<>{row('',<RichText label="注意事項內容" minHeight={160} value={data.precautionContent} onChange={value=>update('precautionContent',value)}/>,{top:true})}{data.bilingual&&row('',<><p className="rf-sublabel">英文版注意事項</p><RichText label="英文版注意事項" minHeight={160} value={data.precautionContentEn} onChange={value=>update('precautionContentEn',value)}/></>,{top:true,hint:'未填寫時英文版將顯示中文內容。'})}</>}
        {row('個資使用聲明',<div className="ac-inline"><Switch label="個資使用聲明" checked disabled onChange={()=>{}}/><span className="ac-note">預設啟用，不可關閉</span></div>)}
        {row('',<><div className="ac-radios rf-privacy-options" role="radiogroup">{privacyOptions.map(([key,caption])=><label key={key} className={data.privacyTemplate===key?'checked':''}><input type="radio" name="privacyTemplate" checked={data.privacyTemplate===key} onChange={()=>{update('privacyTemplate',key);if(privacyTemplates[key])update('privacy',privacyTemplates[key]);}}/>{caption}</label>)}</div><RichText label="個資使用聲明" minHeight={140} value={data.privacy} onChange={value=>{update('privacy',value);if(data.privacyTemplate!=='自訂'&&value!==privacyTemplates[data.privacyTemplate])update('privacyTemplate','自訂');}}/></>,{top:true})}
        {data.bilingual&&row('',<><p className="rf-sublabel">英文版個資使用聲明</p><RichText label="英文版個資使用聲明" minHeight={160} value={data.privacyEn} onChange={value=>update('privacyEn',value)}/></>,{top:true,hint:'請貼上經法務確認的英文版聲明；未填寫時英文版將顯示中文內容。'})}
        {row('備忘錄（memo）',<Switch label="備忘錄" checked={data.memo} onChange={value=>update('memo',value)}/>)}
        {data.memo&&row('',<RichText label="備忘錄內容" placeholder="備忘錄內容（內部使用）" minHeight={120} value={data.memoContent} onChange={value=>update('memoContent',value)}/>,{top:true})}
      </Card>
    </div>
    {footer(<button type="button" className="secondary-button" onClick={()=>setPreview(true)}>預覽報名表</button>)}
    </div>
    {preview&&<Dialog className="program-dialog rf-preview-dialog" title="預覽報名表" close={()=>setPreview(false)}>
      <h3 className="rf-preview-title">{data.name}</h3>
      <form className="rf-preview-form" onSubmit={event=>{event.preventDefault();notify('預覽模式無法送出報名');}}>
        {basicRows.filter(([key])=>data.formBasic[key].show).map(([key,label])=><label key={key} className="rf-preview-row"><span>{label}{data.formBasic[key].required&&<em> *</em>}</span><input type={key==='email'?'email':key==='phone'?'tel':'text'}/></label>)}
        {data.formFields.map(field=><div key={field.id} className="rf-preview-row"><FieldPreview field={field}/></div>)}
        {data.precaution&&data.precautionContent&&<iframe className="rf-preview-frame" title="注意事項" sandbox="" srcDoc={`<!doctype html><meta charset="utf-8"><style>body{margin:0;font:13px/1.7 'Noto Sans TC',sans-serif;color:#606266}</style>${data.precautionContent}`}/>}
        <iframe className="rf-preview-frame" title="個資使用聲明" sandbox="" srcDoc={`<!doctype html><meta charset="utf-8"><style>body{margin:0;font:13px/1.7 'Noto Sans TC',sans-serif;color:#606266}</style>${data.privacy}`}/>
        <label className="fb-option"><input type="checkbox"/>我已閱讀並同意個資使用聲明</label>
        <button className="primary-button">送出報名</button>
      </form>
    </Dialog>}
  </>;
}

function PublishTab({data,update,notify,footer}) {
  const [param,setParam]=useState(''),[note,setNote]=useState('');
  const row=(label,control,{required,top}={})=><div className={`ac-row ${top?'top':''}`}><span className="ac-label">{required&&<em>* </em>}{label}</span><div className="ac-control">{control}</div></div>;
  const url=(key,label)=><span className="ac-input"><input aria-label={label} placeholder={key==='pageUrl'?'發布後自動產生':''} value={data[key]} onChange={event=>update(key,event.target.value)}/></span>;
  const add=()=>{const value=param.trim();if(!/^[A-Za-z0-9_-]+$/.test(value)){notify('參數僅可使用英文、數字、底線或連字號，且不可有空格');return;}if(data.params.some(item=>item.param===value)){notify('此參數已存在');return;}update('params',[...data.params,{param:value,note:note.trim(),saved:false}]);setParam('');setNote('');};
  const link=value=>{const page=data.pageUrl||livePageUrl(data.id);return `${page}${page.includes('?')?'&':'?'}${value}`;};
  return <div className="ac-layout"><Nav items={[['pb-info','發布資訊'],['pb-period','設定啟用時期'],['pb-params','自訂網址參數']]}/>
    <div className="ac-main">
      <Card id="pb-info" title="發布資訊">{row('活動頁網址',url('pageUrl','活動頁網址'))}{row('報名頁網址',url('signupPageUrl','報名頁網址'))}{row('填寫報名表頁網址',url('formUrl','填寫報名表頁網址'))}</Card>
      <Card id="pb-period" title="設定啟用時期">
        {row('設定啟用時間',<><p className="pb-hint">系統開放接受報名者送出報名表的時間。</p><div className="pb-dates"><DateTimePicker label="啟用開始時間" placeholder="開始時間" value={data.enableStart} onChange={value=>update('enableStart',value)} defaultTime="00:00:00"/><DateTimePicker label="啟用結束時間" placeholder="結束時間" value={data.enableEnd} onChange={value=>update('enableEnd',value)} defaultTime="23:59:59"/></div></>,{required:true,top:true})}
        {row('報名啟用',<div className="ac-radios" role="radiogroup">{['啟用','未啟用'].map(option=><label key={option} className={data.signupEnabled===option?'checked':''}><input type="radio" name="signupEnabled" checked={data.signupEnabled===option} onChange={()=>update('signupEnabled',option)}/>{option}</label>)}</div>)}
      </Card>
      <Card id="pb-params" title="自訂網址參數">
        <h3 className="pb-title">設定參數</h3>
        <ul className="pb-notes"><li>請輸入以英文與數字組成的參數 (不可使用符號、空格)，例如 udn123 或 udn_123；儲存或發佈後，無法編輯或刪除網址參數。</li><li>儲存或發佈後將產生一組新的活動網址，每一個活動頁面都會加上自訂的參數。</li><li>報名者從透過自訂參數的網址完成報名後，名單與報到管理的列表與匯出報表，會顯示網址參數。</li></ul>
        <form className="pb-add" onSubmit={event=>{event.preventDefault();add();}}><input aria-label="自訂參數" placeholder="請輸入參數(必要)" maxLength={50} value={param} onChange={event=>setParam(event.target.value)}/><input aria-label="備註" placeholder="備註" maxLength={100} value={note} onChange={event=>setNote(event.target.value)}/><button className="pb-add-button" disabled={!param.trim()}>新增</button></form>
        <div className="rf-table-wrap"><table className="rf-table pb-table"><thead><tr><th style={{width:'30%'}}>自訂參數</th><th style={{width:'26%'}}>備註</th><th>網址</th><th className="center" style={{width:80}}>刪除</th></tr></thead><tbody>
          {data.params.map(item=><tr key={item.param}><td>{item.param}</td><td>{item.note}</td><td className="pb-url">{link(item.param)}</td><td className="center">{item.saved?<span className="pb-locked" title="已儲存的參數無法刪除">刪除</span>:<button type="button" className="ac-text-danger" onClick={()=>update('params',data.params.filter(entry=>entry.param!==item.param))}>刪除</button>}</td></tr>)}
          {!data.params.length&&<tr><td colSpan={4} className="rf-empty-cell">沒有找到符合的結果</td></tr>}
        </tbody></table></div>
      </Card>
    </div>
    {footer()}
  </div>;
}

export function ActivityEdit({route,events,persist,navigate,notify}) {
  const [,rawId,mode,tabKey]=route.split('/'),id=Number(rawId),event=events.find(item=>item.id===id),wizard=mode==='setup',base=`activities/${id}/${wizard?'setup':'edit'}`;
  const [done,setDone]=useState(null),[confirmPublish,setConfirmPublish]=useState(null),[toast,setToast]=useState('');
  const toastTimer=useRef(null);
  useEffect(()=>()=>window.clearTimeout(toastTimer.current),[]);
  const showToast=text=>{setToast(text);window.clearTimeout(toastTimer.current);toastTimer.current=window.setTimeout(()=>setToast(''),3000);};
  const tab=tabKey==='form'?'form':tabKey==='publish'?'publish':'content';
  const [draft,setDraft]=useState(()=>event?withDefaults(initialActivityData(events,event)):null);
  if(!event||!draft)return <><h1>找不到活動</h1><a href="#/activities">返回活動管理</a></>;
  const update=(key,value)=>setDraft(previous=>({...previous,[key]:value}));
  const finish=(kind,contentClean)=>{
    const contentErrors=validateActivity(draft),firstContent=Object.values(contentErrors)[0];
    if(firstContent){notify(`活動內容：${firstContent}`);navigate(base);return;}
    const formMessage=formError(draft);if(formMessage){notify(formMessage);navigate(`${base}/form`);return;}
    const publishMessage=publishError(draft);if(publishMessage){notify(publishMessage);navigate(`${base}/publish`);return;}
    const clean=contentClean||cleanActivity(draft);
    const saved={...clean,pageUrl:kind==='publish'&&!clean.pageUrl?livePageUrl(id):clean.pageUrl,params:clean.params.map(item=>({...item,saved:true})),published:kind==='publish'?true:!!clean.published,...(kind==='publish'?{publishedAt:clean.updatedAt}:{})};
    persist(saved);
    setDraft(previous=>({...previous,pageUrl:saved.pageUrl,entranceCodes:saved.entranceCodes,entranceImport:null,updatedAt:saved.updatedAt,updatedBy:saved.updatedBy,params:saved.params,published:saved.published,status:saved.status}));
    if(kind==='publish'){notify('活動已發佈');if(wizard)navigate('activities');return;}
    if(wizard){showToast({content:'活動內容已儲存',form:'報名表設定已儲存',publish:'發布設定已儲存'}[tab]);setDone(tab);}else notify('活動已儲存');
  };
  const footer=(extra)=><div className="ac-footer">{tab==='form'&&<button type="button" className="secondary-button" onClick={()=>navigate(wizard?base:'activities')}>返回</button>}{extra}<button type="button" className="primary-button" onClick={()=>finish('save')}>儲存</button>{(!wizard||tab==='publish')&&<button type="button" className="ac-publish-button" onClick={()=>setConfirmPublish({})}>{tab==='publish'?'發布':'發佈'}</button>}</div>;
  const titles={content:wizard?'新增活動':<>編輯活動<small className="ae-id">（活動ID: {id}）</small></>,form:'報名表設定',publish:'發布設定'};
  const steps={content:0,form:1,publish:2};
  const nextStep={content:['form','前往下一步驟（設定報名表）'],form:['publish','前往下一步驟（發布）']};
  return <div className="ac-page ae-page">
    <div className="page-heading"><h1>{titles[tab]}</h1></div>
    {wizard?<Steps current={steps[tab]}/>:<nav className="ae-tabs" role="tablist" aria-label="編輯活動">{[['content','活動內容',''],['form','報名表內容','/form'],['publish','發佈內容','/publish']].map(([key,label,suffix])=><button type="button" role="tab" key={key} aria-selected={tab===key} className={tab===key?'active':''} onClick={()=>navigate(`activities/${id}/edit${suffix}`)}>{label}</button>)}</nav>}
    {tab==='content'&&<ActivityCreate mode="edit" wizard={wizard} events={events} draft={draft} setDraft={setDraft} navigate={navigate} notify={notify} onSave={clean=>finish('save',clean)} onPublish={clean=>setConfirmPublish({clean})}/>}
    {tab==='form'&&<RegistrationFormTab data={draft} update={update} notify={notify} footer={footer}/>}
    {tab==='publish'&&<PublishTab data={draft} update={update} notify={notify} footer={footer}/>}
    {toast&&<SuccessToast text={toast}/>}
    {confirmPublish&&<Dialog className="roster-action-dialog ae-publish-dialog" title="確認發布" close={()=>setConfirmPublish(null)}><div className="roster-action-message cancel"><ExclamationCircleFilled/><span>確定要發布此活動嗎？發布後部分欄位將無法修改。</span></div><div className="program-dialog-actions"><button type="button" className="secondary-button" onClick={()=>setConfirmPublish(null)}>取消</button><button type="button" className="primary-button" onClick={()=>{const clean=confirmPublish.clean;setConfirmPublish(null);finish('publish',clean);}}>確定發布</button></div></Dialog>}
    {done&&<SaveDoneDialog stay={()=>setDone(null)} list={()=>navigate('activities')} next={nextStep[done]&&(()=>{const [key]=nextStep[done];setDone(null);navigate(`${base}/${key}`);})} nextLabel={nextStep[done]?.[1]}/>}
  </div>;
}
