/** E-01 รายงาน (ฝ่ายขายเห็นรายงานยอดขาย ฝ่ายคลังเห็นรายงานสต็อก) */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart } from '../../components/BarChart';
import { Icon } from '../../components/Icon';
import { Badge, Card, Empty, Kpi, PageHeader, Seg } from '../../components/ui';
import { MONTHS, SALES12, SALES_PREV } from '../../data/seed';
import { fmt, r2 } from '../../lib/format';
import { lowStock, toast, useApp } from '../../store';
import type { Role } from '../../types';

type Rep = { k: string; t: string; r: Role[] } | { sec: string };
const REPORTS: Rep[] = [
  { sec: 'ยอดขาย' }, { k: 'sales', t: 'ยอดขาย', r: ['owner', 'sales'] }, { k: 'top', t: 'สินค้าขายดี', r: ['owner', 'sales'] }, { k: 'compare', t: 'เปรียบเทียบยอดขาย (MoM / YoY)', r: ['owner', 'sales'] },
  { sec: 'การเงิน' }, { k: 'ar', t: 'ลูกหนี้ค้างชำระ', r: ['owner'] }, { k: 'cash', t: 'เงินสดค้างนำส่ง', r: ['owner'] }, { k: 'gp', t: 'กำไรขั้นต้น', r: ['owner'] }, { k: 'orig', t: 'ต้นฉบับเอกสารภาษีค้างส่ง', r: ['owner'] }, { k: 'vat', t: 'รายงานภาษีขาย', r: ['owner'] },
  { sec: 'คลังสินค้า' }, { k: 'back', t: 'ยอดค้างส่ง', r: ['owner', 'wh'] }, { k: 'claim', t: 'รายงานเคลมและคลังชำรุด', r: ['owner', 'wh'] }, { k: 'low', t: 'สินค้าใกล้หมด', r: ['owner', 'wh'] }, { k: 'month', t: 'สรุปสต็อกประจำเดือน', r: ['owner', 'wh'] },
];

const pctCell = (a: number, b: number) => {
  const p = r2(((a - b) / b) * 100);
  return <td className={`num ${p >= 0 ? 'up' : 'down'}`}>{p >= 0 ? '▲' : '▼'} {Math.abs(p).toFixed(1)}%</td>;
};

function Compare() {
  const [mode, setMode] = useState<'yoy' | 'mom'>('yoy');
  const cur = SALES12.data.slice(1), labels = MONTHS.slice(0, 11), yoy = mode === 'yoy';
  const prev = yoy ? SALES_PREV : [SALES12.data[0], ...cur.slice(0, 10)];
  const tc = cur.reduce((a, b) => a + b, 0), tp = prev.reduce((a, b) => a + b, 0);
  return (
    <>
      <div className="mb12"><Seg value={mode} onChange={setMode} options={[['yoy', 'ปีนี้ vs ปีก่อน (YoY)'], ['mom', 'เดือนต่อเดือน (MoM)']]} /></div>
      <Card className="mb12" title={yoy ? 'ยอดขายรายเดือน ปี 2569 เทียบปี 2568' : 'ยอดขายรายเดือน เทียบเดือนก่อนหน้า'}
        right={<span className="legend"><span><i style={{ background: '#F97316' }} />{yoy ? '2569' : 'เดือนนี้'}</span><span><i style={{ background: '#FED7AA' }} />{yoy ? '2568' : 'เดือนก่อน'}</span></span>}>
        <BarChart h={240} label="กราฟเปรียบเทียบยอดขาย" labels={labels} series={[{ name: yoy ? '2568' : 'เดือนก่อน', data: prev, color: '#FED7AA' }, { name: yoy ? '2569' : 'เดือนนี้', data: cur, color: '#F97316' }]} />
        <div className="hint">หน่วย: บาท ไม่รวม VAT</div>
      </Card>
      <div className="card"><table className="t">
        <thead><tr><th>เดือน</th><th className="num">{yoy ? '2568' : 'เดือนก่อน'}</th><th className="num">{yoy ? '2569' : 'เดือนนี้'}</th><th className="num">ผลต่าง</th><th className="num">% เปลี่ยนแปลง</th></tr></thead>
        <tbody>{labels.map((l, i) => <tr key={l}><td>{l} 2569</td><td className="num">{fmt(prev[i])}</td><td className="num">{fmt(cur[i])}</td><td className="num">{fmt(cur[i] - prev[i])}</td>{pctCell(cur[i], prev[i])}</tr>)}</tbody>
        <tfoot><tr><td>รวม ม.ค.–พ.ย.</td><td className="num">{fmt(tp)}</td><td className="num">{fmt(tc)}</td><td className="num">{fmt(tc - tp)}</td>{pctCell(tc, tp)}</tr></tfoot>
      </table></div>
    </>
  );
}

function Aging() {
  const rows: [string, string, string, number, number, number][] = [
    ['C-002', 'บริษัท สมมติเทรดดิ้ง จำกัด', 'IV-256911-0007', 2354, 0, 0], ['C-001', 'บริษัท ตัวอย่างการพิมพ์ จำกัด', 'IV-256911-0002 (งวดที่ 2)', 535, 0, 0],
    ['C-101', 'บริษัท ตัวอย่างสำนักงาน จำกัด *', 'IV-256909-0021', 0, 4280, 0], ['C-102', 'ร้านสมมติวิทยา *', 'IV-256908-0014', 0, 0, 1605],
  ];
  const t = [3, 4, 5].map((k) => rows.reduce((a, r) => a + (r[k] as number), 0)), all = t[0] + t[1] + t[2];
  return (
    <>
      <div className="grid g4 mb12">
        <Kpi label="ลูกหนี้รวม" icon="cash" value={fmt(all)} sub={`${rows.length} ลูกค้า`} />
        <Kpi label="0–30 วัน" icon="clock" value={fmt(t[0])} sub={`${r2((t[0] / all) * 100)}% ของทั้งหมด`} />
        <Kpi label="31–60 วัน" icon="clock" value={<span style={{ color: 'var(--warn)' }}>{fmt(t[1])}</span>} sub={`${r2((t[1] / all) * 100)}%`} />
        <Kpi label="มากกว่า 60 วัน" icon="alert" value={<span className="red">{fmt(t[2])}</span>} sub={`${r2((t[2] / all) * 100)}%`} />
      </div>
      <Card className="mb12" title="สัดส่วนตามอายุหนี้">
        <div style={{ display: 'flex', height: 22, borderRadius: 6, overflow: 'hidden', gap: 2 }}>
          {([[t[0], '#F97316'], [t[1], '#FBBF24'], [t[2], '#171717']] as const).map(([v, c]) => <div key={c} title={fmt(v)} style={{ flex: v, background: c }} />)}
        </div>
        <div className="legend mt8"><span><i style={{ background: '#F97316' }} />0–30 วัน</span><span><i style={{ background: '#FBBF24' }} />31–60 วัน</span><span><i style={{ background: '#171717' }} />มากกว่า 60 วัน</span></div>
      </Card>
      <div className="card"><table className="t">
        <thead><tr><th>รหัส</th><th>ลูกค้า</th><th>เอกสาร</th><th className="num">0–30 วัน</th><th className="num">31–60 วัน</th><th className="num">มากกว่า 60 วัน</th><th className="num">รวม</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]}><td>{r[0]}</td><td>{r[1]}</td><td className="sub">{r[2]}</td>{[3, 4, 5].map((k) => <td key={k} className={`num ${k === 5 && r[k] ? 'red b' : ''}`}>{r[k] ? fmt(r[k] as number) : '–'}</td>)}<td className="num b">{fmt(r[3] + r[4] + r[5])}</td></tr>)}</tbody>
        <tfoot><tr><td colSpan={3}>รวม</td>{t.map((v, i) => <td key={i} className="num">{fmt(v)}</td>)}<td className="num">{fmt(all)}</td></tr></tfoot>
      </table><div className="card-b hint">* ลูกค้าจากข้อมูลประวัติที่นำเข้า (ข้อมูลสมมติ) · นับอายุหนี้จากวันที่ออกใบแจ้งหนี้</div></div>
    </>
  );
}

export default function Reports() {
  const s = useApp();
  const nav = useNavigate();
  const vis = REPORTS.filter((x) => 'sec' in x || x.r.includes(s.role));
  const keys = vis.flatMap((x) => ('k' in x ? [x.k] : []));
  const [sel, setSel] = useState(s.role === 'wh' ? 'low' : 'compare');
  const k = keys.includes(sel) ? sel : keys[0];
  const cur = vis.find((x) => 'k' in x && x.k === k) as { k: string; t: string };
  const menu = vis.filter((x, i) => 'k' in x || (vis[i + 1] && 'k' in vis[i + 1]));

  let body;
  if (k === 'compare') body = <Compare />;
  else if (k === 'ar') body = <Aging />;
  else if (k === 'low') body = (
    <div className="card"><table className="t"><thead><tr><th>รหัส</th><th>สินค้า</th><th className="num">คงเหลือ</th><th className="num">จุดสั่งซื้อ</th><th className="num">ขาดอีก</th><th>หมายเหตุ</th></tr></thead>
      <tbody>{lowStock().map((p) => <tr key={p.id}><td>{p.id}</td><td>{p.name} <Badge k="b-err">ใกล้หมด</Badge></td><td className="num red b">{p.onhand} แพ็ค</td><td className="num">{p.rop} แพ็ค</td><td className="num">{p.rop - p.onhand} แพ็ค</td><td className="sub">{p.note ?? '–'}</td></tr>)}</tbody></table></div>
  );
  else if (k === 'month') body = <div className="card"><Empty icon="doc" title="สรุปสต็อกประจำเดือน ตุลาคม 2569"><p>เอกสาร A4 สำหรับพิมพ์และลงนาม (C-10)</p><button className="btn pri" onClick={() => nav('/reports/monthly-stock')}>เปิดเอกสาร</button></Empty></div>;
  else body = (
    <div className="card"><div className="card-b">
      <div className="skel" style={{ height: 180, marginBottom: 14 }} />{[0, 1, 2, 3, 4].map((i) => <div key={i} className="skel" style={{ height: 16, marginBottom: 10 }} />)}
      <p className="hint center">โครงรายงาน: ตัวกรองช่วงวันที่ + กราฟคู่กับตาราง + ส่งออก Excel/PDF · รอบแรกทำละเอียด 2 รายงาน (เปรียบเทียบยอดขาย และลูกหนี้ค้างชำระ)</p>
    </div></div>
  );

  return (
    <>
      <PageHeader code="E-01" title="รายงาน" sub={s.role === 'owner' ? 'รายงานทั้งหมดของกิจการ' : s.role === 'sales' ? 'ฝ่ายขายเห็นรายงานยอดขาย' : 'ฝ่ายคลังเห็นรายงานสต็อก'}
        actions={<>
          <button className="btn" onClick={() => toast(`ส่งออก Excel: ${cur.t}.xlsx`)}><Icon n="download" s={16} />ส่งออก Excel</button>
          <button className="btn" onClick={() => toast(`ส่งออก PDF: ${cur.t}.pdf`)}><Icon n="doc" s={16} />ส่งออก PDF</button>
        </>} />
      <div className="grid" style={{ gridTemplateColumns: '240px minmax(0,1fr)', alignItems: 'start' }}>
        <nav className="card side-list" style={{ padding: 6 }} aria-label="เมนูรายงาน">
          {menu.map((x, i) => ('k' in x ? <a key={x.k} className={x.k === k ? 'on' : ''} onClick={() => setSel(x.k)}>{x.t}</a> : <div key={i} className="sec">{x.sec}</div>))}
        </nav>
        <div>
          <div className="card mb12"><div className="card-b row wrap"><b style={{ fontSize: 17 }}>{cur.t}</b><span className="sp" />
            <div className="f" style={{ width: 150 }}><label>ตั้งแต่</label><input className="in" type="date" defaultValue="2026-01-01" /></div>
            <div className="f" style={{ width: 150 }}><label>ถึง</label><input className="in" type="date" defaultValue="2026-11-30" /></div>
          </div></div>
          {body}
        </div>
      </div>
    </>
  );
}
