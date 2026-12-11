import { useState } from 'react';
import { MinusOutlined, PlusOutlined, InfoCircleFilled, ClockCircleOutlined } from '@ant-design/icons';
import { Dialog } from './pages.jsx';

const localTime=(value,end=false)=>value?(value.length===10?`${value}T${end?'23:59:59':'00:00:00'}`:value.replace(' ','T')).slice(0,19):'';
export function ProductDialog({product,adding,activity,close,save,notify}) {
  const [form,setForm]=useState(()=>({...product,start:localTime(product.start),end:localTime(product.end,true)}));
  const update=(key,value)=>setForm(previous=>({...previous,[key]:value}));
  const radio=(label,key,options)=><div className="product-form-row"><span><em>* </em>{label}</span><div className="product-radio-options">{options.map(value=><label key={value}><input required type="radio" name={key} value={value} checked={form[key]===value} onChange={()=>update(key,value)}/>{value}</label>)}</div></div>;
  return <Dialog className="program-dialog product-dialog" title={adding?'新增商品':'編輯商品'} close={close}><form onSubmit={event=>{event.preventDefault();if(!form.name.trim()){notify('請輸入商品名稱');return;}if(Number(form.price)<0){notify('價格不得小於 0');return;}if(form.end<form.start){notify('下架日期必須晚於上架日期');return;}save({...form,name:form.name.trim(),price:Number(form.price)});}}>
    <label className="product-form-row"><span><em>* </em>商品名稱</span><div className="product-count-field"><input required maxLength="50" placeholder="請輸入商品名稱" value={form.name} onChange={event=>update('name',event.target.value)}/><span>{form.name.length} / 50</span></div></label>
    <label className="product-form-row product-description"><span>商品說明</span><div className="product-count-field"><textarea maxLength="512" placeholder="請輸入商品說明（選填）" value={form.description||''} onChange={event=>update('description',event.target.value)}/><span>{(form.description||'').length} / 512</span></div></label>
    <div className="product-form-row"><label htmlFor="product-price"><em>* </em>價格</label><div className="product-price-row"><div className="program-order"><button type="button" aria-label="減少價格" disabled={Number(form.price)<=0} onClick={()=>update('price',Math.max(0,Number(form.price||0)-1))}><MinusOutlined/></button><input id="product-price" type="number" min="0" step="1" required value={form.price} onChange={event=>update('price',event.target.value)}/><button type="button" aria-label="增加價格" onClick={()=>update('price',Number(form.price||0)+1)}><PlusOutlined/></button></div><InfoCircleFilled title="價格單位為新臺幣，包含稅額"/></div></div>
    {radio('課稅別（含稅）','tax',['應稅','免稅'])}
    <label className="product-form-row"><span>金流專案</span>{adding?<select value={form.project||activity.unit||'行動發展部'} onChange={event=>update('project',event.target.value)}>{[...new Set([form.project,activity.unit,'行動發展部','Demo 專案'].filter(Boolean))].map(value=><option key={value}>{value}</option>)}</select>:<span className="product-project-value">{form.project||'尚未設定'}</span>}</label>
    {[['上架日期','start'],['下架日期','end']].map(([label,key])=><label className="product-form-row" key={key}><span><em>* </em>{label}</span><span className="product-date-field"><ClockCircleOutlined/><input className="product-date" type="datetime-local" step="1" required aria-label={label} value={form[key]} onChange={event=>update(key,event.target.value)}/><span className={form[key]?'has-value':''}>{form[key]?form[key].replace('T',' '):`請選擇${label}時間`}</span></span></label>)}
    {radio('是否為主商品','main',['是','否'])}
    <div className="program-dialog-actions"><button type="button" className="secondary-button" onClick={close}>取消</button><button type="submit" className="primary-button">{adding?'新增':'儲存'}</button></div>
  </form></Dialog>;
}
