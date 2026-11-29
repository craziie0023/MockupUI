/** แถบเครื่องมือ Mockup (ไม่อยู่ในระบบจริง): สลับตำแหน่ง เลือกหน้าจอ และขนาดจอ */
import { useLocation, useNavigate } from 'react-router-dom';
import { ROLES } from '../data/seed';
import { codeFromPath, GROUPS, SCREENS, STAR } from '../lib/screens';
import { commit, setRole, state, useApp, type Device, type ModalState } from '../store';
import type { Role } from '../types';
import { newPaymentDraft } from '../modals/PaymentModals';

const MODAL_CODE: Record<string, string> = { b04: 'B-04', b06: 'B-06', b07: 'B-07', b08: 'B-08', pdpa: 'A-01', timeout: 'A-08', quoteRev: 'B-03', discount: 'B-03', product: 'C-01', period: 'E-03' };

/** หน้าที่เปิดเป็น Modal/แผง หรือมีพารามิเตอร์ ต้องรู้ว่าจะไปหน้าไหนก่อน */
const JUMP: Record<string, { to: string; modal?: () => ModalState; notif?: boolean }> = {
  'A-06': { to: '/dashboard', notif: true },
  'B-04': { to: '/quotes/edit', modal: () => ({ type: 'b04', docNo: 'QT-256911-0006', cust: 'C-002' }) },
  'B-05': { to: '/orders/SO-256911-0001' },
  'B-06': { to: '/orders/SO-256911-0001', modal: () => ({ type: 'b06', draft: newPaymentDraft('SO-256911-0001', 1) }) },
  'B-07': { to: '/orders/SO-256911-0001', modal: () => ({ type: 'b07', oid: 'SO-256911-0001' }) },
  'B-08': { to: '/orders/SO-256911-0002', modal: () => ({ type: 'b08', draft: { ...newPaymentDraft('SO-256911-0002', 0), ch: 'transfer', slip: true } }) },
  'B-09': { to: '/docs/TX-256911-0001' },
  'C-02': { to: '/products/P-001/stock-card' },
  'C-09': { to: '/dispatch' },
  'D-02': { to: '/m/deliver/J2' },
  'D-03': { to: '/m/collect/J1' },
};

export function useJump() {
  const nav = useNavigate();
  return (code: string) => {
    const sc = SCREENS[code];
    state.modal = null; state.notifOpen = false;
    if (!sc.auth && !sc.r.includes(state.role)) state.role = sc.r[0];
    if (code[0] === 'D' && state.device === 'desktop') state.device = 'm390';
    const j = JUMP[code];
    nav(j ? j.to : sc.path!);
    if (j?.modal) state.modal = j.modal();
    if (j?.notif) state.notifOpen = true;
    commit();
  };
}

export function MockBar() {
  const s = useApp();
  const loc = useLocation();
  const nav = useNavigate();
  const jump = useJump();
  const code = s.modal ? MODAL_CODE[s.modal.type] : s.notifOpen ? 'A-06' : codeFromPath(loc.pathname);
  const sc = SCREENS[code];
  const mobile = sc.auth || code[0] === 'D' || s.role === 'driver';

  const changeRole = (r: Role) => {
    state.modal = null;
    setRole(r);
    if (r === 'driver') return nav('/m/jobs');
    if (sc.auth || code[0] === 'D' || !sc.r.includes(r)) nav('/dashboard');
  };
  const step = (d: number) => {
    let i = STAR.indexOf(code);
    if (i < 0) i = d > 0 ? -1 : 0;
    jump(STAR[(i + d + STAR.length) % STAR.length]);
  };
  const dev = (d: Device) => { state.device = d; commit(); };

  return (
    <div id="mk">
      <span className="tag">MOCKUP</span>
      <div className="grp"><span>ตำแหน่ง</span>
        {(Object.keys(ROLES) as Role[]).map((r) => (
          <button key={r} className={`pill ${s.role === r && !sc.auth ? 'on' : ''}`} onClick={() => changeRole(r)}>{ROLES[r].short}</button>
        ))}
      </div>
      <div className="grp"><span>ไปหน้า</span>
        <select value={code} onChange={(e) => jump(e.target.value)} aria-label="เลือกหน้าจอ">
          {Object.entries(GROUPS).map(([g, label]) => (
            <optgroup key={g} label={label}>
              {Object.keys(SCREENS).filter((k) => k[0] === g).map((k) => (
                <option key={k} value={k}>{k} {SCREENS[k].t} {SCREENS[k].star ? '⭐' : SCREENS[k].built ? '(บางส่วน)' : '(รอบถัดไป)'}</option>
              ))}
            </optgroup>
          ))}
        </select>
        <button className="pill" title="หน้า ⭐ ก่อนหน้า" onClick={() => step(-1)}>‹ ⭐</button>
        <button className="pill" title="หน้า ⭐ ถัดไป" onClick={() => step(1)}>⭐ ›</button>
      </div>
      {mobile && (
        <div className="grp"><span>ขนาดจอ</span>
          {sc.auth && <button className={`pill ${s.device === 'desktop' ? 'on' : ''}`} onClick={() => dev('desktop')}>Notebook</button>}
          <button className={`pill ${s.device === 'm390' ? 'on' : ''}`} onClick={() => dev('m390')}>มือถือ 390</button>
          <button className={`pill ${s.device === 'm360' ? 'on' : ''}`} onClick={() => dev('m360')}>มือถือ 360</button>
        </div>
      )}
      <div className="cur"><b>{code}</b>{sc.t}{sc.star ? ' ⭐' : ''}</div>
    </div>
  );
}
