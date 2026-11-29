/** D-01 คิวงานวันนี้ · D-05 เงินสดของฉัน · D-06 สถานะพิเศษบนมือถือ · แผง "ส่งไม่สำเร็จ" */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { failDelivery } from '../../api/mockApi';
import { Icon } from '../../components/Icon';
import { Alert, Badge, Empty, RadioCard } from '../../components/ui';
import { MTop, PhoneScreen } from '../../layouts/PhoneFrame';
import { fmt } from '../../lib/format';
import { commit, J, P, state, toast, useApp } from '../../store';
import type { Job } from '../../types';

export const TypeBadge = ({ t }: { t: Job['type'] }) => <Badge k={t === 'ส่งชดเชย' ? 'b-purple' : t === 'ส่งยอดค้าง' ? 'b-orange' : 'b-info'}>{t}</Badge>;

/** แผงด้านล่าง "ส่งไม่สำเร็จ" (กรณี E5, E7) */
export function FailSheet({ jobId, preset, onClose }: { jobId: string; preset?: string; onClose: () => void }) {
  const nav = useNavigate();
  const [reason, setReason] = useState(preset ?? '');
  const [err, setErr] = useState('');
  const reasons = ['ลูกค้าปฏิเสธ', 'ไม่มีผู้รับ', 'ลูกค้าไม่ชำระงวดที่ 2'];
  return (
    <div className="p-ov bottom" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="p-sheet" role="dialog" aria-label="บันทึกส่งไม่สำเร็จ">
        <h3 style={{ margin: '0 0 4px' }}>บันทึกส่งไม่สำเร็จ</h3>
        <p className="hint" style={{ margin: '0 0 12px' }}>{J(jobId).dn} · สินค้าจะนำกลับคลัง และยังจองไว้ให้ลูกค้าเดิม (C-09)</p>
        <div className="stack" role="radiogroup">{reasons.map((r) => <RadioCard key={r} on={reason === r} title={r} onClick={() => setReason(r)} />)}</div>
        <div className="f mt12"><label>หมายเหตุ</label><textarea className="in" rows={2} /></div>
        {err && <div className="err-t mt8">{err}</div>}
        <div className="grid g2 mt12" style={{ gap: 8 }}>
          <button className="btn lg" onClick={onClose}>ยกเลิก</button>
          <button className="btn danger-solid lg" onClick={() => { if (!reason) return setErr('กรุณาเลือกเหตุผล'); failDelivery(jobId, reason); toast('บันทึกส่งไม่สำเร็จแล้ว · นำสินค้ากลับคลัง'); nav('/m/jobs'); }}>บันทึก</button>
        </div>
      </div>
    </div>
  );
}

function JobCard({ j }: { j: Job }) {
  const s = useApp();
  const nav = useNavigate();
  const c = s.db.customers[j.cust], sh = c.ships[j.ship], qty = j.lines.reduce((a, l) => a + l.q, 0);
  const start = () => nav(j.collect && !j.paidDone ? `/m/collect/${j.id}` : `/m/deliver/${j.id}`);
  return (
    <div className={`m-card job ${j.st}`}>
      <div className="row between"><span className="hint">{j.dn} · {j.order}</span>
        {j.st === 'done' ? <Badge k="b-ok">สำเร็จ</Badge> : j.st === 'fail' ? <Badge k="b-err">ไม่สำเร็จ</Badge> : <Badge k="b-gray">ยังไม่ส่ง</Badge>}</div>
      <div className="j-name">{c.name}</div>
      <div className="j-line"><Icon n="pin" s={16} /><span>{sh.n} — {sh.addr}</span></div>
      <div className="j-line"><Icon n="user" s={16} /><span>{sh.c} · {sh.p}</span></div>
      <div className="row wrap mt8" style={{ gap: 6 }}><TypeBadge t={j.type} /><Badge k="b-gray">{qty} แพ็ค</Badge><span className="hint">{j.lines.map((l) => P(l.p).name).join(', ')}</span></div>
      {j.collect > 0 && (j.paidDone
        ? <div className="collected"><Icon n="check" s={16} /> เก็บเงินแล้ว {fmt(j.collect)} บาท</div>
        : <div className="collect"><Icon n="cash" s={20} /> เก็บเงิน {fmt(j.collect)} บาท</div>)}
      {j.st === 'fail' && <div className="hint red mt8">เหตุผล: {j.failReason}</div>}
      {j.st === 'todo' && (
        <>
          <div className="grid g2 mt12" style={{ gap: 8 }}>
            <button className="btn lg" onClick={() => toast(`เปิดแผนที่นำทางไป ${sh.n}`)}><Icon n="pin" />นำทาง</button>
            <a className="btn lg" href={`tel:${sh.p}`}><Icon n="phone" />โทร</a>
          </div>
          <button className="btn pri lg block mt8" onClick={start}>{j.collect && !j.paidDone ? 'เก็บเงินแล้วส่งมอบ' : 'ส่งมอบงานนี้'}</button>
        </>
      )}
    </div>
  );
}

export default function Jobs() {
  const s = useApp();
  const top = <MTop title="งานวันนี้" sub="อาทิตย์ 22 พ.ย. 2569 · สมศักดิ์ ส่งไว" />;
  if (s.jobsEmpty) return <PhoneScreen top={top}><div style={{ paddingTop: 60 }}><Empty icon="truck" title="วันนี้ยังไม่มีงานจัดส่ง"><p>เมื่อฝ่ายคลังจัดงานให้ งานจะแสดงที่หน้านี้</p></Empty></div></PhoneScreen>;
  const n = s.db.jobs.length, ok = s.db.jobs.filter((j) => j.st === 'done').length, left = s.db.jobs.filter((j) => j.st === 'todo').length;
  return (
    <PhoneScreen top={top}>
      <div className="m-prog"><div className="row between"><b>สำเร็จ {ok} / ทั้งหมด {n}</b><span className="hint">เหลือ {left} งาน</span></div><div className="bar"><i style={{ width: `${(ok / n) * 100}%` }} /></div></div>
      {s.db.jobs.map((j) => <JobCard key={j.id} j={j} />)}
    </PhoneScreen>
  );
}

export function MyCash() {
  const s = useApp();
  const all = s.db.cash.filter((c) => c.emp === 'สมศักดิ์ ส่งไว'), pend = all.filter((c) => c.st === 'pending');
  return (
    <PhoneScreen top={<MTop title="เงินสดของฉัน" sub="สมศักดิ์ ส่งไว" />} sum={false}>
      <div className="m-card center"><div className="hint">ยอดเงินสดรอนำส่งรวม</div><div className="big-amt">{fmt(pend.reduce((a, c) => a + c.amt, 0))}</div><div className="hint">บาท · {pend.length} รายการ</div></div>
      {pend.some((c) => c.old) && <div className="mb12"><Alert k="err"><b>มีรายการค้างนำส่งเกิน 1 วันทำการ</b><br />กรุณานำส่งเงินที่สำนักงานวันนี้</Alert></div>}
      {all.map((c) => (
        <div className="m-card" key={c.id}>
          <div className="row between"><b>{s.db.customers[c.cust].name}</b><b className="num">{fmt(c.amt)}</b></div>
          <div className="row between mt8"><span className="hint">{c.doc} · {c.time}</span>{c.st === 'pending' ? <Badge k={c.old ? 'b-err' : 'b-warn'}>รอนำส่ง</Badge> : <Badge k="b-ok">นำส่งแล้ว</Badge>}</div>
        </div>
      ))}
    </PhoneScreen>
  );
}

export function MobileStates() {
  const s = useApp();
  const nav = useNavigate();
  return (
    <PhoneScreen top={<MTop title="สถานะพิเศษบนมือถือ" />}>
      <div className="m-card"><h3>ตัวอย่างใน Mockup</h3><div className="stack">
        <button className="btn lg block" onClick={() => { state.offline = !state.offline; commit(); }}>{s.offline ? 'ปิด' : 'เปิด'}แถบ "ไม่มีสัญญาณ"</button>
        <button className="btn lg block" onClick={() => nav('/m/deliver/J2?demo=confirm')}>หน้าต่างยืนยันก่อนส่งมอบ</button>
        <button className="btn lg block" onClick={() => nav('/m/deliver/J2?demo=done')}>หน้าบันทึกสำเร็จ</button>
        <button className="btn lg block" onClick={() => { state.jobsEmpty = true; commit(); nav('/m/jobs'); }}>ไม่มีงานวันนี้</button>
      </div></div>
    </PhoneScreen>
  );
}
