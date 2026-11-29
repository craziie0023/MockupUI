/** C-03 รับสินค้าเข้าคลัง (ไม่มีการอ้างอิงใบสั่งซื้อ — OI-12) */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { receiveGoods, type ReceiveLine } from '../../api/mockApi';
import { Icon } from '../../components/Icon';
import { Alert, Card, Field, PageHeader } from '../../components/ui';
import { fmt } from '../../lib/format';
import { toast, useApp } from '../../store';

const initLines = (): ReceiveLine[] => [{ p: 'P-001', q: '20', dmg: '0', cost: '68.50' }, { p: 'P-005', q: '30', dmg: '1', cost: '54.00' }];
const BACKDATE_LIMIT = '2026-11-18'; // เกิน 3 วันทำการก่อนวันที่ 22 พ.ย. 2569

export default function Receiving() {
  const s = useApp();
  const nav = useNavigate();
  const [vendor, setVendor] = useState('V-001');
  const [ref, setRef] = useState('INV-TS6911-0457');
  const [date, setDate] = useState('2026-11-22');
  const [lines, setLines] = useState<ReceiveLine[]>(initLines);
  const [err, setErr] = useState('');
  const [saved, setSaved] = useState<{ no: string; back: boolean; good: number; bad: number } | null>(null);
  const good = lines.reduce((a, l) => a + Math.max(0, (+l.q || 0) - (+l.dmg || 0)), 0);
  const bad = lines.reduce((a, l) => a + (+l.dmg || 0), 0);
  const val = lines.reduce((a, l) => a + (+l.q || 0) * (+l.cost || 0), 0);
  const back = date < BACKDATE_LIMIT;
  const setLine = (i: number, patch: Partial<ReceiveLine>) => setLines(lines.map((l, k) => (k === i ? { ...l, ...patch } : l)));
  const reset = () => { setSaved(null); setLines(initLines()); setErr(''); };

  const save = () => {
    if (!ref.trim()) return setErr('กรุณากรอกเลขที่ใบส่งของหรือใบกำกับภาษีของผู้ขาย');
    if (!lines.length || lines.some((l) => !(+l.q > 0))) return setErr('จำนวนรับต้องมากกว่า 0 ทุกรายการ');
    if (lines.some((l) => +l.dmg > +l.q)) return setErr('จำนวนชำรุดต้องไม่เกินจำนวนรับ');
    const r = receiveGoods(lines);
    setSaved({ ...r, good, bad }); setErr('');
    toast(back ? 'บันทึกแล้ว · ส่งขออนุมัติบันทึกย้อนหลังไปที่ E-02' : `บันทึกรับสินค้า ${r.no} แล้ว`);
  };

  if (saved)
    return (
      <>
        <PageHeader code="C-03" title="รับสินค้าเข้าคลัง" />
        <div className="card" style={{ maxWidth: 760 }}><div className="card-b">
          <div className="center"><div className="ok-ic"><Icon n="tick" s={36} /></div><h2 style={{ margin: 0 }}>บันทึกรับสินค้า {saved.no} เรียบร้อย</h2>
            <p className="hint">{s.db.vendors.find((v) => v.id === vendor)!.name} · เอกสารผู้ขาย {ref} · เข้าคลังหลัก {saved.good} แพ็ค · คลังชำรุด {saved.bad} แพ็ค</p></div>
          {saved.back && <Alert k="warn"><b>มี 1 ออเดอร์รอสินค้านี้ (ค้างส่ง 2 แพ็ค)</b><br />P-001 ปากกาลูกลื่นสีน้ำเงิน · SO-256911-0001 บริษัท ตัวอย่างการพิมพ์ จำกัด</Alert>}
          <div className="row mt12"><span className="sp" />
            <button className={`btn ${saved.back ? '' : 'pri'}`} onClick={reset}>รับสินค้ารายการใหม่</button>
            {saved.back && <button className="btn pri" onClick={() => nav('/allocation')}><Icon n="shuffle" s={16} />ไปจัดสรรสินค้า</button>}
          </div>
        </div></div>
      </>
    );

  return (
    <>
      <PageHeader code="C-03" title="รับสินค้าเข้าคลัง" sub="บันทึกสินค้าที่ผู้ขายส่งมา จำนวนชำรุดจะแยกเข้าคลังชำรุดอัตโนมัติ"
        actions={<button className="btn pri" onClick={save}><Icon n="tick" s={16} />บันทึกรับสินค้า</button>} />
      <div className="card mb12"><div className="card-b grid g3">
        <Field label="ผู้ขาย" req><div className="row" style={{ gap: 6 }}>
          <select className="in" value={vendor} onChange={(e) => setVendor(e.target.value)}>{s.db.vendors.map((v) => <option key={v.id} value={v.id}>{v.name}</option>)}</select>
          <button className="btn" style={{ flex: 'none' }} onClick={() => toast('เปิดฟอร์มเพิ่มผู้ขาย (C-04)')}><Icon n="plus" s={16} />เพิ่มผู้ขาย</button></div></Field>
        <Field label="เลขที่ใบส่งของ / ใบกำกับภาษีของผู้ขาย" req><input className="in" value={ref} onChange={(e) => setRef(e.target.value)} /></Field>
        <div className="f"><label className="req">วันที่รับ</label><input className="in" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          {back ? <div className="err-t">ย้อนหลังเกิน 3 วันทำการ ต้องรอเจ้าของอนุมัติ (E-02)</div> : <div className="hint">ถ้าย้อนหลังเกิน 3 วันทำการ ต้องขออนุมัติ</div>}</div>
      </div></div>
      <Card className="mb12" title="รายการสินค้าที่รับ" right={<span className="hint">ไม่มีการอ้างอิงใบสั่งซื้อ (ย้ายไประยะที่ 2 · OI-12)</span>} body={false}>
        <table className="t">
          <thead><tr><th>สินค้า</th><th className="num">จำนวนรับ (แพ็ค)</th><th className="num">จำนวนชำรุด (แพ็ค)</th><th className="num">เข้าคลังหลัก</th><th className="num">ราคาทุนต่อแพ็ค</th><th className="num">มูลค่า</th><th /></tr></thead>
          <tbody>{lines.map((l, i) => (
            <tr key={i}>
              <td style={{ minWidth: 260 }}><select className="in" value={l.p} onChange={(e) => setLine(i, { p: e.target.value })}>{s.db.products.map((p) => <option key={p.id} value={p.id}>{p.id} {p.name}</option>)}</select>
                {l.p === 'P-001' && <div className="hint" style={{ color: 'var(--warn)' }}>มีออเดอร์รอสินค้านี้</div>}</td>
              <td style={{ width: 120 }}><input className="in num" type="number" min={0} value={l.q} onChange={(e) => setLine(i, { q: e.target.value })} aria-label="จำนวนรับ" /></td>
              <td style={{ width: 120 }}><input className="in num" type="number" min={0} value={l.dmg} onChange={(e) => setLine(i, { dmg: e.target.value })} aria-label="จำนวนชำรุด" /></td>
              <td className="num b">{Math.max(0, (+l.q || 0) - (+l.dmg || 0))}</td>
              <td style={{ width: 130 }}><input className="in num" type="number" step="0.01" value={l.cost} onChange={(e) => setLine(i, { cost: e.target.value })} aria-label="ราคาทุนต่อแพ็ค" /></td>
              <td className="num">{fmt((+l.q || 0) * (+l.cost || 0))}</td>
              <td><button className="icon-btn" aria-label="ลบ" onClick={() => setLines(lines.filter((_, k) => k !== i))}><Icon n="trash" s={16} /></button></td>
            </tr>
          ))}</tbody>
        </table>
        <div className="card-b row between">
          <button className="btn sm" onClick={() => setLines([...lines, { p: 'P-002', q: '1', dmg: '0', cost: '38.00' }])}><Icon n="plus" s={16} />เพิ่มรายการ</button>
          <div>เข้าคลังหลัก <b>{good} แพ็ค</b> · คลังชำรุด <b>{bad} แพ็ค</b> · มูลค่ารับรวม <b className="num">{fmt(val)}</b> บาท</div>
        </div>
      </Card>
      {err && <Alert k="err">{err}</Alert>}
      <p className="hint">{s.role === 'owner' ? 'ต้นทุนเฉลี่ยของสินค้าจะคำนวณใหม่อัตโนมัติหลังบันทึก' : 'ราคาทุนใช้คำนวณต้นทุนเฉลี่ย ซึ่งเจ้าของเห็นคนเดียว'}</p>
    </>
  );
}
