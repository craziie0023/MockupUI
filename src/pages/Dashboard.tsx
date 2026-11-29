/** A-05 หน้าแรก (Dashboard) แยกตามตำแหน่ง */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AreaChart, Donut } from '../components/Charts';
import { Icon } from '../components/Icon';
import { Alert, Badge, Card, Kpi, PageHeader, Seg, StatusBadge } from '../components/ui';
import { ROLES, SALES12 } from '../data/seed';
import { fmt, r2 } from '../lib/format';
import { C, lowStock, pendingCash, useApp } from '../store';

/** จำนวนออเดอร์รายเดือน (ข้อมูลสมมติ ใช้คู่กับกราฟยอดขาย) */
const ORDERS12 = [96, 88, 104, 99, 110, 121, 82, 93, 106, 101, 112, 121];
const SPARK = {
  sales: SALES12.data.slice(-8), pending: [3, 2, 4, 3, 2, 3, 1, 1], ship: [2, 3, 2, 4, 3, 2, 3, 1],
  back: [0, 1, 1, 3, 2, 2, 2, 2], due: [1, 2, 1, 2, 3, 2, 1, 1], quote: [2, 3, 2, 1, 2, 3, 2, 1],
};
const TOP5 = [
  { label: 'กระดาษ A4', value: 182, color: '#F97316' },
  { label: 'ดินสอ 2B', value: 140, color: '#FBBF24' },
  { label: 'ปากกาน้ำเงิน', value: 126, color: '#171717' },
  { label: 'สมุดปกอ่อน', value: 88, color: '#A3A3A3' },
  { label: 'แฟ้ม 3 นิ้ว', value: 41, color: '#D4D4D4' },
];
const Initials = ({ t, tone = 'o' }: { t: string; tone?: 'o' | 'g' }) => (
  <span className="avatar" style={tone === 'g' ? { background: '#F2F2F2', color: '#525252' } : undefined}>{t}</span>
);

export default function Dashboard() {
  const s = useApp();
  const nav = useNavigate();
  const [series, setSeries] = useState<'sales' | 'orders'>('sales');
  const orders = (tab: string) => nav(`/orders?tab=${tab}`);
  const pend = s.db.orders.filter((o) => o.st === 'pending');
  const pendSum = pend.reduce((a, o) => a + o.total, 0);
  const cash = pendingCash();
  const head = (
    <PageHeader code="A-05" title={`สวัสดี ${ROLES[s.role].name}`} sub="ติดตามยอดขาย งานค้าง และสต็อกของวันนี้ · วันอาทิตย์ที่ 22 พฤศจิกายน 2569"
      actions={s.role === 'wh'
        ? <button className="btn pri" onClick={() => nav('/receiving')}><Icon n="plus" s={16} />รับสินค้าเข้าคลัง</button>
        : <button className="btn pri" onClick={() => nav('/quotes/edit')}><Icon n="plus" s={16} />สร้างใบเสนอราคา</button>} />
  );

  const low = (
    <Card title={<><Icon n="box" />สินค้าใกล้หมด</>} right={<a onClick={() => nav('/products?low=1')}>ดูทั้งหมด <Icon n="chevR" s={14} /></a>} body={false}>
      <table className="t"><thead><tr><th>สินค้า</th><th className="num">คงเหลือ</th><th className="num">จุดสั่งซื้อ</th></tr></thead>
        <tbody>{lowStock().map((p) => (
          <tr key={p.id} className="click" onClick={() => nav('/products?low=1')}>
            <td><div className="row"><span className="thumb"><Icon n="box" s={16} /></span><div><b>{p.name}</b><div className="hint">{p.id}{p.note ? ` · ${p.note}` : ''}</div></div></div></td>
            <td className="num red b">{p.onhand} แพ็ค</td><td className="num">{p.rop} แพ็ค</td>
          </tr>
        ))}</tbody></table>
    </Card>
  );

  if (s.role === 'owner') {
    const d = SALES12.data, pct = r2(((d[11] - d[10]) / d[10]) * 100);
    const approvals = [['สญ', 'ส่วนลดเกิน 10%', 'QT-256911-0006 · ส่วนลดรวม 12.76%', 'สมหญิง ใจดี · 10:42'], ['สช', 'ปรับยอดสต็อก', 'ตรวจนับ 21 พ.ย. · P-005 −1 แพ็ค', 'สมชาย รักงาน · เมื่อวาน'], ['สช', 'ส่งคืนผู้ขาย', 'คลังชำรุด · P-003 1 แพ็ค', 'สมชาย รักงาน · 20 พ.ย.']];
    return (
      <>
        {head}
        <div className="grid g5 mb12">
          <Kpi dark spark={SPARK.sales} label="ยอดขายเดือนนี้" icon="chart" value={fmt(d[11])} sub={<><span className="up">↑ {pct}%</span> จาก ต.ค. 2569</>} onClick={() => nav('/reports')} />
          <Kpi spark={SPARK.pending} label="ออเดอร์รอชำระ" icon="doc" value={<>{pend.length} <small>รายการ</small></>} sub={`${fmt(pendSum)} บาท`} onClick={() => orders('pending')} />
          <Kpi spark={SPARK.ship} label="งานส่งวันนี้" icon="truck" value={<>1 <small>งาน</small></>} sub="ส่งชดเชย 1 · สำเร็จ 0" onClick={() => nav('/dispatch')} />
          <Kpi spark={SPARK.back} label="ยอดค้างส่ง" icon="box" value={<>2 <small>แพ็ค</small></>} sub="1 ออเดอร์ · รอสินค้าเข้า" onClick={() => orders('partial')} />
          <Kpi spark={SPARK.due} label="ค้างเก็บงวดที่ 2" icon="cash" value="535.00" sub="1 ออเดอร์ (SO-256911-0001)" onClick={() => orders('partial')} />
        </div>
        <div className="grid g21 mb12">
          <Card title={<><Icon n="chart" />ยอดขาย 12 เดือน</>} right={<Seg value={series} onChange={setSeries} options={[['sales', 'ยอดขาย'], ['orders', 'ออเดอร์']]} />}>
            <div className="hint" style={{ marginTop: -6, marginBottom: 8 }}>ธ.ค. 2568 – พ.ย. 2569 · {series === 'sales' ? 'หน่วย: บาท (ไม่รวม VAT)' : 'หน่วย: ออเดอร์'} · รวมประวัติการขายที่นำเข้า (E-06) · ชี้เมาส์เพื่อดูแต่ละเดือน</div>
            {series === 'sales'
              ? <AreaChart key="s" labels={SALES12.labels} data={d} label="กราฟยอดขาย 12 เดือน" />
              : <AreaChart key="o" labels={SALES12.labels} data={ORDERS12} unit="ออเดอร์" money={false} label="กราฟจำนวนออเดอร์ 12 เดือน" />}
          </Card>
          <Card title={<><Icon n="check" />5 อันดับสินค้าขายดี</>} right={<span className="hint">พ.ย. 2569</span>}>
            <Donut slices={TOP5} center="577" sub="แพ็ครวม" unit="แพ็ค" />
          </Card>
        </div>
        <div className="grid g3">
          <Card title={<><Icon n="check" />รายการรออนุมัติ <Badge k="b-orange">3</Badge></>} right={<a onClick={() => nav('/approvals')}>ดูทั้งหมด <Icon n="chevR" s={14} /></a>}>
            {approvals.map(([av, a, b, c]) => (
              <div className="li" key={a} style={{ cursor: 'pointer' }} onClick={() => nav('/approvals')}>
                <Initials t={av} /><div className="sp"><div className="tt">{a}</div><div className="ss">{b}<br />{c}</div></div><Badge k="b-warn">รออนุมัติ</Badge>
              </div>
            ))}
          </Card>
          {low}
          <Card title={<><Icon n="cash" />เงินสดรอนำส่ง</>} right={<a onClick={() => nav('/finance/cash')}>กระทบยอด <Icon n="chevR" s={14} /></a>}>
            {cash.length ? (
              <>
                <div className="li"><Initials t="สศ" />
                  <div className="sp"><div className="tt">สมศักดิ์ ส่งไว</div><div className="ss">{cash.length} รายการ · เก่าสุด <span className="red b">{cash[0].time.slice(0, 12)}</span></div></div>
                  <b className="num">{fmt(cash.reduce((a, c) => a + c.amt, 0))}</b></div>
                {cash.some((c) => c.old) && <div className="mt8"><Alert k="err">มีรายการค้างนำส่งเกิน 1 วันทำการ</Alert></div>}
              </>
            ) : <div className="empty">ไม่มีเงินสดรอนำส่ง</div>}
          </Card>
        </div>
      </>
    );
  }

  if (s.role === 'sales')
    return (
      <>
        {head}
        <div className="grid g4 mb12">
          <Kpi dark spark={SPARK.pending} label="ออเดอร์รอชำระ" icon="doc" value={<>{pend.length} <small>รายการ</small></>} sub={`${fmt(pendSum)} บาท`} onClick={() => orders('pending')} />
          <Kpi spark={SPARK.quote} label="ใบเสนอราคาจะหมดอายุใน 7 วัน" icon="clock" value={<>1 <small>ใบ</small></>} sub="QT-256910-0015 · 25 พ.ย." onClick={() => orders('quote')} />
          <Kpi spark={SPARK.due} label="ยอดค้างเก็บงวดที่ 2" icon="cash" value="535.00" sub="1 ออเดอร์ (SO-256911-0001)" onClick={() => orders('partial')} />
          <Kpi spark={SPARK.ship} label="ต้นฉบับเอกสารภาษีรอส่ง" icon="mail" value={<>1 <small>ฉบับ</small></>} sub="TX-256911-0005 · ครบกำหนด 23 พ.ย." onClick={() => nav('/finance/cheques')} />
        </div>
        <div className="grid g2">
          <Card title={<><Icon n="doc" />ออเดอร์รอชำระ</>} right={<a onClick={() => orders('pending')}>ดูทั้งหมด <Icon n="chevR" s={14} /></a>} body={false}>
            <table className="t"><thead><tr><th>เลขที่</th><th>ลูกค้า</th><th className="num">ยอดรวม</th><th /></tr></thead>
              <tbody>{pend.map((o) => <tr key={o.id} className="click" onClick={() => nav(`/orders/${o.id}`)}><td className="b">{o.id}</td><td>{C(o.cust).name}</td><td className="num">{fmt(o.total)}</td><td><StatusBadge st={o.st} /></td></tr>)}</tbody></table>
          </Card>
          <Card title={<><Icon n="clock" />ใบเสนอราคาที่จะหมดอายุภายใน 7 วัน</>} body={false}>
            <table className="t"><thead><tr><th>เลขที่</th><th>ลูกค้า</th><th>หมดอายุ</th><th className="num">ยอดรวม</th></tr></thead>
              <tbody><tr className="click" onClick={() => nav('/orders/QT-256910-0015')}><td className="b">QT-256910-0015</td><td>ร้านเครื่องเขียนตัวอย่าง (คุณมานี)</td><td><Badge k="b-warn">25 พ.ย. 2569 (อีก 3 วัน)</Badge></td><td className="num">577.80</td></tr></tbody></table>
          </Card>
        </div>
        <p className="hint mt12">หน้าแรกของฝ่ายขายไม่แสดงต้นทุนและกำไร</p>
      </>
    );

  return (
    <>
      {head}
      <div className="grid g5 mb12">
        <Kpi dark spark={SPARK.ship} label="งานรอจัดเตรียมวันนี้" icon="truck" value={<>1 <small>งาน</small></>} sub="ส่งชดเชย CL-256911-0001" onClick={() => nav('/dispatch')} />
        <Kpi spark={SPARK.back} label="ยอดค้างส่งที่รอสินค้า" icon="shuffle" value={<>2 <small>แพ็ค</small></>} sub="P-001 · SO-256911-0001" onClick={() => nav('/allocation')} />
        <Kpi spark={SPARK.pending} label="สินค้าใกล้หมด" icon="box" value={<>{lowStock().length} <small>รายการ</small></>} sub="ต่ำกว่าจุดสั่งซื้อ" onClick={() => nav('/products?low=1')} />
        <Kpi spark={SPARK.quote} label="ผลตรวจนับรออนุมัติ" icon="clip" value={<>1 <small>ชุด</small></>} sub="ตรวจนับ 21 พ.ย. 2569" onClick={() => nav('/stock-count')} />
        <Kpi spark={SPARK.due} label="เคลมรอส่งชดเชย" icon="alert" value={<>1 <small>รายการ</small></>} sub="CL-256911-0001 · P-003" onClick={() => nav('/claims')} />
      </div>
      <div className="grid g2">
        <Card title={<><Icon n="truck" />งานรอจัดเตรียมวันนี้</>} right={<a onClick={() => nav('/dispatch')}>ไปหน้าจัดเตรียม <Icon n="chevR" s={14} /></a>} body={false}>
          <table className="t"><thead><tr><th>ใบส่งสินค้า</th><th>ลูกค้า</th><th>สินค้า</th><th>ประเภท</th></tr></thead>
            <tbody><tr><td className="b">DN-256911-0005</td><td>บริษัท ตัวอย่างการพิมพ์ จำกัด</td><td>P-003 · 1 แพ็ค</td><td><Badge k="b-purple">ส่งชดเชย</Badge></td></tr></tbody></table>
        </Card>
        {low}
      </div>
    </>
  );
}
