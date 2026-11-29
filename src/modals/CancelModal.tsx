/** B-07 ยกเลิกเอกสาร / ใบลดหนี้ / คืนเงิน */
import { useState } from 'react';
import { getDetail, requestCancel, type CancelAction } from '../api/mockApi';
import { Modal } from '../components/Modal';
import { Alert, Field, RadioCard } from '../components/ui';
import { fmt, r2 } from '../lib/format';
import { closeModal, O, toast, useApp } from '../store';

export function CancelModal({ oid }: { oid: string }) {
  const s = useApp();
  const o = O(oid)!, d = getDetail(o), owner = s.role === 'owner';
  const firstTax = d.docs.find((x) => x.tax) ?? d.docs[0];
  const [doc, setDoc] = useState(firstTax.no);
  const [act, setAct] = useState<CancelAction>(firstTax.tax ? 'cn' : 'void');
  const [reason, setReason] = useState('');
  const [correct, setCorrect] = useState('');
  const [refund, setRefund] = useState(false);
  const [refAmt, setRefAmt] = useState('');
  const [err, setErr] = useState('');
  const x = d.docs.find((y) => y.no === doc)!, isTax = !!x.tax;
  const orig = x.before ?? 0, cor = correct === '' ? null : +correct;
  const diff = cor == null ? 0 : r2(orig - cor), vd = r2(diff * 0.07);

  const submit = () => {
    if (!reason.trim()) return setErr('กรุณากรอกเหตุผล');
    if (act === 'cn') {
      if (cor == null || cor < 0 || cor >= orig) return setErr('กรุณากรอกมูลค่าที่ถูกต้องให้น้อยกว่ามูลค่าเดิม');
      if (refund && !(+refAmt > 0)) return setErr('กรุณากรอกยอดคืนเงิน');
    }
    const msg = requestCancel(oid, doc, act, reason, cor ?? 0);
    closeModal(); toast(msg);
  };

  return (
    <Modal code="B-07" title={`ยกเลิกเอกสาร / ใบลดหนี้ / คืนเงิน · ${o.id}`} size="lg"
      footer={<><button className="btn" onClick={closeModal}>ปิด</button><span className="sp" /><button className="btn danger-solid" onClick={submit}>{owner ? 'ยืนยัน (อนุมัติอัตโนมัติ)' : 'ส่งขออนุมัติ'}</button></>}>
      <Field label="เอกสารที่เกี่ยวข้อง" req>
        <select className="in" value={doc} onChange={(e) => { const nx = d.docs.find((y) => y.no === e.target.value)!; setDoc(nx.no); setAct(nx.tax ? 'cn' : 'void'); setCorrect(''); }}>
          {d.docs.filter((y) => !y.no.startsWith('DN')).map((y) => <option key={y.no} value={y.no}>{y.no} · {y.t} · {y.date}{y.amt != null ? ` · ${fmt(y.amt)}` : ''}</option>)}
        </select>
      </Field>
      <div className="lbl mt12 mb12">การดำเนินการ</div>
      <div className="stack mb12" role="radiogroup">
        <RadioCard on={act === 'reissue'} disabled={!isTax} onClick={() => setAct('reissue')} title="1. ยกเลิกแล้วออกใบใหม่" sub="กรณีข้อมูลในใบกำกับภาษีผิด เช่น ชื่อ ที่อยู่ เลขผู้เสียภาษี" />
        <RadioCard on={act === 'cn'} disabled={!isTax} onClick={() => setAct('cn')} title="2. ออกใบลดหนี้" sub="ลดมูลค่า หรือคืนเงินให้ลูกค้า" />
        <RadioCard on={act === 'void'} disabled={isTax} onClick={() => setAct('void')} title="3. ยกเลิกเอกสารที่ไม่ใช่เอกสารภาษี" sub="เช่น ใบเสนอราคา ใบแจ้งหนี้" />
      </div>
      {act === 'reissue' && <div className="mb12"><Alert k="info">ระบบจะประทับลายน้ำ "ยกเลิก" บน {doc} และออกใบใหม่เลขที่ใหม่ โดยอ้างอิงใบเดิม · แก้ข้อมูลลูกค้าที่ B-01 ก่อนออกใบใหม่</Alert></div>}
      {act === 'cn' && isTax && (
        <>
          <div className="grid g2 mb12">
            <Field label="มูลค่าที่ถูกต้อง (ก่อน VAT)" req hint="ระบบคำนวณผลต่างและ VAT ให้อัตโนมัติ"><input className="in num" type="number" step="0.01" value={correct} onChange={(e) => setCorrect(e.target.value)} /></Field>
            <table className="t" style={{ border: '1px solid var(--border)' }}><tbody>
              <tr><td>มูลค่าตามใบกำกับภาษีเดิม ({x.no})</td><td className="num">{fmt(orig)}</td></tr>
              <tr><td>มูลค่าที่ถูกต้อง</td><td className="num">{cor == null ? <span className="muted">กรอกด้านซ้าย</span> : fmt(cor)}</td></tr>
              <tr><td>ผลต่าง</td><td className="num b">{fmt(diff)}</td></tr>
              <tr><td>VAT 7% ของผลต่าง</td><td className="num">{fmt(vd)}</td></tr>
            </tbody><tfoot><tr><td>รวมมูลค่าใบลดหนี้</td><td className="num">{fmt(diff + vd)}</td></tr></tfoot></table>
          </div>
          <label className="chk mb12"><input type="checkbox" checked={refund} onChange={(e) => setRefund(e.target.checked)} /> คืนเงินให้ลูกค้า</label>
          {refund && (
            <div className="grid g3 mb12">
              <Field label="ยอดคืน" req><input className="in num" type="number" step="0.01" value={refAmt} onChange={(e) => setRefAmt(e.target.value)} /></Field>
              <Field label="ช่องทาง" req><select className="in"><option>โอนเงิน</option><option>เงินสด</option></select></Field>
              <Field label="ธนาคารของลูกค้า"><input className="in" placeholder="เช่น ธ.กสิกรไทย" /></Field>
              <Field label="เลขที่บัญชี"><input className="in" /></Field>
              <Field label="ชื่อบัญชี" style={{ gridColumn: 'span 2' }}><input className="in" defaultValue={s.db.customers[o.cust].name} /></Field>
            </div>
          )}
        </>
      )}
      <Field label="เหตุผล" req><textarea className="in" placeholder="เช่น ลูกค้าแจ้งว่าได้รับสินค้าไม่ครบ / ชื่อบริษัทผิด" value={reason} onChange={(e) => setReason(e.target.value)} /></Field>
      {err && <div className="err-t mt8" role="alert">{err}</div>}
      <p className="hint">{owner ? 'คุณเป็นเจ้าของกิจการ ระบบจะอนุมัติรายการนี้ให้อัตโนมัติ' : 'รายการนี้จะส่งให้เจ้าของอนุมัติที่หน้า "รายการรออนุมัติ" (E-02)'}</p>
    </Modal>
  );
}
