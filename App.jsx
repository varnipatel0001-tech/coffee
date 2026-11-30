import {useRef,useState} from 'react';
import {supabase,configured} from './supabase.js';

const PLACES=[
 ['Nothing Before Coffee','Coffee first, everything else later.'],
 ['Pi by 2 Cafe','A little return to where it all started.'],
 ['House of Earth Monk',"Let's try somewhere different."],
 ['Something else?',"You pick. I'm listening."]];
const TIMES=['11 AM','12 PM','2 PM','3 PM','4 PM','5 PM','6 PM','Custom'];
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pretty=s=>new Date(s+'T00:00').toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric',year:'numeric'});
const fmtTime=t=>{const[h,m]=t.split(':').map(Number);return `${h%12||12}:${String(m).padStart(2,'0')} ${h<12?'AM':'PM'}`};

function Cup(){return(<svg className="cup" viewBox="0 0 200 170" role="img" aria-label="Hand-drawn coffee cup with steam">
<path d="M70 20c-10 14 10 20 0 34M100 14c-10 14 10 20 0 34M130 20c-10 14 10 20 0 34" fill="none" stroke="#8D535A" strokeWidth="2.5" strokeLinecap="round"/>
<path d="M40 70h120v36a50 50 0 0 1-50 50h-20a50 50 0 0 1-50-50z" fill="#F6F1E9" stroke="#49372F" strokeWidth="3"/>
<path d="M160 82h14a16 16 0 0 1 0 32h-18" fill="none" stroke="#49372F" strokeWidth="3"/>
<ellipse cx="100" cy="72" rx="58" ry="8" fill="#49372F"/><path d="M52 120q48 18 96 0" fill="none" stroke="#D9B8B1" strokeWidth="4"/>
<ellipse cx="100" cy="164" rx="70" ry="5" fill="#D9B8B1"/></svg>)}

function Invitation({onYes,onMaybe}){
 const yesRef=useRef(null);const [pos,setPos]=useState(null);const [tries,setTries]=useState(0);
 const dodge=e=>{e&&e.preventDefault&&e.preventDefault();
  const w=window.innerWidth,h=window.innerHeight,bw=110,bh=48,y=yesRef.current.getBoundingClientRect();
  let p;for(let i=0;i<40;i++){p={x:8+Math.random()*(w-bw-16),y:8+Math.random()*(h-bh-16)};
   const hit=p.x<y.right+24&&p.x+bw>y.left-24&&p.y<y.bottom+24&&p.y+bh>y.top-24;if(!hit)break;}
  setPos(p);setTries(t=>t+1)};
 return(<section className="page">
  <p className="hand">An invitation for Rahi ♡</p>
  <h1>Hey Rahi.</h1><h2>Two Hours Weren't Enough… ☕</h2>
  <figure className="polaroid"><Cup/><figcaption className="hand">coffee, round two?</figcaption></figure>
  <p className="lead">I had a really nice time with you last time. Funny how two hours of conversation can feel so short. Would you be up for doing that again?</p>
  <div className="btnrow">
   <button ref={yesRef} className="btn primary" onClick={onYes}>YES, LET'S GO ☕</button>
   <button className="btn ghost" style={pos?{position:'fixed',left:pos.x,top:pos.y,zIndex:20,width:110}:undefined}
    onPointerEnter={e=>e.pointerType==='mouse'&&dodge(e)} onPointerDown={dodge} onClick={dodge}>NO 🙃</button>
  </div>
  {tries>=6&&<div role="status" className="tease"><p className="hand">Hehe, you really thought I'd make this easy? 😂</p>
   <button className="link" onClick={onMaybe}>Or… maybe another time?</button></div>}
  <p className="hand compliment">You looked really pretty last time. As always.</p>
 </section>)}

function Places({sel,setSel,custom,setCustom,next}){
 const [err,setErr]=useState('');
 const go=()=>{if(sel==null)return setErr('Pick a place to continue.');
  if(sel===3&&!custom.trim())return setErr('Tell me where you have in mind.');next()};
 return(<section className="page"><h1 className="shout">WAIT. WHAT?! YOU SAID YES!!!</h1>
  <p className="lead">Okay, now this made my day. 🥹</p><h2>Where are we going this time?</h2>
  <div role="radiogroup" aria-label="Choose a café" className="menu">
  {PLACES.map(([n,d],i)=>(<button key={n} role="radio" aria-checked={sel===i} className={'item'+(sel===i?' on':'')} onClick={()=>{setSel(i);setErr('')}}>
   <span className="name">{n}</span><span className="dots"/><span className="desc">{d}</span></button>))}</div>
  {sel===3&&<label className="field">Your pick<input value={custom} maxLength={120} onChange={e=>setCustom(e.target.value)} placeholder="Café name or area" autoFocus/></label>}
  {err&&<p role="alert" className="err">{err}</p>}
  <p className="hand">Honestly, the place doesn't matter as much as the company.</p>
  <button className="btn primary" onClick={go}>Next</button></section>)}

function Calendar({value,onChange}){
 const today=new Date();today.setHours(0,0,0,0);const [m,setM]=useState(new Date(today.getFullYear(),today.getMonth(),1));
 const first=m.getDay(),days=new Date(m.getFullYear(),m.getMonth()+1,0).getDate();
 const atNow=m.getFullYear()===today.getFullYear()&&m.getMonth()===today.getMonth();
 const shift=n=>setM(new Date(m.getFullYear(),m.getMonth()+n,1));
 return(<div className="cal"><div className="calhead">
  <button aria-label="Previous month" disabled={atNow} onClick={()=>shift(-1)}>‹</button>
  <strong>{m.toLocaleDateString('en-US',{month:'long',year:'numeric'})}</strong>
  <button aria-label="Next month" onClick={()=>shift(1)}>›</button></div>
  <div className="grid" role="grid">{'SMTWTFS'.split('').map((d,i)=><span key={i} className="dow" aria-hidden>{d}</span>)}
  {Array.from({length:first},(_,i)=><span key={'b'+i}/>)}
  {Array.from({length:days},(_,i)=>{const d=new Date(m.getFullYear(),m.getMonth(),i+1),past=d<=today&&iso(d)!==iso(today)||d<today,s=iso(d);
   return <button key={s} disabled={past} aria-pressed={value===s} aria-label={pretty(s)} className={'day'+(value===s?' on':'')} onClick={()=>onChange(s)}>{i+1}</button>})}
  </div></div>)}

function When({date,setDate,time,setTime,customTime,setCustomTime,msg,setMsg,next,back}){
 const [err,setErr]=useState('');
 const go=()=>{if(!date)return setErr('Choose a date.');if(!time)return setErr('Choose a time.');
  if(time==='Custom'&&!customTime)return setErr('Enter your custom time.');next()};
 return(<section className="page"><h1>Pick a date</h1><Calendar value={date} onChange={d=>{setDate(d);setErr('')}}/>
  <div className="chips" role="radiogroup" aria-label="Time">{TIMES.map(t=>(
   <button key={t} role="radio" aria-checked={time===t} className={'chip'+(time===t?' on':'')} onClick={()=>{setTime(t);setErr('')}}>{t}</button>))}</div>
  {time==='Custom'&&<label className="field">Custom time<input type="time" value={customTime} onChange={e=>setCustomTime(e.target.value)}/></label>}
  <label className="field">Anything else I should know?<textarea rows={3} maxLength={500} value={msg} onChange={e=>setMsg(e.target.value)}/></label>
  {err&&<p role="alert" className="err">{err}</p>}
  <p className="hand">Your schedule, your choice. We'll figure it out.</p>
  <div className="btnrow"><button className="btn ghost" onClick={back}>Back</button><button className="btn primary" onClick={go}>Review</button></div></section>)}

function Review({s,onConfirm,back,status,error}){
 const loc=s.sel===3?s.custom.trim():PLACES[s.sel]?.[0];const time=s.time==='Custom'?fmtTime(s.customTime):s.time;
 const ok=loc&&s.date&&time;
 return(<section className="page"><h1>Does this look right?</h1>
  <dl className="receipt"><dt>Café</dt><dd>{loc||'—'}</dd><dt>Date</dt><dd>{s.date?pretty(s.date):'—'}</dd><dt>Time</dt><dd>{time||'—'}</dd>
  <dt>Note</dt><dd>{s.msg.trim()||'—'}</dd></dl>
  <p className="fine">When you confirm, these selections are saved and shared with me. Nothing else about you is collected.</p>
  {!ok&&<p role="alert" className="err">Something's missing. Go back and fill in all selections.</p>}
  {status==='error'&&<p role="alert" className="err">{error}</p>}
  <div className="btnrow"><button className="btn ghost" onClick={back} disabled={status==='loading'}>Go back and edit</button>
  <button className="btn primary" disabled={!ok||status==='loading'} onClick={()=>onConfirm({loc,time})}>{status==='loading'?'Saving…':status==='error'?'Try again':'Looks good! Confirm ☕'}</button></div></section>)}

function Final({maybe}){return(<section className="page letter"><h1>{maybe?'No rush at all.':'Well, this is exciting.'}</h1>
 <p className="sent" role="status">{maybe?'Your answer was sent.':'Your plan was sent to me. ✓'}</p>
 <div className="paper"><p>Rahi,</p><p>I genuinely enjoyed our last conversation.</p>
 <p>I really like your personality, the way you express yourself, your dressing sense, your smile and all those little things that make you you.</p>
 <p>You're genuinely beautiful, both in the way you look and the way you carry yourself.</p>
 <p>I'd love to get to know you better, one coffee at a time.</p><p>Until then, take care. ♡</p>
 <p className="hand sign">— Someone looking forward to another coffee.</p></div></section>)}

export default function App(){
 const [step,setStep]=useState(1);const [maybe,setMaybe]=useState(false);
 const [s,setS]=useState({sel:null,custom:'',date:'',time:'',customTime:'',msg:''});
 const [status,setStatus]=useState('idle');const [error,setError]=useState('');
 const set=k=>v=>setS(o=>({...o,[k]:v}));const go=n=>{setStep(n);window.scrollTo(0,0)};
 const save=async row=>{
  if(!configured){setStatus('error');setError('Backend is not configured yet (missing Supabase env variables).');return false}
  setStatus('loading');setError('');
  const{error:e}=await supabase.from('hangout_responses').insert(row);
  if(e){setStatus('error');setError("Couldn't save your answer. Check your connection and try again.");return false}
  setStatus('success');return true};
 const confirm=async({loc,time})=>{
  const ok=await save({response:'YES',selected_location:s.sel===3?'Something else?':PLACES[s.sel][0],custom_location:s.sel===3?s.custom.trim():null,
   selected_date:s.date,selected_time:time,additional_message:s.msg.trim()||null});if(ok)go(5)};
 const sayMaybe=async()=>{if(await save({response:'MAYBE_ANOTHER_TIME'})){setMaybe(true);go(5)}};
 return(<main className="shell"><div className="stamp" aria-hidden>☕ one more coffee</div>
  <div key={step} className="fade">
  {step===1&&<Invitation onYes={()=>go(2)} onMaybe={sayMaybe}/>}
  {step===2&&<Places sel={s.sel} setSel={set('sel')} custom={s.custom} setCustom={set('custom')} next={()=>go(3)}/>}
  {step===3&&<When {...s} setDate={set('date')} setTime={set('time')} setCustomTime={set('customTime')} setMsg={set('msg')} next={()=>go(4)} back={()=>go(2)}/>}
  {step===4&&<Review s={s} status={status} error={error} onConfirm={confirm} back={()=>{setStatus('idle');go(3)}}/>}
  {step===5&&<Final maybe={maybe}/>}</div>
  {step===1&&status==='error'&&<p role="alert" className="err">{error}</p>}
  {step===1&&status==='loading'&&<p role="status" className="fine">Saving…</p>}
 </main>)}
