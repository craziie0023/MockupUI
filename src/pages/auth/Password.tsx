/** A-02 ลืมรหัสผ่าน / ตั้งรหัสผ่านใหม่ / ตั้งรหัสครั้งแรก */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../components/Icon';
import { setRole, toast } from '../../store';
import { AuthBrand, AuthLayout } from './AuthLayout';

type View = 'forgot' | 'sent' | 'reset' | 'first';

function NewPassword({ button, onDone }: { button: string; onDone: () => void }) {
  const [a, setA] = useState('');
  const [b, setB] = useState('');
  const ok = { len: a.length >= 8, let: /[A-Za-zก-๙]/.test(a), dig: /\d/.test(a), eq: a.length > 0 && a === b };
  const rules: [keyof typeof ok, string][] = [['len', 'อย่างน้อย 8 ตัวอักษร'], ['let', 'มีตัวอักษร'], ['dig', 'มีตัวเลข'], ['eq', 'ยืนยันรหัสตรงกัน']];
  return (
    <div className="fg">
      <div className="f"><label className="req" htmlFor="pw1">รหัสผ่านใหม่</label><input id="pw1" className="in" type="password" value={a} onChange={(e) => setA(e.target.value)} /></div>
      <div className="f"><label className="req" htmlFor="pw2">ยืนยันรหัสผ่านใหม่</label><input id="pw2" className="in" type="password" value={b} onChange={(e) => setB(e.target.value)} /></div>
      <ul className="ck">{rules.map(([k, l]) => <li key={k} className={ok[k] ? 'ok' : ''}>{l}</li>)}</ul>
      <button className="btn pri block lg" disabled={!Object.values(ok).every(Boolean)} onClick={onDone}>{button}</button>
    </div>
  );
}

export default function Password() {
  const nav = useNavigate();
  const [view, setView] = useState<View>('forgot');
  const [email, setEmail] = useState('');
  const [err, setErr] = useState('');
  const views: [View, string][] = [['forgot', 'ลืมรหัสผ่าน'], ['sent', 'ส่งลิงก์แล้ว'], ['reset', 'ตั้งรหัสใหม่'], ['first', 'ตั้งรหัสครั้งแรก']];
  const demo = (
    <div className="demo"><h4>ตัวช่วย Mockup: เลือกหน้าย่อยของ A-02</h4>
      <div className="stack">{views.map(([k, l]) => <button key={k} className={`btn sm block ${view === k ? 'pri' : ''}`} onClick={() => setView(k)}>{l}</button>)}</div></div>
  );
  let body;
  if (view === 'forgot') body = (
    <>
      <h2 className="au-t">ลืมรหัสผ่าน</h2><p className="hint" style={{ margin: '0 0 16px' }}>กรอกอีเมลที่ใช้กับระบบ เราจะส่งลิงก์สำหรับตั้งรหัสผ่านใหม่ให้</p>
      <form className="fg" onSubmit={(e) => { e.preventDefault(); if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('กรุณากรอกอีเมลให้ถูกต้อง'); setErr(''); setView('sent'); }}>
        <div className="f"><label className="req" htmlFor="fg-e">อีเมล</label><input id="fg-e" className="in" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.com" />{err && <div className="err-t">{err}</div>}</div>
        <button className="btn pri block lg" type="submit">ส่งลิงก์ตั้งรหัสผ่านใหม่</button>
      </form>
      <p className="center mt16"><a onClick={() => nav('/login')}>← กลับไปหน้าเข้าสู่ระบบ</a></p>
    </>
  );
  else if (view === 'sent') body = (
    <>
      <div className="center"><div className="ok-ic"><Icon n="mail" s={36} /></div><h2 className="au-t">ส่งลิงก์ไปที่อีเมลแล้ว</h2>
        <p className="hint">ส่งลิงก์ตั้งรหัสผ่านใหม่ไปที่ <b>{email || 'somying@sm-factory.example'}</b> แล้ว<br />หากไม่พบอีเมล ให้ตรวจในกล่องจดหมายขยะ หรือติดต่อเจ้าของกิจการเพื่อรีเซ็ตรหัสผ่าน</p></div>
      <div className="stack mt16"><button className="btn pri block lg" onClick={() => nav('/login')}>กลับไปหน้าเข้าสู่ระบบ</button><button className="btn block" onClick={() => toast('ส่งลิงก์อีกครั้งแล้ว')}>ส่งอีกครั้ง</button></div>
    </>
  );
  else if (view === 'reset') body = (
    <>
      <h2 className="au-t">ตั้งรหัสผ่านใหม่</h2><p className="hint" style={{ margin: '0 0 16px' }}>สำหรับบัญชี somying@sm-factory.example</p>
      <NewPassword button="บันทึกรหัสผ่านใหม่" onDone={() => { toast('ตั้งรหัสผ่านใหม่เรียบร้อย กรุณาเข้าสู่ระบบ'); nav('/login'); }} />
    </>
  );
  else body = (
    <>
      <h2 className="au-t">ตั้งรหัสผ่านครั้งแรก</h2>
      <div className="card-b" style={{ background: 'var(--bg)', borderRadius: 8, margin: '8px 0 16px' }}>
        <dl className="kv"><dt>ชื่อ</dt><dd>สมศักดิ์ ส่งไว</dd><dt>ตำแหน่ง</dt><dd>ฝ่ายจัดส่ง</dd><dt>อีเมล</dt><dd>somsak@sm-factory.example</dd></dl>
        <div className="hint mt8">คุณเสเชิญเข้าใช้ระบบเมื่อ 21 พ.ย. 2569</div></div>
      <NewPassword button="ตั้งรหัสผ่านและเข้าสู่ระบบ" onDone={() => { setRole('driver'); toast('เข้าสู่ระบบในชื่อ สมศักดิ์ ส่งไว'); nav('/m/jobs'); }} />
    </>
  );
  return <AuthLayout demo={demo}><AuthBrand />{body}</AuthLayout>;
}
