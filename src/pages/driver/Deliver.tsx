/** D-02 ยืนยันส่งมอบ (+ หน้าต่างยืนยัน และหน้าบันทึกสำเร็จของ D-06) */
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { confirmDelivery } from '../../api/mockApi';
import { Icon } from '../../components/Icon';
import { Alert } from '../../components/ui';
import { MTop, PhoneScreen } from '../../layouts/PhoneFrame';
import { nowT, TODAY } from '../../lib/format';
import { J, P, useApp } from '../../store';
import { FailSheet, TypeBadge } from './Jobs';

/** ช่องเซ็นชื่อบนจอ (Pointer events ใช้ได้ทั้งนิ้วและเมาส์) */
function SignaturePad({ onSigned, clearKey }: { onSigned: (ok: boolean) => void; clearKey: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [has, setHas] = useState(false);
  useEffect(() => {
    const cv = ref.current!;
    const dpr = window.devicePixelRatio || 1;
    cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    const ctx = cv.getContext('2d')!;
    ctx.scale(dpr, dpr); ctx.lineWidth = 2.4; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#0F172A';
    setHas(false); onSigned(false);
    let drawing = false;
    const pos = (e: PointerEvent) => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] as const; };
    cv.onpointerdown = (e) => { drawing = true; cv.setPointerCapture(e.pointerId); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y + 0.1); ctx.stroke(); };
    cv.onpointermove = (e) => { if (!drawing) return; const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); };
    cv.onpointerup = cv.onpointercancel = () => { if (!drawing) return; drawing = false; setHas(true); onSigned(true); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clearKey]);
  return <div className="sig mt8"><canvas ref={ref} aria-label="ช่องเซ็นชื่อผู้รับ" />{!has && <div className="ph">เซ็นชื่อในกรอบนี้</div>}</div>;
}

export default function Deliver() {
  const s = useApp();
  const nav = useNavigate();
  const { job = 'J2' } = useParams();
  const [sp] = useSearchParams();
  const demo = sp.get('demo');
  const j = J(job), c = s.db.customers[j.cust];
  const [qty, setQty] = useState(() => j.lines.map((l) => l.q));
  const [name, setName] = useState(demo ? 'คุณอนันต์' : '');
  const [signed, setSigned] = useState(!!demo);
  const [clearKey, setClearKey] = useState(0);
  const [photos, setPhotos] = useState(0);
  const [back, setBack] = useState(false);
  const [time, setTime] = useState(nowT());
  const [err, setErr] = useState('');
  const [confirm, setConfirm] = useState(demo === 'confirm');
  const [fail, setFail] = useState(false);
  const [done, setDone] = useState<string | null>(demo === 'done' ? '-' : null);
  const total = qty.reduce((a, b) => a + b, 0);

  if (done)
    return (
      <PhoneScreen top={<MTop title="ส่งมอบสำเร็จ" sub={j.dn} />}>
        <div className="m-card center"><div className="ok-ic"><Icon n="tick" s={40} /></div><h3 style={{ fontSize: 20 }}>ส่งมอบสำเร็จ</h3>
          <dl className="kv mt12" style={{ textAlign: 'left' }}><dt>ใบส่งสินค้า</dt><dd>{j.dn}</dd><dt>ลูกค้า</dt><dd>{c.name}</dd><dt>จำนวน</dt><dd>{total} แพ็ค</dd><dt>ผู้รับ</dt><dd>{name}</dd><dt>เวลา</dt><dd>{TODAY} {time}</dd>
            <dt>เอกสาร</dt><dd>{done === '-' ? 'ส่งชดเชย ไม่ออกใบกำกับภาษี' : `${done} ใบกำกับภาษี`}</dd></dl></div>
        <button className="btn pri lg block" onClick={() => nav('/m/jobs')}>กลับไปคิวงาน</button>
      </PhoneScreen>
    );

  if (j.collect && !j.paidDone)
    return (
      <PhoneScreen top={<MTop title="ยืนยันส่งมอบ" sub={j.dn} back="/m/jobs" />}>
        <div className="m-card"><Alert k="warn"><b>ต้องบันทึกรับเงินงวดที่ 2 ก่อนส่งมอบ</b><br />รอบนี้เป็นรอบสุดท้ายของเคสที่ 2</Alert>
          <button className="btn pri lg block mt12" onClick={() => nav(`/m/collect/${j.id}`)}>ไปบันทึกรับเงิน (D-03)</button></div>
      </PhoneScreen>
    );

  const tryConfirm = () => {
    if (!name.trim()) return setErr('กรุณากรอกชื่อผู้รับ');
    if (!signed) return setErr('กรุณาให้ผู้รับเซ็นชื่อ');
    if (total === 0) return setErr('จำนวนที่รับจริงเป็น 0 ให้กด "ส่งไม่สำเร็จ" แทน');
    setErr(''); setConfirm(true);
  };
  const overlay = confirm ? (
    <div className="p-ov"><div className="p-dialog" role="alertdialog" aria-label="ยืนยันส่งมอบ">
      <span className="code">D-06</span><h3 style={{ margin: '6px 0' }}>ยืนยันส่งมอบ {total} แพ็ค</h3>
      <p style={{ margin: '0 0 16px', color: 'var(--text-2)' }}>{j.collect ? 'ระบบจะออกใบกำกับภาษีทันทีและย้อนกลับไม่ได้' : `งานส่งชดเชย ${j.round.replace('ส่งชดเชย ', '')} · บันทึกแล้วย้อนกลับไม่ได้`}</p>
      <div className="grid g2" style={{ gap: 8 }}><button className="btn lg" onClick={() => setConfirm(false)}>ยกเลิก</button>
        <button className="btn pri lg" onClick={() => { setConfirm(false); setDone(confirmDelivery(j.id, total, name, time)); }}>ยืนยัน</button></div>
    </div></div>
  ) : fail ? <FailSheet jobId={j.id} onClose={() => setFail(false)} /> : null;

  return (
    <PhoneScreen top={<MTop title="ยืนยันส่งมอบ" sub={`${j.dn} · ${j.round}`} back="/m/jobs" />} overlay={overlay}>
      <div className="m-card"><div className="row between"><b>{c.name}</b><TypeBadge t={j.type} /></div>
        {j.paidDone && <div className="collected"><Icon n="check" s={16} /> เก็บเงินงวดที่ 2 แล้ว</div>}</div>
      <div className="m-card"><h3>สินค้าที่ลูกค้ารับจริง</h3>
        {j.lines.map((l, i) => (
          <div className="row between" style={{ padding: '6px 0' }} key={l.p}>
            <div><b>{P(l.p).name}</b><div className="hint">ตามใบส่งสินค้า {l.q} แพ็ค</div></div>
            <div className="step-q">
              <button aria-label="ลด" onClick={() => setQty(qty.map((x, k) => (k === i ? Math.max(0, x - 1) : x)))}>−</button>
              <span aria-live="polite">{qty[i]}</span>
              <button aria-label="เพิ่ม" onClick={() => setQty(qty.map((x, k) => (k === i ? Math.min(l.q, x + 1) : x)))}>+</button>
            </div>
          </div>
        ))}
        <div className="hint">ปรับลดได้หากลูกค้ารับไม่ครบ ยอดที่เหลือจะกลับเป็นยอดค้างส่ง</div>
        <button className="btn lg block mt12" style={{ color: 'var(--warn)', borderColor: '#FCD34D' }} onClick={() => nav('/m/claim')}><Icon n="alert" />มีสินค้าชำรุด</button>
      </div>
      <div className="m-card">
        <div className="f"><label className="req" htmlFor="d2n">ชื่อผู้รับ</label><input id="d2n" className="in" value={name} placeholder={`เช่น ${c.ships[j.ship].c}`} onChange={(e) => setName(e.target.value)} /></div>
        <div className="row between mt12"><span className="lbl req">ลายเซ็นผู้รับ</span><button className="btn sm ghost" onClick={() => setClearKey(clearKey + 1)}>ล้าง</button></div>
        <SignaturePad clearKey={clearKey} onSigned={setSigned} />
        <div className="lbl mt12 mb12">รูปถ่ายหลักฐาน (ไม่เกิน 3 รูป)</div>
        <div className="photos">{[0, 1, 2].map((i) => (
          <button type="button" key={i} className={`photo ${i < photos ? 'has' : ''}`} onClick={() => setPhotos(i < photos ? photos - 1 : Math.min(3, photos + 1))}>
            {i < photos ? `รูปที่ ${i + 1}` : <><Icon n="camera" s={22} /><br />ถ่ายรูป</>}
          </button>
        ))}</div>
        <div className="mt12">
          <div className="row between"><span className="lbl">เวลาส่งมอบ</span>{!back && <span className="b">{TODAY} {time} (อัตโนมัติ)</span>}</div>
          <label className="chk mt8"><input type="checkbox" checked={back} onChange={(e) => setBack(e.target.checked)} /> บันทึกย้อนหลัง (ระบุเวลาที่ส่งจริง)</label>
          {back && <input className="in mt8" type="time" value={time} onChange={(e) => setTime(e.target.value)} aria-label="เวลาที่ส่งจริง" />}
        </div>
        {err && <div className="err-t mt8" role="alert">{err}</div>}
      </div>
      <button className="btn pri lg block" onClick={tryConfirm}><Icon n="tick" />ยืนยันส่งมอบ</button>
      <div style={{ height: 20 }} />
      <button className="btn danger lg block" onClick={() => setFail(true)}>ส่งไม่สำเร็จ</button>
    </PhoneScreen>
  );
}
