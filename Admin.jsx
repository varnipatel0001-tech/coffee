import {useEffect,useState} from 'react';import {supabase,configured} from './supabase.js';
export default function Admin(){
 const [session,setSession]=useState(null);const [ready,setReady]=useState(false);
 const [email,setEmail]=useState('');const [pw,setPw]=useState('');const [err,setErr]=useState('');
 const [rows,setRows]=useState([]);const [open,setOpen]=useState(null);const [loading,setLoading]=useState(false);
 useEffect(()=>{if(!configured)return setReady(true);
  supabase.auth.getSession().then(({data})=>{setSession(data.session);setReady(true)});
  const{data:l}=supabase.auth.onAuthStateChange((_e,s)=>setSession(s));return()=>l.subscription.unsubscribe()},[]);
 useEffect(()=>{if(!session)return;setLoading(true);
  supabase.from('hangout_responses').select('*').order('submitted_at',{ascending:false}).then(({data,error})=>{
   setLoading(false);if(error)setErr('Could not load responses (is this the admin account?).');else setRows(data)})},[session]);
 const login=async e=>{e.preventDefault();setErr('');
  const{error}=await supabase.auth.signInWithPassword({email,password:pw});if(error)setErr('Sign-in failed.')};
 if(!ready)return <main className="shell"><p>Loading…</p></main>;
 if(!configured)return <main className="shell"><p className="err">Supabase env variables are missing.</p></main>;
 if(!session)return(<main className="shell"><form className="page" onSubmit={login}><h1>Admin</h1>
  <label className="field">Email<input type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
  <label className="field">Password<input type="password" autoComplete="current-password" value={pw} onChange={e=>setPw(e.target.value)} required/></label>
  {err&&<p role="alert" className="err">{err}</p>}<button className="btn primary">Sign in</button></form></main>);
 return(<main className="shell"><section className="page"><h1>Responses</h1>
  <button className="link" onClick={()=>supabase.auth.signOut()}>Sign out</button>
  {err&&<p role="alert" className="err">{err}</p>}{loading&&<p role="status">Loading…</p>}
  {!loading&&!err&&rows.length===0&&<p>No responses yet.</p>}
  <ul className="list">{rows.map(r=>(<li key={r.id}><button className="item" onClick={()=>setOpen(open===r.id?null:r.id)} aria-expanded={open===r.id}>
   <span className="name">{r.response==='YES'?'Yes ☕':'Maybe another time'}</span><span className="desc">{new Date(r.submitted_at).toLocaleString()}</span></button>
   {open===r.id&&<dl className="receipt"><dt>Café</dt><dd>{r.custom_location||r.selected_location||'—'}</dd><dt>Date</dt><dd>{r.selected_date||'—'}</dd>
   <dt>Time</dt><dd>{r.selected_time||'—'}</dd><dt>Message</dt><dd>{r.additional_message||'—'}</dd><dt>Submitted</dt><dd>{new Date(r.submitted_at).toLocaleString()}</dd></dl>}</li>))}</ul></section></main>)}
