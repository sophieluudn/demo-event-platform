import { useEffect, useMemo, useRef, useState } from "react";
import { OtherPages, sections } from './pages.jsx';
import { ActivityEdit } from './ActivityEdit.jsx';
import { ActivityCreate } from './ActivityCreate.jsx';
import {
  BarChartOutlined, CalendarOutlined, DesktopOutlined, DownOutlined,
  FileTextOutlined, DownloadOutlined, LeftOutlined, LogoutOutlined, MenuFoldOutlined,
  MenuUnfoldOutlined, QrcodeOutlined, RightOutlined, TeamOutlined, UserOutlined,
} from "@ant-design/icons";

const navItems = [
  ["活動管理", CalendarOutlined, true],
  ["名單與報到管理", UserOutlined],
  ["活動名單批次匯出", DownloadOutlined],
  ["付費管理", FileTextOutlined, false, true],
  ["活動成效統計", BarChartOutlined],
  ["單位管理", DesktopOutlined],
  ["系統管理", FileTextOutlined, false, true],
  ["使用者管理", TeamOutlined],
  ["QRCode掃描", QrcodeOutlined],
  ["平台使用聲明", FileTextOutlined],
];

const rawEvents = [
  [690, "【測試】付費正式環境測試活動", "未開放報名", "付費", "2026-12-01", "2026-12-31", "2026-12-01", "2026-12-31"],
  [689, "測試活動20261127-002", "報名中", "免費", "2027-01-01", "2027-01-01", "2026-11-01", "2026-12-30"],
  [688, "測試活動20261127-001", "報名中", "免費", "2026-12-25", "2026-12-25", "2026-11-01", "2026-12-24"],
  [687, "【測試】20261126_1", "活動已結束", "免費", "2026-11-26", "2026-11-28", "2026-11-26", "2026-11-28"],
  [686, "2026金融大回饋論壇-信任金融 共好社會", "報名中", "免費", "2026-12-23", "2026-12-23", "2026-11-17", "2026-12-22"],
  [685, "投資大趨勢論壇 2027ETF創新新策略", "報名中", "免費", "2026-12-16", "2026-12-16", "2026-11-16", "2026-12-15"],
  [684, "經濟投資展望論壇 驟勢2027", "報名中", "免費", "2026-12-10", "2026-12-10", "2026-11-09", "2026-12-09"],
  [683, "【測試】正式環境測試活動", "報名中", "免費", "2026-09-09", "2030-12-31", "2026-08-10", "2030-12-31"],
  [682, "2026能源願景高峰論壇-AI時代 智慧能源新戰略", "活動已結束", "免費", "2026-12-02", "2026-12-02", "2026-11-02", "2026-12-01"],
  [681, "2026創新論壇-AI進化企業競爭力", "活動已結束", "免費", "2026-11-25", "2026-11-25", "2026-10-20", "2026-11-24"],
  [680, "【測試】20261008-1", "活動已結束", "免費", "2026-10-08", "2026-10-31", "2026-10-08", "2026-10-30"],
  [679, "財富管理論壇 通膨變局 資產配置新策略", "活動已結束", "免費", "2026-11-05", "2026-11-05", "2026-10-05", "2026-11-04"],
  [678, "資安韌性與戰略 Cybersecurity Resilience and Strategy", "活動已結束", "免費", "2026-11-04", "2026-11-04", "2026-09-14", "2026-11-03"],
  [677, "2026生技論壇 AI時代 生醫產業新契機", "活動已結束", "免費", "2026-10-07", "2026-10-07", "2026-09-01", "2026-10-06"],
  [676, "2026科技論壇 AI Agent新變局", "活動已結束", "免費", "2026-10-14", "2026-10-14", "2026-09-07", "2026-10-13"],
  [675, "【測試】測試活動", "活動已結束", "免費", "2026-08-01", "2026-08-31", "2026-08-01", "2026-08-31"],
  [674, "Dr. Mario García 演講：手機與AI如何改變我們說故事的方式", "活動已結束", "免費", "2026-09-09", "2026-09-09", "2026-08-10", "2026-09-08"],
  [673, "2026金融共好論壇", "活動已結束", "免費", "2026-07-22", "2026-07-22", "2026-06-05", "2026-07-21"],
  [672, "金融競爭力論壇 前瞻亞資中心2.0", "活動已結束", "免費", "2026-07-01", "2026-07-01", "2026-05-27", "2026-06-30"],
  [671, "2026投資大趨勢論壇 解碼ETF主流趨勢", "活動已結束", "免費", "2026-06-18", "2026-06-18", "2026-05-18", "2026-06-17"],
];

const events = rawEvents.map(([id, name, status, type, eventStart, eventEnd, signupStart, signupEnd]) => ({ id, name: name.replace('創新新策略', '創富新策略').replace('驟勢2027', '馭勢2027').replace('Agent新變局', 'Agent新賽局'), status, type, eventStart, eventEnd, signupStart, signupEnd }));

const menuRoutes = ['activities','registrations','batch-export','paid','reports','admin/units','system','admin/staff','qrcodescan','usage-statement'];
const submenus = {paid:['merchandise','sales','sales/report'],system:['admin/cross-platforms','admin/roles','admin/programs']};
function Sidebar({ collapsed, route, navigate }) {
  const [expanded,setExpanded]=useState({paid:submenus.paid.includes(route),system:submenus.system.includes(route)});
  useEffect(()=>{if(submenus.system.includes(route))setExpanded(previous=>({...previous,system:true}));if(submenus.paid.includes(route))setExpanded(previous=>({...previous,paid:true}));},[route]);
  return <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
    <div className="brand">{collapsed ? "活動" : "活動報名管理平台"}</div>
    <nav aria-label="後台功能選單">
      {navItems.map(([label, Icon, active, expandable], index) => <div key={label}><button type="button" className={`nav-item ${(route===menuRoutes[index] || (submenus[menuRoutes[index]] || []).includes(route)) ? "active" : ""}`} onClick={() => expandable ? setExpanded({...expanded,[menuRoutes[index]]:!expanded[menuRoutes[index]]}) : navigate(menuRoutes[index])} title={collapsed ? label : undefined} aria-expanded={expandable ? expanded[menuRoutes[index]] : undefined}>
        <Icon />
        {!collapsed && <span>{label}</span>}
        {!collapsed && expandable && <DownOutlined className="nav-chevron" />}
      </button>{expandable && expanded[menuRoutes[index]] && <div className="submenu">{submenus[menuRoutes[index]].map(r=><button key={r} className={route===r?'active':''} onClick={()=>navigate(r)}>{sections[r]}</button>)}</div>}</div>)}
    </nav>
  </aside>;
}

function StatusBadge({ status }) {
  const tone = status === "報名中" ? "open" : status === "未開放報名" ? "pending" : "ended";
  return <span className={`status-badge ${tone}`}>{status}</span>;
}

export function App() {
  const readRoute=()=>{const value=location.hash.replace(/^#\/?/,'');return value==='admin/sms'?'admin/cross-platforms':value||'activities';};
  const [route,setRoute]=useState(readRoute);
  useEffect(()=>{const sync=()=>{if(location.hash.replace(/^#\/?/,'')==='admin/sms')history.replaceState(null,'','#/admin/cross-platforms');setRoute(readRoute());};sync();window.addEventListener('hashchange',sync);return()=>window.removeEventListener('hashchange',sync);},[]);
  const navigate=r=>{location.hash='/'+r;setRoute(r);window.scrollTo(0,0);};
  const [activityData,setActivityData]=useState(()=>{try{return JSON.parse(localStorage.getItem('demo:activities'))||events;}catch{return events;}});
  const title=route.startsWith('registrations/') ? <><a className="breadcrumb-link" href="#/registrations">名單與報到管理</a><span className="breadcrumb-divider">/</span><a className="breadcrumb-link" href={`#/registrations/${route.split('/')[1]}`}>{activityData.find(event=>event.id===Number(route.split('/')[1]))?.name || '找不到活動'}</a>{route.endsWith('/new')&&<><span className="breadcrumb-divider">/</span>新增報名者</>}{route.endsWith('/review')&&<><span className="breadcrumb-divider">/</span>審核列表</>}</> : route.startsWith('merchandise/') ? <><a className="breadcrumb-link" href="#/merchandise">商品管理</a><span className="breadcrumb-divider">/</span>{activityData.find(event=>event.id===Number(route.split('/')[1]))?.name || '找不到活動'}</> : route.startsWith('sales/')&&route!=='sales/report' ? <><a className="breadcrumb-link" href="#/sales">銷售紀錄</a><span className="breadcrumb-divider">/</span>{activityData.find(event=>event.id===Number(route.split('/')[1]))?.name || '找不到活動'}</> : route.startsWith('reports/') ? <><a className="breadcrumb-link" href="#/reports">活動成效統計</a><span className="breadcrumb-divider">/</span>{activityData.find(event=>event.id===Number(route.split('/')[1]))?.name || '找不到活動'}</> : route.startsWith('admin/staff/') ? <><a className="breadcrumb-link" href="#/admin/staff">使用者管理</a><span className="breadcrumb-divider">/</span>{route==='admin/staff/new'?'新增使用者':'帳號詳細資料'}</> : route==='qrcodescan' ? 'QR code 報到' : route.startsWith('activities/') ? <><a className="breadcrumb-link" href="#/activities">活動管理</a><span className="breadcrumb-divider">/</span>{route==='activities/new'||/^activities\/\d+\/setup$/.test(route)?'新增活動':route.endsWith('/form')?'報名表設定':route.endsWith('/publish')?'發布設定':'編輯活動'}</> : sections[route] || sections[route.split('/')[0]] || '活動管理';
  const [collapsed, setCollapsed] = useState(false);
  const [draft, setDraft] = useState("");
  const [keyword, setKeyword] = useState("");
  const [status, setStatus] = useState("all");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [notice, setNotice] = useState("");
  const noticeTimer = useRef();

  const filtered = useMemo(() => activityData.filter((event) => {
    const textMatch = !keyword || event.name.toLowerCase().includes(keyword.toLowerCase()) || String(event.id).includes(keyword);
    return textMatch && (status === "all" || event.status === status) && (!startDate || String(event.eventStart).slice(0,10) >= startDate) && (!endDate || String(event.eventEnd).slice(0,10) <= endDate);
  }), [activityData, keyword, status, startDate, endDate]);

  const notify = (message) => {
    setNotice(message);
    window.clearTimeout(noticeTimer.current);
    noticeTimer.current = window.setTimeout(() => setNotice(""), 2200);
  };

  const search = (e) => { e.preventDefault(); setKeyword(draft.trim()); setPage(1); };
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const currentPage = Math.min(page, pageCount);
  const visibleEvents = filtered.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return <div className={`app-shell ${collapsed ? "sidebar-collapsed" : ""}`}>
    <Sidebar collapsed={collapsed} route={route} navigate={navigate} />
    <div className="main-shell">
      <header className="topbar">
        <div className="topbar-left"><button className="icon-button" type="button" onClick={() => setCollapsed(!collapsed)} aria-label="切換側邊欄">{collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}</button>{route!=='usage-statement' && <span>{(route==='merchandise'||route.startsWith('merchandise/')||route==='sales'||route.startsWith('sales/'))&&<>付費管理 <span className="breadcrumb-divider">/</span> </>}{title}</span>}</div>
        <div className="account"><span>charlie.chen@gmail.com</span><button type="button" className="logout-button" onClick={() => notify("這是 Demo，尚未連接登出功能")}><LogoutOutlined /> <span>登出</span></button></div>
      </header>
      <main className={`content ${route==='usage-statement' ? 'usage-content' : ''}`}>
        {route==='activities/new' ? <ActivityCreate key={route} events={activityData} notify={notify} navigate={navigate} save={data=>{const id=Math.max(0,...activityData.map(e=>Number(e.id)||0))+1;const next=[{...data,id},...activityData];setActivityData(next);try{localStorage.setItem('demo:activities',JSON.stringify(next));}catch{}return id;}} /> : route.startsWith('activities/') ? <ActivityEdit key={route.split('/')[1]} route={route} events={activityData} notify={notify} navigate={navigate} persist={data=>{setActivityData(previous=>{const next=previous.map(e=>e.id===data.id?{...e,...data}:e);try{localStorage.setItem('demo:activities',JSON.stringify(next));}catch{}return next;});}} /> : route!=='activities' ? <OtherPages route={route} events={activityData} navigate={navigate} notify={notify} /> : <>
        <div className="page-heading"><h1>活動管理</h1><button className="primary-button add-button" type="button" onClick={() => navigate('activities/new')}>新增活動</button></div>
        <form className="filter-panel" onSubmit={search}>
          <input className="search-input" value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="搜尋活動名稱..." aria-label="搜尋活動名稱" />
          <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} aria-label="活動狀態"><option value="all">狀態：全部</option><option>報名中</option><option>未開放報名</option><option>活動已結束</option></select>
          <div className="date-range"><CalendarOutlined /><label><span>{startDate || '活動開始日'}</span><input aria-label="活動開始日" type="date" value={startDate} onChange={(e) => { setStartDate(e.target.value); setPage(1); }} /></label><span className="range-mark">～</span><label><span>{endDate || '活動結束日'}</span><input aria-label="活動結束日" type="date" value={endDate} onChange={(e) => { setEndDate(e.target.value); setPage(1); }} /></label></div>
          <button className="primary-button search-button" type="submit">搜尋</button>
        </form>
        <section className="table-card" aria-label="活動清單">
          <div className="table-scroll"><table><thead><tr><th>活動狀態</th><th>活動ID</th><th>活動名稱</th><th>活動類型</th><th>活動日期</th><th>報名時間</th><th>操作</th></tr></thead>
          <tbody>{visibleEvents.map((event) => <tr key={event.id}>
            <td><StatusBadge status={event.status} /></td><td>{event.id}</td><td className="event-name">{event.name}</td>
            <td><span className={`type-badge ${event.type === "付費" ? "paid" : ""}`}>{event.type}</span></td>
            <td className="nowrap">{event.eventStart} ~ {event.eventEnd}</td><td className="nowrap">{event.signupStart} ~ {event.signupEnd}</td>
            <td className="actions"><button type="button" className="primary-button compact" onClick={() => navigate(`activities/${event.id}/edit`)}>查看編輯</button><button type="button" className="secondary-button compact" onClick={() => navigate(`registrations/${event.id}`)}>名單管理</button></td>
          </tr>)}{!filtered.length && <tr><td colSpan="7" className="empty-state">找不到符合條件的活動</td></tr>}</tbody></table></div>
          <div className="table-footer"><div>第 {filtered.length ? (currentPage - 1) * pageSize + 1 : 0} 到第 {Math.min(currentPage * pageSize, filtered.length)} 項記錄，總共 {filtered.length} 項記錄&nbsp; 每頁顯示 <select value={pageSize} onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }} aria-label="每頁顯示筆數"><option>10</option><option>20</option><option>50</option><option>100</option></select> 項記錄</div>
          <div className="pagination" aria-label="分頁"><button aria-label="上一頁" type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}><LeftOutlined /></button>{Array.from({ length: pageCount }, (_, i) => i + 1).map((n) => <button type="button" className={currentPage === n ? "active" : ""} onClick={() => setPage(n)} key={n}>{n}</button>)}<button aria-label="下一頁" type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}><RightOutlined /></button><span className="jump-label">前往</span><input type="number" min="1" max={pageCount} value={currentPage} onChange={(e) => setPage(Math.max(1, Math.min(pageCount, Number(e.target.value) || 1)))} aria-label="前往頁碼" /><span>頁</span></div></div>
        </section>
        </>}
      </main>
    </div>
    {notice && <div className="toast" role="status">{notice}</div>}
  </div>;
}
