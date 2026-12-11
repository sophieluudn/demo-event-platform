import { useState } from 'react';
import { Dialog } from './pages.jsx';

export function PlatformDialog({id,values,record,records,close,save,notify}) {
  const [form,setForm] = useState(() => [...values]);
  const types = [...new Set([...records.map(item => item.values[1]),'會員登入','身分識別','報名成功通知'].filter(Boolean))];
  const update = (index,value) => setForm(previous => {const next=[...previous];next[index]=value;return next;});
  const enabled = form[2] === '啟用';
  const field = (label,index,required=false) => <label className="program-form-row"><span>{required && <em>* </em>}{label}</span><input required={required} value={form[index] || ''} onChange={event => update(index,event.target.value)} /></label>;
  return <Dialog className="program-dialog platform-dialog" title={id < 0 ? '新增協作平台資訊' : '編輯協作平台資訊'} close={close}>
    <form onSubmit={event => {
      event.preventDefault();
      if (!form[0]?.trim() || !form[3]?.trim()) {notify('請輸入協作平台名稱及 Lambda (ARN)');return;}
      if (form[4]?.trim()) {try {const parsed=JSON.parse(form[4]);if (!parsed || typeof parsed !== 'object') throw new Error();} catch {notify('必填參數須為 JSON 物件或陣列');return;}}
      const next=[...form];next[0]=next[0].trim();next[3]=next[3].trim();save(next);
    }}>
      <div className="program-form-row"><span id="platform-status-label">啟用狀態</span><div className="platform-status-control"><span className={!enabled ? 'active' : ''}>停用</span><button className="program-status-switch" type="button" role="switch" aria-labelledby="platform-status-label" aria-checked={enabled} onClick={() => update(2,enabled ? '停用' : '啟用')}><span /></button><span className={enabled ? 'active' : ''}>啟用</span></div></div>
      {id >= 0 && <label className="program-form-row"><span>ID：</span><input disabled value={id} /></label>}
      {field('協作平台名稱',0,true)}
      <label className="program-form-row"><span><em>* </em>功能型態</span><select required value={form[1] || ''} onChange={event => update(1,event.target.value)}><option value="" disabled>請選擇功能型態</option>{types.map(type => <option key={type}>{type}</option>)}</select></label>
      {field('Lambda (ARN)',3,true)}{field('必填參數',4)}{field('備註',5)}
      {id >= 0 && <div className="platform-audit"><div><span>建立者：{record?.createdBy || '尚未記錄'}</span><span>最後修改者：{record?.updatedBy || '尚未記錄'}</span></div><p>最後修改時間：{record?.updatedAt || '尚未記錄'}</p></div>}
      <div className="program-dialog-actions"><button type="button" className="secondary-button" onClick={close}>取消</button><button type="submit" className="primary-button">確認</button></div>
    </form>
  </Dialog>;
}
