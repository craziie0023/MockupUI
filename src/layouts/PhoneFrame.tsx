/** กรอบมือถือสำหรับฝ่ายจัดส่ง (D) + แถบเมนูด้านล่าง + แถบไม่มีสัญญาณ (D-06) */
import type { ReactNode } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Empty } from '../components/ui';
import { resetJobs } from '../api/mockApi';
import { fmt, nowT } from '../lib/format';
import { codeFromPath, SCREENS } from '../lib/screens';
import { commit, state, toast, useApp } from '../store';

export function MTop({ title, sub, back }: { title: string; sub?: string; back?: string }) {
  const nav = useNavigate();
  const code = codeFromPath(useLocation().pathname);
  return (
    <div className="m-top">
      {back && <button className="m-back" aria-label="ย้อนกลับ" onClick={() => nav(back)}><Icon n="chevL" s={22} /></button>}
      <div><h2>{title}</h2>{sub && <small>{sub}</small>}</div><span className="sp" /><span className="code">{code}</span>
    </div>
  );
}

/** หน้ามือถือแต่ละหน้าห่อเนื้อหาด้วยคอมโพเนนต์นี้ */
export function PhoneScreen({ top, children, sum = true, nav = true, overlay }: { top: ReactNode; children: ReactNode; sum?: boolean; nav?: boolean; overlay?: ReactNode }) {
  const s = useApp();
  const go = useNavigate();
  const code = codeFromPath(useLocation().pathname);
  const mine = s.db.cash.filter((c) => c.emp === 'สมศักดิ์ ส่งไว' && c.st === 'pending');
  const tab = code === 'D-05' ? 1 : code === 'A-03' ? 2 : 0;
  return (
    <>
      {top}
      <div className="m-scroll">{children}</div>
      {sum && (
        <div className="m-sum" onClick={() => go('/m/cash')}>
          <span>เงินสดรอนำส่ง{mine.some((c) => c.old) && <span className="red b"> · ค้างเกิน 1 วันทำการ</span>}</span>
          <b>{fmt(mine.reduce((a, c) => a + c.amt, 0))} บาท</b>
        </div>
      )}
      {nav && (
        <nav className="m-nav">
          {([['/m/jobs', 'truck', 'งานวันนี้'], ['/m/cash', 'cash', 'เงินสดของฉัน'], ['/me', 'user', 'ข้อมูลของฉัน']] as const).map(([to, i, l], k) => (
            <a key={to} className={k === tab ? 'on' : ''} onClick={() => go(to)}><Icon n={i} s={22} />{l}</a>
          ))}
        </nav>
      )}
      {overlay}
    </>
  );
}

export function PhoneShell() {
  const s = useApp();
  const nav = useNavigate();
  const code = codeFromPath(useLocation().pathname);
  const denied = s.role !== 'driver' || !(code[0] === 'D' || code === 'A-03');
  const soon = !denied && (code === 'D-04' || code === 'A-03');
  return (
    <div className="stage">
      <div className={`phone ${s.device === 'm360' ? 'w360' : ''}`}>
        <div className="m-status"><span>{nowT()}</span><span>{s.offline ? 'ไม่มีสัญญาณ' : '4G'} · 82%</span></div>
        {s.offline && <div className="offline"><Icon n="wifi" s={14} /> ไม่มีสัญญาณ – บันทึกภายหลังได้ภายในวันนี้ โดยระบุเวลาที่เกิดขึ้นจริง</div>}
        {denied || soon ? (
          <PhoneScreen top={<MTop title={denied ? 'ไม่มีสิทธิ์เข้าถึง' : SCREENS[code].t} back="/m/jobs" />} sum={false}>
            {denied
              ? <Empty icon="lock" title="คุณไม่มีสิทธิ์เข้าหน้านี้" tone="err"><p>หน้ามือถือกลุ่ม D ใช้ได้เฉพาะฝ่ายจัดส่ง</p></Empty>
              : <Empty icon="clock" title="หน้านี้อยู่ในรอบถัดไป"><p>{code} {SCREENS[code].t}</p></Empty>}
            <button className="btn pri lg block" onClick={() => nav('/m/jobs')}>กลับไปคิวงาน</button>
          </PhoneScreen>
        ) : <Outlet />}
      </div>
      <div className="demo">
        <h4>ตัวช่วย Mockup (ไม่อยู่ในระบบจริง)</h4>
        <div className="stack">
          <label className="chk"><input type="checkbox" checked={s.offline} onChange={(e) => { state.offline = e.target.checked; commit(); }} /> จำลองไม่มีอินเทอร์เน็ต (D-06)</label>
          <button className="btn sm block" onClick={() => { resetJobs(); toast('รีเซ็ตคิวงานแล้ว'); nav('/m/jobs'); }}>รีเซ็ตคิวงานวันนี้</button>
          <button className="btn sm block" onClick={() => { state.jobsEmpty = !state.jobsEmpty; commit(); nav('/m/jobs'); }}>{s.jobsEmpty ? 'แสดงงานตามปกติ' : 'ดูหน้า "ไม่มีงานวันนี้"'}</button>
          <div className="hint" style={{ color: '#92400E' }}>คิวงานนี้แสดงรอบที่ 2 ของ SO-256911-0001 ซึ่งยังไม่เกิดขึ้นจริง (ข้อ 9.6 ลำดับที่ 5)</div>
        </div>
      </div>
    </div>
  );
}
