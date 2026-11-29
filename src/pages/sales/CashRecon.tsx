/** B-12 กระทบยอดเงินสดจากฝ่ายจัดส่ง */
import { Fragment, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { reconcileCash } from '../../api/mockApi';
import { Icon } from '../../components/Icon';
import { Badge, Card, Empty, Kpi, PageHeader } from '../../components/ui';
import { fmt, r2 } from '../../lib/format';
import { pendingCash, toast, useApp } from '../../store';

export default function CashRecon() {
  const s = useApp();
  const nav = useNavigate();
  const [open, setOpen] = useState('สมศักดิ์ ส่งไว');
  const [recv, setRecv] = useState('');
  const [note, setNote] = useState('');
  const [err, setErr] = useState('');
  const pend = pendingCash();
  const emps = [...new Set(pend.map((c) => c.emp))];
  const total = pend.reduce((a, c) => a + c.amt, 0), old = pend.filter((c) => c.old).length;

  const confirm = (emp: string, sum: number) => {
    if (recv === '') return setErr('กรุณากรอกยอดที่ได้รับจริง');
    const d = r2(+recv - sum);
    if (d && !note.trim()) return setErr(`มีผลต่าง ${fmt(d)} บาท กรุณาใส่หมายเหตุ`);
    reconcileCash(emp, sum, +recv, note);
    setOpen(''); setRecv(''); setNote(''); setErr('');
    toast(`ยืนยันรับเงินจาก ${emp} ${fmt(sum)} บาทแล้ว`);
  };

  return (
    <>
      <PageHeader code="B-12" title="กระทบยอดเงินสดจากฝ่ายจัดส่ง" sub="รับเงินสดที่ฝ่ายจัดส่งเก็บจากลูกค้า และตรวจยอดให้ตรงกับเอกสาร" />
      <div className="grid g3 mb12">
        <Kpi label="ยอดรอนำส่งรวม" icon="cash" value={fmt(total)} sub={`${pend.length} รายการ`} />
        <Kpi label="พนักงานที่มียอดค้าง" icon="users" value={<>{emps.length} <small>คน</small></>} sub="ฝ่ายจัดส่ง" />
        <Kpi label="รายการเกิน 1 วันทำการ" icon="clock" value={<><span className={old ? 'red' : ''}>{old}</span> <small>รายการ</small></>} sub={old ? <span className="red">ต้องติดตามวันนี้</span> : 'ไม่มี'} />
      </div>
      <Card className="mb12" title="สรุปรายพนักงาน" right={<span className="hint">กดแถวเพื่อดูรายละเอียดและยืนยันรับเงิน</span>} body={false}>
        <table className="t">
          <thead><tr><th>พนักงาน</th><th className="num">ยอดรอนำส่ง</th><th className="num">จำนวนรายการ</th><th>รายการเก่าที่สุด</th><th /></tr></thead>
          <tbody>
            {emps.length === 0 && <tr><td colSpan={5}><Empty icon="check" title="ไม่มีเงินสดรอนำส่ง" /></td></tr>}
            {emps.map((e) => {
              const items = pend.filter((c) => c.emp === e), sum = r2(items.reduce((a, c) => a + c.amt, 0)), anyOld = items.some((c) => c.old), isOpen = open === e;
              const diff = recv === '' ? null : r2(+recv - sum);
              return (
                <Fragment key={e}>
                  <tr className="click" onClick={() => { setOpen(isOpen ? '' : e); setRecv(''); setErr(''); }}>
                    <td><div className="row"><span className="avatar">สศ</span><b>{e}</b></div></td>
                    <td className="num b">{fmt(sum)}</td><td className="num">{items.length} รายการ</td>
                    <td className={anyOld ? 'red b' : ''}>{items[0].time.slice(0, 12)} {anyOld && <Badge k="b-err">เกิน 1 วันทำการ</Badge>}</td>
                    <td style={{ width: 40 }}><Icon n={isOpen ? 'chevD' : 'chevR'} /></td>
                  </tr>
                  {isOpen && (
                    <tr><td colSpan={5} style={{ background: '#F8FAFC', padding: '14px 16px' }}>
                      <table className="t" style={{ background: '#fff', border: '1px solid var(--border)' }}>
                        <thead><tr><th>เลขที่เอกสาร</th><th>ออเดอร์</th><th>ลูกค้า</th><th>เวลาที่เก็บเงิน</th><th className="num">ยอด</th></tr></thead>
                        <tbody>{items.map((c) => <tr key={c.id}><td>{c.doc}</td><td><a onClick={() => nav(`/orders/${c.order}`)}>{c.order}</a></td><td>{s.db.customers[c.cust].name}</td><td className={c.old ? 'red b' : ''}>{c.time}</td><td className="num">{fmt(c.amt)}</td></tr>)}</tbody>
                        <tfoot><tr><td colSpan={4}>รวมที่ต้องได้รับ</td><td className="num">{fmt(sum)}</td></tr></tfoot>
                      </table>
                      <div className="grid g3 mt12" style={{ alignItems: 'end' }}>
                        <div className="f"><label className="req" htmlFor="b12r">ยอดที่ได้รับจริงจากพนักงาน (บาท)</label><input id="b12r" className="in num b" type="number" step="0.01" value={recv} onChange={(ev) => setRecv(ev.target.value)} /></div>
                        <div className="f"><label>ผลต่าง (คำนวณอัตโนมัติ)</label><div className="in num b" style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', color: diff && diff < 0 ? 'var(--err)' : undefined }}>{diff == null ? '–' : fmt(diff)}</div></div>
                        <div className="f"><label className={diff ? 'req' : ''} htmlFor="b12n">หมายเหตุ {diff ? '(ต้องกรอกเมื่อมีผลต่าง)' : ''}</label><input id="b12n" className="in" value={note} onChange={(ev) => setNote(ev.target.value)} /></div>
                      </div>
                      {err && <div className="err-t mt8" role="alert">{err}</div>}
                      <div className="row mt12"><span className="sp" /><button className="btn pri" onClick={() => confirm(e, sum)}><Icon n="tick" s={16} />ยืนยันรับเงินจากพนักงาน</button></div>
                    </td></tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </Card>
      <Card title="ประวัติการรับเงินจากพนักงาน" body={false}>
        <table className="t">
          <thead><tr><th>วันที่</th><th>พนักงาน</th><th className="num">รายการ</th><th className="num">ยอดตามเอกสาร</th><th className="num">ได้รับจริง</th><th className="num">ผลต่าง</th><th>ผู้รับ</th><th>หมายเหตุ</th></tr></thead>
          <tbody>{[...s.db.cashHist].reverse().map((h, i) => (
            <tr key={i}><td>{h.date}</td><td>{h.emp}</td><td className="num">{h.n}</td><td className="num">{fmt(h.amt)}</td><td className="num">{fmt(h.recv)}</td>
              <td className={`num ${h.recv - h.amt < 0 ? 'red' : ''}`}>{fmt(h.recv - h.amt)}</td><td>{h.by}</td><td className="sub">{h.note || '–'}</td></tr>
          ))}</tbody>
        </table>
      </Card>
    </>
  );
}
