import { useState } from 'react';
import { Dialog } from './pages.jsx';

export function UnitDialog({id,values,close,save,notify}) {
  const [form,setForm] = useState(() => [...values]);
  return <Dialog className="program-dialog unit-dialog" title={id < 0 ? '新增單位' : '編輯單位'} close={close}>
    <form onSubmit={event => {event.preventDefault();if (!form[0]?.trim()) {notify('請輸入單位名稱');return;}const next=[...form];next[0]=next[0].trim();save(next);}}>
      {[['單位名稱',0],['Site ID',4],['金流商店代碼',1],['金流商店 Token',3],['CAS BU ID',2]].map(([label,index]) => <label className="program-form-row" key={index}><span>{index === 0 && <em>* </em>}{label}</span><input required={index === 0} value={form[index] ?? ''} onChange={event => setForm(previous => {const next=[...previous];next[index]=event.target.value;return next;})} /></label>)}
      <div className="program-dialog-actions"><button type="button" className="secondary-button" onClick={close}>取消</button><button type="submit" className="primary-button">確認</button></div>
    </form>
  </Dialog>;
}
