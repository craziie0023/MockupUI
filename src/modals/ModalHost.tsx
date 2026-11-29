/** แสดง Modal ตาม state.modal + Modal เล็ก ๆ ที่ใช้หลายหน้า */
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Modal } from '../components/Modal';
import { Alert, Field, Seg } from '../components/ui';
import { COMPANY } from '../data/seed';
import { fmt } from '../lib/format';
import { closeModal, P, state, toast, useApp } from '../store';
import { CancelModal } from './CancelModal';
import { PaymentModal, TaxConfirmModal } from './PaymentModals';

/** B-04 ส่งเอกสารทางอีเมล */
function EmailModal({ docNo, cust }: { docNo: string; cust: string }) {
  const c = state.db.customers[cust];
  return (
    <Modal code="B-04" title="ส่งเอกสารทางอีเมล"
      footer={<>
        <button className="btn" onClick={() => { void navigator.clipboard?.writeText(`https://example.invalid/d/${docNo}`); toast('คัดลอกลิงก์ดาวน์โหลดแล้ว'); }}><Icon n="link" s={16} />คัดลอกลิงก์ดาวน์โหลด</button>
        <span className="sp" /><button className="btn" onClick={closeModal}>ยกเลิก</button>
        <button className="btn pri" onClick={() => { closeModal(); toast(`ส่งอีเมล ${docNo} ถึง ${c.email} แล้ว`); }}><Icon n="send" s={16} />ส่ง</button>
      </>}>
      <div className="fg">
        <Field label="ถึง" req hint="ค่าเริ่มต้นคืออีเมลรับเอกสารของลูกค้า"><input className="in" defaultValue={c.email} /></Field>
        <Field label="สำเนาถึง"><input className="in" placeholder="คั่นหลายอีเมลด้วยเครื่องหมาย ," /></Field>
        <Field label="หัวเรื่อง" req><input className="in" defaultValue={`${docNo.startsWith('QT') ? 'ใบเสนอราคา' : 'เอกสาร'} ${docNo} จาก ${COMPANY.name}`} /></Field>
        <Field label="ข้อความในอีเมล"><textarea className="in" rows={6} defaultValue={`เรียน ${c.name}\n\n${COMPANY.name}ขอส่งเอกสาร ${docNo} ตามไฟล์แนบ หากมีข้อสงสัยกรุณาติดต่อกลับได้ที่ ${COMPANY.tel}\n\nขอแสดงความนับถือ\nสมหญิง ใจดี ฝ่ายขาย`} /></Field>
        <Field label="ไฟล์แนบ"><div><span className="badge b-gray" style={{ lineHeight: '30px', padding: '0 12px' }}><Icon n="doc" s={14} /> {docNo}.pdf · 182 KB</span></div></Field>
      </div>
    </Modal>
  );
}

/** A-08 เตือนก่อนหมดเวลาใช้งาน (นับถอยหลังจริง) */
function TimeoutModal() {
  const nav = useNavigate();
  const [sec, setSec] = useState(60);
  useEffect(() => {
    const t = setInterval(() => setSec((x) => x - 1), 1000);
    return () => clearInterval(t);
  }, []);
  useEffect(() => { if (sec <= 0) { closeModal(); nav('/login'); toast('ออกจากระบบแล้ว เนื่องจากไม่มีการใช้งาน'); } }, [sec, nav]);
  return (
    <Modal code="A-08" title="ใกล้หมดเวลาใช้งาน" size="sm"
      footer={<><button className="btn" onClick={() => { closeModal(); nav('/login'); }}>ออกจากระบบ</button><span className="sp" /><button className="btn pri" onClick={closeModal}>ใช้งานต่อ</button></>}>
      <p className="center">ระบบจะออกจากระบบใน <b style={{ fontSize: 20 }} aria-live="polite">{sec}</b> วินาที<br />เนื่องจากไม่มีการใช้งาน 30 นาที</p>
    </Modal>
  );
}

/** C-01 ฟอร์มสินค้า (ต้นทุนเฉลี่ย: เจ้าของเห็นคนเดียว แก้ไขไม่ได้) */
function ProductModal({ id }: { id?: string }) {
  const s = useApp();
  const p = id ? P(id) : undefined, owner = s.role === 'owner';
  const [status, setStatus] = useState<'ขาย' | 'เลิกจำหน่าย'>(p?.status ?? 'ขาย');
  const cats = [...new Set(s.db.products.map((x) => x.cat))];
  return (
    <Modal code="C-01" title={id ? `แก้ไขสินค้า ${id}` : 'เพิ่มสินค้า'} size="lg"
      footer={<><span className="sp" /><button className="btn" onClick={closeModal}>ยกเลิก</button><button className="btn pri" onClick={() => { closeModal(); toast('บันทึกข้อมูลสินค้าแล้ว'); }}>บันทึก</button></>}>
      <div className="grid" style={{ gridTemplateColumns: '160px 1fr' }}>
        <button type="button" className="drop" style={{ height: 150 }}><Icon n="camera" s={28} /><br />รูปสินค้า<br /><span className="hint">คลิกเพื่ออัปโหลด</span></button>
        <div className="grid g2">
          <Field label="รหัสสินค้า" req><input className="in" defaultValue={p?.id ?? 'P-007'} readOnly={!!id} /></Field>
          <Field label="ชื่อสินค้า" req><input className="in" defaultValue={p?.name} /></Field>
          <Field label="หมวดหมู่" req><select className="in" defaultValue={p?.cat}>{cats.map((c) => <option key={c}>{c}</option>)}</select></Field>
          <Field label="รายละเอียดใน 1 แพ็ค" req hint="ใช้แสดงผลเท่านั้น ไม่ตัดสต็อกรายชิ้น"><input className="in" defaultValue={p?.per} placeholder="เช่น ปากกา 12 ด้าม" /></Field>
          <Field label="ราคาขายต่อแพ็ค (บาท)" req><input className="in num" type="number" step="0.01" defaultValue={p?.price} /></Field>
          <Field label="จุดสั่งซื้อ (แพ็ค)" req><input className="in num" type="number" defaultValue={p?.rop ?? 10} /></Field>
          {owner && <Field label={<>ต้นทุนเฉลี่ยต่อแพ็ค <Icon n="lock" s={13} /></>} hint="เจ้าของเห็นคนเดียว · ระบบคำนวณจากการรับสินค้า แก้ไขไม่ได้"><input className="in num" readOnly value={p ? fmt(p.cost) : 'คำนวณเมื่อรับสินค้า'} /></Field>}
          <Field label="สถานะการขาย"><Seg value={status} onChange={setStatus} options={[['ขาย', 'ขาย'], ['เลิกจำหน่าย', 'เลิกจำหน่าย']]} /></Field>
        </div>
      </div>
    </Modal>
  );
}

function PeriodModal({ name }: { name: string }) {
  const [reason, setReason] = useState('');
  return (
    <Modal code="E-03" title={`เปิดงวด ${name}`} size="sm"
      footer={<><button className="btn" onClick={closeModal}>ยกเลิก</button><span className="sp" />
        <button className="btn danger-solid" onClick={() => { if (!reason.trim()) return toast('กรุณากรอกเหตุผล', true); closeModal(); toast(`เปิดงวด ${name} แล้ว · บันทึกใน Audit Log`); }}>เปิดงวด</button></>}>
      <Alert k="warn">การเปิดงวดทำให้แก้ไขข้อมูลย้อนหลังได้ และอาจทำให้ยอดในเอกสารสรุปสต็อกที่พิมพ์ไปแล้วเปลี่ยน</Alert>
      <div className="mt12"><Field label="เหตุผล" req><textarea className="in" value={reason} onChange={(e) => setReason(e.target.value)} /></Field></div>
    </Modal>
  );
}

export function ModalHost() {
  const { modal: m } = useApp();
  if (!m) return null;
  switch (m.type) {
    case 'b04': return <EmailModal docNo={m.docNo} cust={m.cust} />;
    case 'b06': return <PaymentModal key={JSON.stringify(m.draft)} draft={m.draft} />;
    case 'b08': return <TaxConfirmModal draft={m.draft} />;
    case 'b07': return <CancelModal oid={m.oid} />;
    case 'timeout': return <TimeoutModal />;
    case 'product': return <ProductModal id={m.id} />;
    case 'period': return <PeriodModal name={m.name} />;
    case 'pdpa': return (
      <Modal code="A-01" title="ประกาศความเป็นส่วนตัว (PDPA)" footer={<><span className="sp" /><button className="btn pri" onClick={closeModal}>รับทราบ</button></>}>
        <p>โรงงานทรัพย์มั่งคั่งเก็บข้อมูลส่วนบุคคลของพนักงานและลูกค้า (ชื่อ อีเมล เบอร์โทร ที่อยู่ และประวัติการใช้งานระบบ) เพื่อใช้ในงานขาย การจัดส่ง และการออกเอกสารภาษีเท่านั้น</p>
        <p className="hint">ข้อความฉบับจริงจะได้รับจากผู้ว่าจ้าง (ข้อความนี้เป็นตัวอย่างใน Mockup)</p>
      </Modal>
    );
    case 'quoteRev': return (
      <Modal code="B-03" title="ใบเสนอราคา QT-256911-0006 ฉบับ R1 (ดูอย่างเดียว)" footer={<><span className="sp" /><button className="btn" onClick={closeModal}>ปิด</button></>}>
        <table className="t"><thead><tr><th>สินค้า</th><th className="num">จำนวน</th><th className="num">ราคา/แพ็ค</th><th className="num">จำนวนเงิน</th></tr></thead>
          <tbody><tr><td>P-003 กระดาษถ่ายเอกสาร A4 80 แกรม</td><td className="num">2 แพ็ค</td><td className="num">530.00</td><td className="num">1,060.00</td></tr>
            <tr><td>P-004 สมุดปกอ่อน 60 แผ่น</td><td className="num">5 แพ็ค</td><td className="num">180.00</td><td className="num">900.00</td></tr></tbody>
          <tfoot><tr><td colSpan={3}>ยอดรวมทั้งสิ้น (รวม VAT 7% · ไม่มีส่วนลด)</td><td className="num">2,097.20</td></tr></tfoot></table>
        <p className="hint">ฉบับเดิมเก็บไว้ดูย้อนหลังได้ แก้ไขไม่ได้</p>
      </Modal>
    );
    case 'discount': return (
      <Modal code="B-03" title="ต้องรอเจ้าของอนุมัติส่วนลด" size="sm"
        footer={<><button className="btn" onClick={closeModal}>กลับไปแก้ไข</button><span className="sp" /><button className="btn pri" onClick={() => { closeModal(); toast('ส่งคำขออนุมัติส่วนลดไปที่ E-02 แล้ว'); }}>ส่งขออนุมัติ</button></>}>
        <Alert k="warn">ส่วนลดรวม <b>{m.pct.toFixed(2)}%</b> เกินเกณฑ์ 10% จึงออกใบแจ้งหนี้ได้หลังเจ้าของอนุมัติ</Alert>
        <p className="hint">คำขอจะไปที่ "รายการรออนุมัติ" (E-02) และแจ้งเตือนเจ้าของ</p>
      </Modal>
    );
  }
}
