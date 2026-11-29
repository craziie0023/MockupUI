/** E-03 ตั้งค่าระบบ (เจ้าของเท่านั้น) */
import { useState, type ReactNode } from 'react';
import { Icon } from '../../components/Icon';
import { Alert, Badge, Field, PageHeader, RadioCard } from '../../components/ui';
import { COMPANY } from '../../data/seed';
import { openModal, toast } from '../../store';

const SECTIONS: [string, string][] = [['co', 'ข้อมูลบริษัท'], ['tax', 'ภาษี'], ['num', 'เลขที่เอกสาร'], ['biz', 'ค่าตั้งต้นทางธุรกิจ'], ['rule', 'กติกาการออกใบกำกับภาษี'], ['period', 'การปิดงวด'], ['mail', 'อีเมลผู้ส่งเอกสาร']];
const PREFIX: [string, string][] = [['ใบเสนอราคา', 'QT'], ['ออเดอร์', 'SO'], ['ใบแจ้งหนี้', 'IV'], ['ใบเสร็จรับเงิน/ใบกำกับภาษี', 'TX'], ['ใบเสร็จรับเงิน', 'RC'], ['ใบส่งสินค้า', 'DN'], ['ใบลดหนี้', 'CN'], ['ใบเคลม', 'CL'], ['ใบรับสินค้า', 'GR']];

const Sec = ({ id, title, children }: { id: string; title: string; children: ReactNode }) => (
  <div className="card mb12" id={`e03-${id}`}><div className="card-h"><h3>{title}</h3></div><div className="card-b">{children}</div></div>
);

export default function Settings() {
  const [prefix, setPrefix] = useState(PREFIX.map(([, p]) => p));
  const [rule, setRule] = useState<'first' | 'delivery'>('first');
  return (
    <>
      <PageHeader code="E-03" title="ตั้งค่าระบบ" sub="เฉพาะเจ้าของกิจการ · การเปลี่ยนแปลงทุกครั้งบันทึกใน Audit Log (E-05)"
        actions={<button className="btn pri" onClick={() => toast('บันทึกการตั้งค่าแล้ว')}><Icon n="tick" s={16} />บันทึกการตั้งค่า</button>} />
      <div className="grid" style={{ gridTemplateColumns: '220px minmax(0,1fr)', alignItems: 'start' }}>
        <nav className="card side-list sticky" style={{ padding: 6 }} aria-label="หมวดการตั้งค่า">
          {SECTIONS.map(([k, l]) => <a key={k} onClick={() => document.getElementById(`e03-${k}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}>{l}</a>)}
        </nav>
        <div>
          <Sec id="co" title="ข้อมูลบริษัท">
            <div className="grid" style={{ gridTemplateColumns: '120px 1fr' }}>
              <div><div className="logo" style={{ width: 96, height: 96, fontSize: 28, borderRadius: 14 }}>ทม</div><button className="btn sm mt8"><Icon n="upload" s={14} />เปลี่ยนโลโก้</button></div>
              <div className="grid g2">
                <Field label="ชื่อกิจการ" req><input className="in" defaultValue={COMPANY.name} /></Field>
                <Field label="สำนักงานใหญ่/สาขา" req><select className="in"><option>สำนักงานใหญ่</option><option>สาขา</option></select></Field>
                <Field label="เลขประจำตัวผู้เสียภาษี 13 หลัก" req><input className="in" defaultValue={COMPANY.tax} /></Field>
                <Field label="เบอร์โทร"><input className="in" defaultValue={COMPANY.tel} /></Field>
                <Field label="ที่อยู่" req style={{ gridColumn: '1/-1' }}><textarea className="in" rows={2} defaultValue={COMPANY.addr} /></Field>
              </div>
            </div>
          </Sec>
          <Sec id="tax" title="ภาษี">
            <div className="grid g3 mb12">
              <Field label="อัตรา VAT (%)" req><input className="in num" defaultValue="7.00" /></Field>
              <Field label="วันที่เริ่มมีผล" req><input className="in" type="date" defaultValue="2025-10-01" /></Field>
              <div className="f" style={{ alignSelf: 'end' }}><button className="btn"><Icon n="plus" s={16} />ตั้งอัตราใหม่ล่วงหน้า</button></div>
            </div>
            <div className="lbl mb12">ประวัติการเปลี่ยนอัตรา</div>
            <table className="t" style={{ border: '1px solid var(--border)' }}><thead><tr><th className="num">อัตรา</th><th>มีผลตั้งแต่</th><th>ถึง</th><th>ผู้บันทึก</th></tr></thead>
              <tbody><tr><td className="num b">7.00%</td><td>1 ต.ค. 2568</td><td><Badge k="b-ok">ปัจจุบัน</Badge></td><td>คุณเส (ตั้งค่าเริ่มต้นระบบ)</td></tr></tbody></table>
          </Sec>
          <Sec id="num" title="เลขที่เอกสาร">
            <p className="hint" style={{ marginTop: 0 }}>รูปแบบ: รหัสนำหน้า-ปีเดือน พ.ศ.-ลำดับ 4 หลัก · ลำดับเริ่มใหม่ทุกเดือน</p>
            <table className="t" style={{ border: '1px solid var(--border)' }}><thead><tr><th>ประเภทเอกสาร</th><th style={{ width: 130 }}>รหัสนำหน้า</th><th>ตัวอย่างเลขที่</th></tr></thead>
              <tbody>{PREFIX.map(([t], i) => (
                <tr key={t}><td>{t}</td><td><input className="in" maxLength={4} value={prefix[i]} aria-label={`รหัสนำหน้า ${t}`} onChange={(e) => setPrefix(prefix.map((p, k) => (k === i ? e.target.value.toUpperCase() : p)))} /></td><td className="b">{prefix[i]}-256911-0001</td></tr>
              ))}</tbody></table>
          </Sec>
          <Sec id="biz" title="ค่าตั้งต้นทางธุรกิจ">
            <div className="grid g2">{([['เกณฑ์ส่วนลดที่ต้องให้เจ้าของอนุมัติ', '10', '%'], ['อายุใบเสนอราคา', '30', 'วัน'], ['ระยะรับแจ้งเคลมภายหลัง', '7', 'วันหลังส่งมอบ'], ['จำนวนรูปหลักฐานการส่งมอบสูงสุด', '3', 'รูป']] as const).map(([l, v, u]) => (
              <Field key={l} label={l}><div className="row" style={{ gap: 8 }}><input className="in num" style={{ width: 110 }} defaultValue={v} /><span className="muted">{u}</span></div></Field>
            ))}</div>
          </Sec>
          <Sec id="rule" title="กติกาการออกใบกำกับภาษี">
            <div className="stack" role="radiogroup">
              <RadioCard on={rule === 'first'} onClick={() => setRule('first')} title="ออกเมื่อรับเงินหรือส่งมอบสินค้า แล้วแต่อย่างใดเกิดก่อน" sub="ค่าเริ่มต้นตามข้อ 3.2 · รับเงินก่อนส่งของออกใบเสร็จรับเงิน/ใบกำกับภาษี · ส่งของก่อนรับเงินออกใบกำกับภาษีตอนส่งมอบ" />
              <RadioCard on={rule === 'delivery'} onClick={() => setRule('delivery')} title="ออกเมื่อส่งมอบสินค้าเท่านั้น" sub="การรับเงินล่วงหน้าออกเป็นใบเสร็จรับเงิน" />
            </div>
            <div className="mt12"><Alert k="warn">การเปลี่ยนกติกามีผลกับเอกสารที่ออกหลังวันที่บันทึกเท่านั้น ควรปรึกษานักบัญชีก่อนเปลี่ยน</Alert></div>
          </Sec>
          <Sec id="period" title="การปิดงวด">
            <table className="t" style={{ border: '1px solid var(--border)' }}><thead><tr><th>งวด</th><th>สถานะ</th><th>ปิดเมื่อ</th><th>ผู้ปิด</th><th /></tr></thead>
              <tbody>
                <tr><td>พฤศจิกายน 2569</td><td><Badge k="b-info">เปิดอยู่</Badge></td><td>–</td><td>–</td><td /></tr>
                {[['ตุลาคม 2569', '5 พ.ย. 2569'], ['กันยายน 2569', '3 ต.ค. 2569']].map(([n, d]) => (
                  <tr key={n}><td>{n}</td><td><Badge k="b-gray">ปิดแล้ว</Badge></td><td>{d}</td><td>คุณเส</td><td><button className="btn sm danger" onClick={() => openModal({ type: 'period', name: n })}>เปิดงวด</button></td></tr>
                ))}
              </tbody></table>
            <p className="hint">งวดที่ปิดแล้วบันทึกหรือแก้ไขความเคลื่อนไหวสต็อกไม่ได้</p>
          </Sec>
          <Sec id="mail" title="อีเมลผู้ส่งเอกสาร">
            <div className="grid g2">
              <Field label="ชื่อผู้ส่ง" req><input className="in" defaultValue="โรงงานทรัพย์มั่งคั่ง" /></Field>
              <Field label="อีเมลผู้ส่ง" req><input className="in" defaultValue="billing@sm-factory.example" /></Field>
              <Field label="อีเมลตอบกลับ (Reply-to)"><input className="in" defaultValue="sales@sm-factory.example" /></Field>
              <div className="f" style={{ alignSelf: 'end' }}><button className="btn" onClick={() => toast('ส่งอีเมลทดสอบไปที่ se@sm-factory.example แล้ว')}><Icon n="send" s={16} />ส่งอีเมลทดสอบ</button></div>
            </div>
          </Sec>
        </div>
      </div>
    </>
  );
}
