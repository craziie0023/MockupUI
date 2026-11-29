/** C-10 เอกสารสรุปสต็อกประจำเดือน (A4) */
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { Alert, PageHeader } from '../../components/ui';
import { COMPANY } from '../../data/seed';
import { fi } from '../../lib/format';
import { toast } from '../../store';

// [รหัส, ชื่อ, ยกมา, รับเข้า, จ่ายออก*, คงเหลือ, คลังชำรุด] — คงเหลือ = ยกมา + รับเข้า − จ่ายออก
const ROWS: [string, string, number, number, number, number, number][] = [
  ['P-001', 'ปากกาลูกลื่นสีน้ำเงิน', 40, 20, 48, 12, 0], ['P-002', 'ดินสอไม้ 2B', 50, 30, 30, 50, 0],
  ['P-003', 'กระดาษถ่ายเอกสาร A4 80 แกรม', 25, 40, 30, 35, 0], ['P-004', 'สมุดปกอ่อน 60 แผ่น', 20, 15, 8, 27, 0],
  ['P-005', 'ยางลบดินสอ', 18, 0, 6, 12, 0], ['P-006', 'แฟ้มสันกว้าง 3 นิ้ว', 10, 6, 3, 13, 0],
];

export default function MonthlyStock() {
  const nav = useNavigate();
  const sum = (k: number) => ROWS.reduce((a, r) => a + (r[k] as number), 0);
  return (
    <>
      <PageHeader code="C-10" title="เอกสารสรุปสต็อกประจำเดือน" sub="ตัวอย่างไฟล์ PDF ขนาด A4 · งวดที่ปิดแล้ว"
        crumb={<><a onClick={() => nav('/reports')}>รายงาน</a> / สรุปสต็อกประจำเดือน</>}
        actions={<button className="btn" onClick={() => nav('/reports')}><Icon n="chevL" s={16} />กลับไปรายงาน</button>} />
      <div className="docbar">
        <select className="in" style={{ width: 220 }} aria-label="งวด"><option>ตุลาคม 2569 (ปิดงวดแล้ว)</option><option disabled>กันยายน 2569</option></select>
        <span className="sp" />
        <button className="btn" onClick={() => toast('ส่งออก Excel: สรุปสต็อก_ต.ค.2569.xlsx')}><Icon n="download" s={16} />ส่งออก Excel</button>
        <button className="btn pri" onClick={() => window.print()}><Icon n="printer" s={16} />พิมพ์</button>
      </div>
      <div className="mb12"><Alert k="info">รายงานสินค้าและวัตถุดิบตามแบบของกรมสรรพากร ให้พิมพ์จาก Stock Card (C-02) รายสินค้า · ให้นักบัญชีตรวจรูปแบบก่อนใช้งานจริง</Alert></div>
      <div className="docstage"><div className="paper">
        <div className="center"><h1>รายงานสรุปสต็อกสินค้าประจำเดือน</h1><div style={{ fontSize: 15 }}>ประจำงวด เดือนตุลาคม พ.ศ. 2569 (01/10/2569 – 31/10/2569)</div></div>
        <table style={{ marginTop: 16, fontSize: 13, width: '100%' }}><tbody>
          <tr><td style={{ width: 170 }}>ชื่อผู้ประกอบการ</td><td><b>{COMPANY.name}</b></td><td style={{ width: 170 }}>เลขประจำตัวผู้เสียภาษี</td><td><b>{COMPANY.tax}</b></td></tr>
          <tr><td>สถานประกอบการ</td><td colSpan={3}>{COMPANY.branch} · {COMPANY.addr}</td></tr>
        </tbody></table>
        <table className="dt" style={{ marginTop: 14 }}>
          <thead><tr><th>รหัส</th><th>ชื่อสินค้า</th><th>หน่วย</th><th>ยกมา</th><th>รับเข้า</th><th>จ่ายออก*</th><th>คงเหลือ</th><th>คลังชำรุด</th></tr></thead>
          <tbody>{ROWS.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td className="center">แพ็ค</td>{r.slice(2).map((v, i) => <td key={i} className="num">{fi(v as number)}</td>)}</tr>)}</tbody>
          <tfoot><tr><td colSpan={3} className="center"><b>รวม</b></td>{[2, 3, 4, 5, 6].map((k) => <td key={k} className="num"><b>{fi(sum(k))}</b></td>)}</tr></tfoot>
        </table>
        <div style={{ fontSize: 12, marginTop: 4 }}>* จ่ายออกรวมการปรับยอดลดจากการตรวจนับที่อนุมัติแล้ว</div>
        <div style={{ marginTop: 18, fontWeight: 700 }}>ผลต่างจากการตรวจนับประจำเดือน (ตรวจนับวันที่ 31/10/2569)</div>
        <table className="dt" style={{ marginTop: 6 }}>
          <thead><tr><th>รหัส</th><th>ชื่อสินค้า</th><th>ยอดในระบบ</th><th>ยอดนับจริง</th><th>ผลต่าง</th><th>เหตุผล</th><th>ผู้อนุมัติ</th></tr></thead>
          <tbody><tr><td>P-005</td><td>ยางลบดินสอ</td><td className="num">13</td><td className="num">12</td><td className="num" style={{ color: '#B91C1C' }}>−1</td><td>ชำรุดจากความชื้น ตัดจำหน่าย</td><td>คุณเส 01/11/2569</td></tr>
            <tr><td colSpan={7} className="center" style={{ fontSize: 12 }}>สินค้าอื่นอีก 5 รายการ ยอดนับจริงตรงกับระบบ</td></tr></tbody>
        </table>
        <div className="sign" style={{ marginTop: 56 }}>
          <div><div className="ln" />ผู้จัดทำ (สมชาย รักงาน)<br />ฝ่ายคลังสินค้า · วันที่ 01/11/2569</div>
          <div><div className="ln" />ผู้ตรวจ (คุณเส)<br />เจ้าของกิจการ · วันที่ ......../......../........</div>
        </div>
        <div style={{ position: 'absolute', bottom: 28, left: 52, right: 52, fontSize: 11, color: '#555', display: 'flex', justifyContent: 'space-between' }}>
          <span>พิมพ์จากระบบบริหารคลังและงานขาย · 22/11/2569 14:00</span><span>หน้า 1/1</span>
        </div>
      </div></div>
    </>
  );
}
