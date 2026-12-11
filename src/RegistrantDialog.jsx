import { useRef, useState } from 'react';
import { Dialog } from './pages.jsx';

const tabs=['報名資料','報名表內容','其他相關訊息'];
export function RegistrantDialog({person,close,save,notify}) {
  const [tab,setTab]=useState(0),[form,setForm]=useState(()=>({...person}));
  const tabRefs=useRef([]);
  const update=(key,value)=>setForm(previous=>({...previous,[key]:value}));
  const readonly=(label,value)=><label className="registrant-dialog-row" key={label}><span>{label}</span><input disabled value={value??''}/></label>;
  const heading=label=><div className="registrant-section-title"><span>{label}</span></div>;
  const custom=Array.isArray(person.customFields)?person.customFields.map(field=>[field.label||field.name,field.value??field.answer??'']):Object.entries(person.customFields||person.answers||{});
  const colors=[['黑色','black'],['紅色','red'],['藍色','blue'],['綠色','green']];
  return <Dialog className="program-dialog registrant-dialog" title={`查看報名資料 — ${person.name}`} close={close}><form noValidate onSubmit={event=>{event.preventDefault();if(!form.name?.trim()){setTab(1);notify('請輸入姓名');return;}if(form.email&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)){setTab(1);notify('請輸入有效的 Email');return;}save({...form,name:form.name.trim(),email:form.email?.trim()||''});}}>
    <div className="registrant-tabs-container"><div className="registrant-tabs" role="tablist" aria-label="報名資料分類">{tabs.map((label,index)=><button key={label} ref={element=>{tabRefs.current[index]=element;}} type="button" role="tab" id={`registrant-tab-${index}`} aria-selected={tab===index} aria-controls={`registrant-panel-${index}`} tabIndex={tab===index?0:-1} onClick={()=>setTab(index)} onKeyDown={event=>{if(['ArrowLeft','ArrowRight','Home','End'].includes(event.key)){event.preventDefault();const next=event.key==='Home'?0:event.key==='End'?2:(index+(event.key==='ArrowRight'?1:2))%3;setTab(next);tabRefs.current[next]?.focus();}}}>{label}</button>)}</div>
    {tabs.map((_,index)=><div key={index} id={`registrant-panel-${index}`} role="tabpanel" aria-labelledby={`registrant-tab-${index}`} hidden={tab!==index} className={`registrant-tab-panel ${index===1?'registrant-form-content':''}`}>
      {index===0&&<>{readonly('報名時間',form.registeredAt||'—')}{readonly('報名方式',form.source||form.channel||'—')}{readonly('報名身份',form.identity|| (form.isMember?'UDN會員':'直接報名'))}{readonly('報到狀態',form.status)}{readonly('報到時間',form.checkedAt||'')}{heading('審核資訊')}{readonly('審核狀態',form.reviewStatus||'已通過')}{readonly('審核人',form.reviewedBy||'—')}{readonly('審核時間',form.reviewedAt||'—')}</>}
      {index===1&&<>{heading('個人資訊')}{[['姓名','name'],['聯絡電話','phone'],['Email','email']].map(([label,key])=><label className="registrant-dialog-row" key={key}><span>{key==='name'&&<em>* </em>}{label}</span><input required={key==='name'} type={key==='email'?'email':key==='phone'?'tel':'text'} value={form[key]||''} onChange={event=>update(key,event.target.value)}/></label>)}{heading('自訂欄位')}{custom.length?custom.map(([label,value])=>readonly(label,Array.isArray(value)?value.join('、'):typeof value==='object'?JSON.stringify(value):String(value??''))):<p className="registrant-no-custom">尚無自訂欄位資料</p>}</>}
      {index===2&&<>{heading('備註')}<div className="registrant-dialog-row"><span id="registrant-color-label">備註文字顏色</span><div className="registrant-colors" role="radiogroup" aria-labelledby="registrant-color-label">{colors.map(([label,color])=><label key={color} style={{color}}><input type="radio" name="registrant-notes-color" checked={(form.notesColor||'black')===color} onChange={()=>update('notesColor',color)}/>{label}</label>)}</div></div><label className="registrant-dialog-row registrant-notes"><span>備註</span><textarea placeholder="請輸入備註..." style={{color:form.notesColor||'black'}} value={form.notes||''} onChange={event=>update('notes',event.target.value)}/></label></>}
    </div>)}
    </div><div className="program-dialog-actions"><button type="button" className="secondary-button" onClick={close}>取消</button><button type="submit" className="primary-button">儲存</button></div>
  </form></Dialog>;
}
