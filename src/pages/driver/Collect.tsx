/** D-03 บันทึกรับเงินงวดที่ 2 */
import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { channelLabel, collectPayment } from '../../api/mockApi';
import { Icon } from '../../components/Icon';
import { Alert } from '../../components/ui';
import { MTop, PhoneScreen } from '../../layouts/PhoneFrame';
import { fmt } from '../../lib/format';
import { J, toast, useApp } from '../../store';
import type { PayChannel } from '../../types';
import { FailSheet } from './Jobs';

export default function Collect() {
  const s = useApp();
  const nav = useNavigate();
  const { job = 'J1' } = useParams();
  const j = J(job), c = s.db.customers[j.cust];
  const [ch, setCh] = useState<PayChannel>('cash');
  const [recv, setRecv] = useState('');
  const [slip, setSlip] = useState(false);
  const [chqPhoto, setChqPhoto] = useState(false);
  const [chq, setChq] = useState('');
  const [err, setErr] = useState('');
  const [done, setDone] = useState<string | null>(null);
  const [fail, setFail] = useState(false);
  const v = recv === '' ? null : +recv, short = v != null && v < j.collect;

  const save = () => {
    if (recv === '') return setErr('กรุณากรอกยอดรับจริง');
    if (short) return;
    if (ch === 'transfer' && !slip) return setErr('กรุณาถ่ายรูปสลิป');
    if (ch === 'cheque' && (!chqPhoto || !chq)) return setErr('กรุณาถ่ายรูปเช็คและกรอกเลขที่เช็ค');
    setDone(collectPayment(j.id, ch, +recv));
  };

  if (done)
    return (
      <PhoneScreen top={<MTop title="บันทึกรับเงินสำเร็จ" sub={j.order} />}>
        <div className="m-card center"><div className="ok-ic"><Icon n="tick" s={40} /></div><h3 style={{ fontSize: 20 }}>บันทึกรับเงินงวดที่ 2 แล้ว</h3>
          <div className="big-amt">{fmt(j.collect)}</div><div className="hint">บาท · {channelLabel[ch]}</div>
          <dl className="kv mt12" style={{ textAlign: 'left' }}><dt>เอกสารที่ออก</dt><dd>{done === 'cheque' ? '– (ออกใบเสร็จเมื่อเช็คผ่านบัญชี)' : `${done} ใบเสร็จรับเงิน`}</dd><dt>อ้างอิง</dt><dd>{j.inv}</dd><dt>ลูกค้า</dt><dd>{c.name}</dd></dl></div>
        <div className="stack">
          <button className="btn lg block" onClick={() => toast(`ส่ง PDF ทางอีเมลถึง ${c.email} แล้ว`)}><Icon n="mail" />ส่ง PDF ทางอีเมล</button>
          <button className="btn lg block" onClick={() => toast('คัดลอกลิงก์แล้ว · เปิดแชร์ LINE')}><Icon n="link" />คัดลอกลิงก์ / แชร์ LINE</button>
          <Alert k="info">ต้นฉบับจะส่งทางไปรษณีย์ภายใน 2 วันทำการ</Alert>
          <button className="btn pri lg block" onClick={() => nav(`/m/deliver/${j.id}`)}>ไปต่อ: ยืนยันส่งมอบ <Icon n="chevR" /></button>
        </div>
      </PhoneScreen>
    );

  return (
    <PhoneScreen top={<MTop title="เก็บเงินงวดที่ 2" sub={`${j.dn} · ${j.round}`} back="/m/jobs" />}
      overlay={fail && <FailSheet jobId={j.id} preset="ลูกค้าไม่ชำระงวดที่ 2" onClose={() => setFail(false)} />}>
      <div className="m-card center"><div className="hint">ยอดที่ต้องเก็บ</div><div className="big-amt">{fmt(j.collect)}</div><div className="hint">บาท · ใบแจ้งหนี้ {j.inv}</div><div className="b mt8" style={{ fontSize: 15 }}>{c.name}</div></div>
      <div className="m-card"><h3>ช่องทาง</h3>
        <div className="m-chip" role="radiogroup">{(['cash', 'transfer', 'cheque'] as PayChannel[]).map((k) => <button key={k} role="radio" aria-checked={ch === k} className={ch === k ? 'on' : ''} onClick={() => { setCh(k); setErr(''); }}>{channelLabel[k]}</button>)}</div>
        {ch === 'transfer' && <button type="button" className={`photo mt12 ${slip ? 'has' : ''}`} style={{ aspectRatio: 'auto', height: 96, width: '100%' }} onClick={() => setSlip(true)}>{slip ? 'รูปสลิป ✓' : <><Icon n="camera" s={24} /><br />ถ่ายรูปสลิป</>}</button>}
        {ch === 'cheque' && (
          <>
            <button type="button" className={`photo mt12 ${chqPhoto ? 'has' : ''}`} style={{ aspectRatio: 'auto', height: 96, width: '100%' }} onClick={() => setChqPhoto(true)}>{chqPhoto ? 'รูปเช็ค ✓' : <><Icon n="camera" s={24} /><br />ถ่ายรูปเช็ค</>}</button>
            <div className="f mt12"><label className="req" htmlFor="chq">เลขที่เช็ค</label><input id="chq" className="in" inputMode="numeric" value={chq} onChange={(e) => setChq(e.target.value)} /></div>
          </>
        )}
      </div>
      <div className="m-card">
        <div className="f"><label className="req" htmlFor="d3r">ยอดรับจริง (บาท)</label>
          <input id="d3r" className="in num b" style={{ fontSize: 22, height: 56 }} inputMode="decimal" type="number" step="0.01" placeholder={fmt(j.collect)} value={recv} onChange={(e) => { setRecv(e.target.value); setErr(''); }} /></div>
        {short && <div className="mt12"><Alert k="err"><b>ยอดไม่ครบ ห้ามส่งมอบสินค้ารอบนี้</b><br />ขาดอีก {fmt(j.collect - v!)} บาท</Alert></div>}
        {err && <div className="err-t mt8" role="alert">{err}</div>}
      </div>
      {short ? <button className="btn danger lg block" onClick={() => setFail(true)}>บันทึก "ส่งไม่สำเร็จ"</button>
        : <button className="btn pri lg block" onClick={save}>บันทึกรับเงิน</button>}
    </PhoneScreen>
  );
}
