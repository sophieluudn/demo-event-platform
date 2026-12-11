export const staffColumns=['姓名','使用者帳號','單位','角色','管理活動數量'];

export function mockStaffActivities(rows, details, events) {
  const nextDetails = {...details};
  const nextRows = rows.map((row, index) => {
    const saved = details[row[1]] || {};
    const ids = Array.isArray(saved.activityIds)
      ? [...new Set(saved.activityIds)].filter(id => events.some(event => event.id === id)).slice(0,5)
      : Array.from({length:Math.min(5,events.length,Math.max(0,Math.floor(Number(row[4]) || 0)))}, (_,offset) => events[(index + offset) % events.length].id);
    nextDetails[row[1]] = {...saved,activityIds:ids};
    const next = [...row]; next[4] = String(ids.length); return next;
  });
  return {rows:nextRows, details:nextDetails};
}

export const initialStaff = [
  ['01590','01590','行動發展部','系統管理者','14','啟用'],
  ['01595','01595','行動發展部','系統管理者','0','啟用'],
  ['08600','08600','','系統管理者','0','啟用'],
  ['08648','08648','行動發展部','平台使用者','1','啟用'],
  ['12562','12562','行動發展部','系統管理者','2','啟用'],
  ['71016','71016','行動發展部','系統管理者','0','啟用'],
  ...Array.from({length:18},(_,i)=>[
    `示範使用者 ${String(i+1).padStart(2,'0')}`,`user${String(i+1).padStart(2,'0')}@example.com`,
    ['娛樂生活事業部','聯合線上-融媒體倡議部','行動發展部','發行展業部展業中心','經濟日報工服部'][i%5],
    i%4===2?'系統管理者':'平台使用者',String([12,14,4,8,3,9,35,9,6,3,0,1,6,0,2,10,7,5][i]),'啟用',
  ]),
];

const collator=new Intl.Collator('zh-Hant',{numeric:true,sensitivity:'base'});

// Keep source indices attached through filtering, sorting and pagination so
// editing/selection always refer to the original user rather than a row position.
export function getStaffView(rows,{query='',column=null,direction='ascending'}={}) {
  const keyword=query.trim().toLocaleLowerCase();
  const result=rows.map((row,id)=>({id,row})).filter(({row})=>row.slice(0,4).some(value=>String(value??'').toLocaleLowerCase().includes(keyword)));
  if(column===null)return result;
  return result.sort((a,b)=>{
    const comparison=column===4 ? Number(a.row[4]||0)-Number(b.row[4]||0) : collator.compare(String(a.row[column]??''),String(b.row[column]??''));
    return (direction==='descending'?-comparison:comparison)||a.id-b.id;
  });
}
