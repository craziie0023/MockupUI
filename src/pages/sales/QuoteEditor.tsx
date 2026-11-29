/** B-03 สร้าง / แก้ไขใบเสนอราคา */
import { useNavigate } from 'react-router-dom';
import { calcQuote, confirmQuote, priceFor } from '../../api/mockApi';
import { Icon } from '../../components/Icon';
import { Alert, Badge, Card, Field, PageHeader, Seg } from '../../components/ui';
import { SPECIAL } from '../../data/seed';
import { bahtText, docNo, fmt } from '../../lib/format';
import { commit, openModal, P, state, toast, useApp, type QuoteDraft, type QuoteLine } from '../../store';

export const newQuoteDraft = (): QuoteDraft => ({
  no: 'QT-256911-0006', rev: 'R2', cust: 'C-002', ship: 0, date: '2026-11-22', exp: '2026-12-22', term: '50/50', vat: 'ex',
  lines: [{ p: 'P-003', q: '2', price: '530', dt: '%', d: '0' }, { p: 'P-005', q: '10', price: '90', dt: '%', d: '0' }],
  bill: '250', billT: '฿', note: 'ราคารวมค่าขนส่งแล้ว', done: null,
});

export default function QuoteEditor() {
  const s = useApp();
  const nav = useNavigate();
  if (!s.quote) s.quote = newQuoteDraft();
  const q = s.quote, c = calcQuote(q), cu = s.db.customers[q.cust], ro = !!q.done;
  const set = (patch: Partial<QuoteDraft>) => { Object.assign(q, patch); commit(); };
  const setLine = (i: number, patch: Partial<QuoteLine>) => { Object.assign(q.lines[i], patch); commit(); };

  const confirm = () => {
    if (c.pct > 10 && s.role !== 'owner') return openModal({ type: 'discount', pct: c.pct });
    const id = confirmQuote(q);
    toast(`ออกใบแจ้งหนี้ ${docNo('IV', state.seq.IV - 1)} และสร้างออเดอร์ ${id} แล้ว`);
    nav(`/orders/${id}`);
  };

  const warnings = (
    <>
      {c.pct > 10 && <Alert k="warn"><b>ส่วนลดรวมเกิน 10% ต้องรอเจ้าของอนุมัติ</b> (ส่วนลดรวม {c.pct.toFixed(2)}%){s.role === 'owner' && ' · คุณเป็นเจ้าของ ระบบจะอนุมัติให้อัตโนมัติ'}</Alert>}
      {q.lines.map((l, i) => { const p = P(l.p); return +l.q > p.avail && <Alert key={i} k="warn"><b>สต็อกไม่พอ ระบบจะตั้งยอดค้างส่ง {+l.q - p.avail} แพ็ค</b> · {p.id} {p.name} พร้อมขาย {p.avail} แพ็ค</Alert>; })}
    </>
  );

  return (
    <>
      <PageHeader code="B-03" title={`ใบเสนอราคา ${q.no}`} sub={`ฉบับแก้ไข ${q.rev} · ${ro ? 'ออกใบแจ้งหนี้แล้ว' : 'ร่าง'} · ผู้จัดทำ สมหญิง ใจดี`}
        crumb={<><a onClick={() => nav('/orders')}>ออเดอร์</a> / ใบเสนอราคา</>}
        actions={<>
          <button className="btn" disabled={ro} onClick={() => toast(`บันทึกร่าง ${q.no} ${q.rev} แล้ว`)}>บันทึกร่าง</button>
          <button className="btn" onClick={() => toast(`เปิดตัวอย่าง PDF ${q.no}.pdf`)}><Icon n="doc" s={16} />ดูตัวอย่าง PDF</button>
          <button className="btn" onClick={() => openModal({ type: 'b04', docNo: q.no, cust: q.cust })}><Icon n="mail" s={16} />ส่งอีเมล</button>
          {ro ? <button className="btn pri" onClick={() => nav(`/orders/${q.done}`)}>ดูออเดอร์ {q.done}</button>
            : <button className="btn pri" onClick={confirm}>ลูกค้ายืนยัน → ออกใบแจ้งหนี้</button>}
        </>} />

      <div className="card mb12"><div className="card-b"><div className="grid g4">
        <Field label="ลูกค้า (ค้นหาจากชื่อหรือรหัส)" req style={{ gridColumn: 'span 2' }} hint={`${cu.type} · ${cu.branch} · เลขผู้เสียภาษี ${cu.tax}`}>
          <select className="in" disabled={ro} value={q.cust} onChange={(e) => { const v = e.target.value; q.lines.forEach((l) => (l.price = String(priceFor(v, l.p, SPECIAL)))); set({ cust: v, ship: 0 }); }}>
            {Object.values(s.db.customers).map((x) => <option key={x.id} value={x.id}>{x.id} · {x.name}</option>)}
          </select>
        </Field>
        <Field label="ที่อยู่จัดส่ง" req style={{ gridColumn: 'span 2' }} hint={`ผู้ติดต่อ ${cu.ships[q.ship].c} · ${cu.ships[q.ship].p}`}>
          <select className="in" disabled={ro} value={q.ship} onChange={(e) => set({ ship: +e.target.value })}>
            {cu.ships.map((x, i) => <option key={i} value={i}>{x.n} — {x.addr}</option>)}
          </select>
        </Field>
        <Field label="วันที่" req><input className="in" type="date" disabled={ro} value={q.date} onChange={(e) => set({ date: e.target.value })} /></Field>
        <Field label="วันหมดอายุ" req hint="ค่าเริ่มต้น 30 วัน"><input className="in" type="date" disabled={ro} value={q.exp} onChange={(e) => set({ exp: e.target.value })} /></Field>
        <Field label="เงื่อนไขชำระ"><Seg disabled={ro} value={q.term} onChange={(v) => set({ term: v })} options={[['100%', 'เคสที่ 1 (100%)'], ['50/50', 'เคสที่ 2 (50/50)']]} /></Field>
        <Field label="รูปแบบ VAT"><Seg disabled={ro} value={q.vat} onChange={(v) => set({ vat: v })} options={[['ex', 'แยกภาษี'], ['in', 'รวมภาษี']]} /></Field>
      </div></div></div>

      <Card className="mb12" title="รายการสินค้า" right={<span className="hint">ราคารวมค่าขนส่งแล้ว จึงไม่มีบรรทัดค่าขนส่ง (OI-06)</span>} body={false}>
        <div className="tbl-wrap"><table className="t">
          <thead><tr><th>สินค้า</th><th className="num">ยอดพร้อมขาย</th><th className="num">จำนวนแพ็ค</th><th className="num">ราคาต่อแพ็ค</th><th className="num">ส่วนลด</th><th className="num">จำนวนเงิน</th><th /></tr></thead>
          <tbody>{q.lines.map((l, i) => {
            const p = P(l.p), sp = SPECIAL[q.cust]?.[l.p];
            return (
              <tr key={i}>
                <td style={{ minWidth: 240 }}>
                  <select className="in" disabled={ro} value={l.p} onChange={(e) => setLine(i, { p: e.target.value, price: String(priceFor(q.cust, e.target.value, SPECIAL)) })}>
                    {s.db.products.map((x) => <option key={x.id} value={x.id}>{x.id} {x.name}</option>)}
                  </select><div className="hint">1 แพ็ค = {p.per}</div>
                </td>
                <td className={`num ${p.avail < +l.q ? 'red b' : ''}`}>{p.avail} แพ็ค</td>
                <td style={{ width: 96 }}><input className="in num" type="number" min={1} disabled={ro} value={l.q} onChange={(e) => setLine(i, { q: e.target.value })} aria-label="จำนวนแพ็ค" /></td>
                <td style={{ width: 120 }}><input className="in num" type="number" step="0.01" disabled={ro} value={l.price} onChange={(e) => setLine(i, { price: e.target.value })} aria-label="ราคาต่อแพ็ค" />
                  {sp && <div className="hint" style={{ color: 'var(--primary)' }}>ราคาพิเศษลูกค้า</div>}</td>
                <td style={{ width: 150 }}><div className="row" style={{ gap: 4 }}>
                  <input className="in num" type="number" min={0} disabled={ro} value={l.d} onChange={(e) => setLine(i, { d: e.target.value })} aria-label="ส่วนลด" />
                  <select className="in" style={{ width: 62, padding: '0 4px' }} disabled={ro} value={l.dt} onChange={(e) => setLine(i, { dt: e.target.value as '%' | '฿' })}><option value="%">%</option><option value="฿">บาท</option></select>
                </div></td>
                <td className="num b">{fmt(c.rows[i])}</td>
                <td style={{ width: 44 }}>{!ro && <button className="icon-btn" aria-label="ลบรายการ" onClick={() => { if (q.lines.length === 1) return toast('ต้องมีสินค้าอย่างน้อย 1 รายการ', true); q.lines.splice(i, 1); commit(); }}><Icon n="trash" s={16} /></button>}</td>
              </tr>
            );
          })}</tbody>
        </table></div>
        {!ro && <div className="card-b"><button className="btn sm" onClick={() => { q.lines.push({ p: 'P-002', q: '1', price: String(priceFor(q.cust, 'P-002', SPECIAL)), dt: '%', d: '0' }); commit(); }}><Icon n="plus" s={16} />เพิ่มรายการ</button></div>}
      </Card>

      <div className="grid" style={{ gridTemplateColumns: 'minmax(0,1fr) 380px' }}>
        <div className="stack">
          {warnings}
          <Card title="ประวัติฉบับแก้ไข" body={false}><table className="t"><tbody>
            <tr><td><b>R1</b></td><td>20 พ.ย. 2569 10:15</td><td>สมหญิง ใจดี</td><td className="sub">ส่งให้ลูกค้าครั้งแรก · ยอด 2,097.20</td><td><button className="btn sm" onClick={() => openModal({ type: 'quoteRev' })}>เปิดดู</button></td></tr>
            <tr><td><b>R2</b></td><td>22 พ.ย. 2569 10:40</td><td>สมหญิง ใจดี</td><td className="sub">ปัจจุบัน · เพิ่มยางลบและส่วนลดท้ายบิล</td><td><Badge k="b-info">ฉบับนี้</Badge></td></tr>
          </tbody></table></Card>
          <Field label="หมายเหตุในเอกสาร"><textarea className="in" disabled={ro} value={q.note} onChange={(e) => set({ note: e.target.value })} /></Field>
        </div>
        <Card title="สรุปยอด">
          <div className="f mb12"><label>ส่วนลดท้ายบิล</label><div className="row" style={{ gap: 4 }}>
            <input className="in num" type="number" min={0} disabled={ro} value={q.bill} onChange={(e) => set({ bill: e.target.value })} aria-label="ส่วนลดท้ายบิล" />
            <select className="in" style={{ width: 70 }} disabled={ro} value={q.billT} onChange={(e) => set({ billT: e.target.value as '%' | '฿' })}><option value="฿">บาท</option><option value="%">%</option></select>
          </div></div>
          <dl className="kv" style={{ gridTemplateColumns: '1fr auto', fontSize: 14.5 }}>
            <dt>รวมเงิน</dt><dd className="num">{fmt(c.sum)}</dd>
            <dt>ส่วนลดท้ายบิล</dt><dd className="num">{c.bill ? '−' + fmt(c.bill) : '0.00'}</dd>
            <dt>ยอดก่อน VAT</dt><dd className="num">{fmt(c.before)}</dd>
            <dt>VAT 7%{q.vat === 'in' && ' (รวมในราคาแล้ว)'}</dt><dd className="num">{fmt(c.vat)}</dd>
            <dt className="b" style={{ color: 'var(--text)', fontSize: 16 }}>ยอดรวมทั้งสิ้น</dt><dd className="num b" style={{ fontSize: 20 }}>{fmt(c.total)}</dd>
          </dl>
          <div className="hint center mt8" style={{ background: 'var(--bg)', borderRadius: 6, padding: 6 }}>({bahtText(c.total)})</div>
          {q.term === '50/50' && (
            <div className="grid g2 mt12" style={{ gap: 8 }}>
              <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px' }}><div className="hint">งวดที่ 1 (ก่อนส่ง)</div><b className="num">{fmt(c.i1)}</b></div>
              <div style={{ border: '1px solid var(--border)', borderRadius: 8, padding: '8px 10px' }}><div className="hint">งวดที่ 2 (รอบส่งสุดท้าย)</div><b className="num">{fmt(c.i2)}</b></div>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
