/** เส้นทางของแอป (react-router) — หน้าที่ยังไม่ได้ทำจะแสดง "รอบถัดไป" ผ่าน AppShell */
import { HashRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { MockBar } from './components/MockBar';
import { Icon } from './components/Icon';
import { AppShell } from './layouts/AppShell';
import { PhoneShell } from './layouts/PhoneFrame';
import { ModalHost } from './modals/ModalHost';
import { SCREENS, IMPLEMENTED } from './lib/screens';
import { useApp } from './store';
import Login from './pages/auth/Login';
import Password from './pages/auth/Password';
import Dashboard from './pages/Dashboard';
import { LayoutGuide, Search, States } from './pages/Common';
import OrderList from './pages/sales/OrderList';
import QuoteEditor from './pages/sales/QuoteEditor';
import OrderDetail from './pages/sales/OrderDetail';
import TaxInvoice from './pages/sales/TaxInvoice';
import CashRecon from './pages/sales/CashRecon';
import Products from './pages/stock/Products';
import Receiving from './pages/stock/Receiving';
import MonthlyStock from './pages/stock/MonthlyStock';
import Jobs, { MobileStates, MyCash } from './pages/driver/Jobs';
import Collect from './pages/driver/Collect';
import Deliver from './pages/driver/Deliver';
import Reports from './pages/admin/Reports';
import Settings from './pages/admin/Settings';

/** ฝ่ายจัดส่ง (และเส้นทาง /m/*) ใช้กรอบมือถือ ตำแหน่งอื่นใช้โครงหน้า Notebook */
function RoleLayout() {
  const s = useApp();
  const { pathname } = useLocation();
  return s.role === 'driver' || pathname.startsWith('/m/') ? <PhoneShell /> : <AppShell />;
}

function Toasts() {
  const { toasts } = useApp();
  return <div id="toast" aria-live="polite">{toasts.slice(-3).map((t) => <div key={t.id} className="toast"><Icon n={t.err ? 'alert' : 'check'} /><span>{t.msg}</span></div>)}</div>;
}

const DESKTOP = [
  ['/layout', <LayoutGuide />], ['/dashboard', <Dashboard />], ['/search', <Search />], ['/states', <States />],
  ['/orders', <OrderList />], ['/quotes/edit', <QuoteEditor />], ['/orders/:id', <OrderDetail />], ['/docs/:no', <TaxInvoice />],
  ['/finance/cash', <CashRecon />], ['/products', <Products />], ['/receiving', <Receiving />], ['/reports/monthly-stock', <MonthlyStock />],
  ['/reports', <Reports />], ['/settings', <Settings />],
  ['/m/jobs', <Jobs />], ['/m/collect/:job', <Collect />], ['/m/deliver/:job', <Deliver />], ['/m/cash', <MyCash />], ['/m/states', <MobileStates />],
] as const;

export default function App() {
  const used = new Set<string>(DESKTOP.map(([p]) => p));
  // หน้าที่ยังไม่ได้ทำ: ให้มีเส้นทางไว้ก่อน AppShell/PhoneShell จะแสดงหน้า "รอบถัดไป" เอง
  const pending = Object.entries(SCREENS).filter(([c, s]) => s.path && !s.auth && !IMPLEMENTED.has(c) && !used.has(s.path));
  return (
    <HashRouter>
      <MockBar />
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/password" element={<Password />} />
        <Route element={<RoleLayout />}>
          {DESKTOP.map(([p, el]) => <Route key={p} path={p} element={el} />)}
          {pending.map(([c, s]) => <Route key={c} path={s.path} element={null} />)}
        </Route>
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
      <ModalHost />
      <Toasts />
    </HashRouter>
  );
}
