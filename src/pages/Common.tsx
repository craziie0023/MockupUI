/** A-04 โครงหน้าและเมนูตามตำแหน่ง · A-07 ผลการค้นหา · A-08 สถานะพิเศษของระบบ */
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { Card, Empty, PageHeader, StatusBadge } from '../components/ui';
import { ROLES } from '../data/seed';
import { fmt } from '../lib/format';
import { MENU } from '../lib/screens';
import { openModal, setRole, toast, useApp } from '../store';
import type { Role } from '../types';

export function LayoutGuide() {
  const nav = useNavigate();
  const switchTo = (r: Role) => { setRole(r); nav(r === 'driver' ? '/m/jobs' : '/dashboard'); };
  const col = (r: Exclude<Role, 'driver'>) => (
    <Card key={r} title={ROLES[r].title} right={<button className="btn sm" onClick={() => switchTo(r)}>สลับเป็นตำแหน่งนี้</button>} body={false}>
      <div className="nav" style={{ padding: 8 }}>
        {MENU[r].map((it, i) => 'sec' in it
          ? (it.sec ? <div key={i} className="sec">{it.sec}</div> : <div key={i} className="div" />)
          : <a key={it.code} className={it.code === 'A-05' ? 'on' : ''}><Icon n={it.icon} /><span>{it.label}</span><span className="code" style={{ marginLeft: 'auto' }}>{it.code}</span></a>)}
      </div>
    </Card>
  );
  return (
    <>
      <PageHeader code="A-04" title="โครงหน้าหลักและเมนูตามตำแหน่ง" sub="ส่วนประกอบของโครงหน้าที่ทุกหน้าบน Notebook ใช้ร่วมกัน (ข้อ 2.1)" />
      <div className="grid g3 mb12">
        <div className="annot"><b>แถบด้านบน</b><br />ช่องค้นหา (กด Enter ไป A-07) · กระดิ่งพร้อมตัวเลข (เปิด A-06) · ชื่อผู้ใช้และตำแหน่ง (เมนูย่อย: ข้อมูลของฉัน, ออกจากระบบ)</div>
        <div className="annot"><b>เมนูด้านข้าง</b><br />แสดงเฉพาะเมนูที่ตำแหน่งนั้นมีสิทธิ์ เมนูที่เลือกอยู่ใช้สีหลัก สีส้ม (#F97316) · จุดสีเทา = หน้าที่อยู่ในรอบถัดไป</div>
        <div className="annot"><b>ท้ายเมนู</b><br />ลิงก์ "คู่มือการใช้งาน" (ข้อ 9.2) และเลขเวอร์ชันระบบ</div>
      </div>
      <div className="grid g4">
        {col('owner')}{col('sales')}{col('wh')}
        <Card title="ฝ่ายจัดส่ง" right={<button className="btn sm" onClick={() => switchTo('driver')}>สลับเป็นตำแหน่งนี้</button>}>
          <p className="hint" style={{ marginTop: 0 }}>ไม่ใช้โครงหน้านี้ ใช้หน้าจอมือถือและแถบเมนูด้านล่าง (D-01)</p>
          <div style={{ border: '1px solid var(--border)', borderRadius: 10, display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', textAlign: 'center', fontSize: 12, padding: '8px 0' }}>
            {[['truck', 'งานวันนี้'], ['cash', 'เงินสดของฉัน'], ['user', 'ข้อมูลของฉัน']].map(([i, l], k) => (
              <div key={l} style={{ color: k ? 'var(--muted)' : 'var(--primary)' }}><Icon n={i} s={20} /><br />{l}</div>
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}

export function Search() {
  const s = useApp();
  const nav = useNavigate();
  const [sp] = useSearchParams();
  const raw = sp.get('q') ?? '';
  const q = raw.toLowerCase();
  const canSales = s.role !== 'wh';
  const ords = !q || !canSales ? [] : s.db.orders.filter((o) => o.id.toLowerCase().includes(q) || s.db.customers[o.cust].name.toLowerCase().includes(q) || (s.db.details[o.id]?.docs ?? []).some((d) => d.no.toLowerCase().includes(q)));
  const cus = !q || !canSales ? [] : Object.values(s.db.customers).filter((c) => (c.id + c.name).toLowerCase().includes(q));
  const prs = !q ? [] : s.db.products.filter((p) => (p.id + p.name).toLowerCase().includes(q));
  return (
    <>
      <PageHeader code="A-07" title={`ผลการค้นหา “${raw}”`} sub="แสดงเฉพาะข้อมูลที่ตำแหน่งของคุณมีสิทธิ์เห็น" />
      {!ords.length && !cus.length && !prs.length ? (
        <div className="card"><Empty icon="search" title="ไม่พบข้อมูลที่ค้นหา"><p>ลองค้นด้วยเลขที่เอกสาร เช่น TX-256911-0001 หรือ SO-256911-0001</p></Empty></div>
      ) : (
        <div className="stack">
          {ords.length > 0 && <Card title={`ออเดอร์และเอกสาร (${ords.length})`} body={false}><table className="t"><tbody>{ords.map((o) => <tr key={o.id} className="click" onClick={() => nav(`/orders/${o.id}`)}><td>{o.id}</td><td>{s.db.customers[o.cust].name}</td><td className="num">{fmt(o.total)}</td><td><StatusBadge st={o.st} /></td></tr>)}</tbody></table></Card>}
          {cus.length > 0 && <Card title={`ลูกค้า (${cus.length})`} body={false}><table className="t"><tbody>{cus.map((c) => <tr key={c.id} className="click" onClick={() => nav('/customers')}><td>{c.id}</td><td>{c.name}</td><td>{c.type}</td><td>{c.branch}</td></tr>)}</tbody></table></Card>}
          {prs.length > 0 && <Card title={`สินค้า (${prs.length})`} body={false}><table className="t"><tbody>{prs.map((p) => <tr key={p.id} className="click" onClick={() => nav('/products')}><td>{p.id}</td><td>{p.name}</td><td className="num">พร้อมขาย {p.avail} แพ็ค</td></tr>)}</tbody></table></Card>}
        </div>
      )}
    </>
  );
}

export function States() {
  return (
    <>
      <PageHeader code="A-08" title="สถานะพิเศษของระบบ" sub="ตัวอย่างหน้าตาเมื่อไม่มีสิทธิ์ หมดเวลาใช้งาน ไม่มีข้อมูล เชื่อมต่อไม่ได้ และกำลังโหลด" />
      <div className="grid g2">
        <Card title="ไม่มีสิทธิ์เข้าถึง"><Empty icon="lock" title="คุณไม่มีสิทธิ์เข้าหน้านี้" tone="err"><button className="btn pri mt8">กลับหน้าแรก</button></Empty></Card>
        <Card title="เตือนก่อนหมดเวลาใช้งาน (Modal)"><Empty icon="clock" title="นับถอยหลัง 60 วินาทีจริง"><button className="btn pri" onClick={() => openModal({ type: 'timeout' })}>แสดงหน้าต่างเตือน</button></Empty></Card>
        <Card title="ไม่มีข้อมูล (Empty State)"><Empty icon="users" title="ยังไม่มีลูกค้า"><p>เพิ่มลูกค้าคนแรกเพื่อเริ่มออกใบเสนอราคา</p><button className="btn pri"><Icon n="plus" s={16} />เพิ่มลูกค้าคนแรก</button></Empty></Card>
        <Card title="ข้อผิดพลาดการเชื่อมต่อ"><Empty icon="wifi" title="เชื่อมต่อระบบไม่ได้ กรุณาลองใหม่" tone="warn"><button className="btn pri" onClick={() => toast('กำลังลองเชื่อมต่อใหม่…')}>ลองใหม่</button></Empty></Card>
        <div className="card" style={{ gridColumn: '1/-1' }}><div className="card-h"><h3>กำลังโหลด (Skeleton)</h3></div><div className="card-b">
          <div className="grid g4 mb12">{[0, 1, 2, 3].map((i) => <div key={i} className="skel" style={{ height: 84 }} />)}</div>
          {[0, 1, 2, 3, 4].map((i) => <div key={i} className="skel" style={{ height: 18, marginBottom: 10 }} />)}
        </div></div>
      </div>
    </>
  );
}
