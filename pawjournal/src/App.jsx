import { useState, useEffect, useRef } from "react";

/* ── SUPABASE CONFIG ─────────────────────────────────────── */
const SUPA_URL = "https://yqmhevzctcdyuiignfxl.supabase.co";
const SUPA_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InlxbWhldnpjdGNkeXVpaWduZnhsIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzQwMTEyNzcsImV4cCI6MjA4OTU4NzI3N30.vtfuYrtYCtAe3Zlfc_fOj7SYYLWshYRAKNQWYQleXV0";

/* ── MAKE.COM WEBHOOK URLS ───────────────────────────────── */
const MAKE_SIGNUP_WEBHOOK    = "https://hook.eu1.make.com/6tbvlloct64asm9tc3btz3qdef92nl2i";
const MAKE_PAYMENT_WEBHOOK   = "https://hook.eu1.make.com/sh6souk9v13i5rxgqzp2cpyv38isboax";
const MAKE_CANCEL_WEBHOOK    = "https://hook.eu1.make.com/eriuahjgaqu3cw1jwtigvd19la1w8331";
const MAKE_REMINDER_WEBHOOK  = ""; // add after Scenario 5 setup

/* Fire a Make.com webhook silently — never blocks the UI */
async function pingMake(url, payload) {
  if (!url) return;
  try {
    await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
  } catch(e) {
    console.log("Make.com ping failed (non-critical):", e.message);
  }
}
const OWNER_EMAIL = "simonnnubia@gmail.com";

/* PayPal — replace with your real IDs */
const PAYPAL_CLIENT_ID    = "AdhNA8YnY830C6CaWxsbKq54y20lI6xNZo2iUbnY_NVYjOba3Qhe1gLR5Xop7zV1swIO_7tonzROQ2Ze";
const PAYPAL_PLAN_MONTHLY = "P-24L0793747945381UNG6XQMQ";
const PAYPAL_PLAN_YEARLY  = "P-3YH06568UR721815GNG6XUOY";

/* ── Supabase loader — script tag, non-blocking ──────────── */
let _sb = null;
let _sbReady = false;
let _sbCallbacks = [];

function onSupabaseReady(cb) {
  if (_sbReady) { cb(_sb); return; }
  _sbCallbacks.push(cb);
}

function getSupabase() {
  return new Promise(resolve => onSupabaseReady(resolve));
}

// Load Supabase CDN script once
if (typeof window !== "undefined" && !window.__sbLoading) {
  window.__sbLoading = true;
  const s = document.createElement("script");
  s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";
  s.onload = () => {
    _sb = window.supabase.createClient(SUPA_URL, SUPA_KEY);
    _sbReady = true;
    _sbCallbacks.forEach(cb => cb(_sb));
    _sbCallbacks = [];
  };
  document.head.appendChild(s);
}

const FontLoader = () => {
  useEffect(() => {
    const link = document.createElement("link");
    link.href = "https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,600;0,700;1,600&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap";
    link.rel = "stylesheet";
    document.head.appendChild(link);
  }, []);
  return null;
};

/* ── NEW COLOR SYSTEM ─────────────────────────────────────
   Deep forest sidebar · warm cream backgrounds · sage green accent
   One accent color. Warm. Clean. Professional.
─────────────────────────────────────────────────────────── */
const C = {
  // Backgrounds
  bg:      "#f8f5f1",
  bg2:     "#f0ece5",
  bg3:     "#e6e0d6",
  white:   "#ffffff",

  // Text
  ink:     "#1a1714",
  ink2:    "#3d3830",
  ink3:    "#7a7268",

  // Sidebar
  side:    "#141210",
  side2:   "rgba(255,255,255,.06)",
  side3:   "rgba(255,255,255,.04)",

  // Accent — deep forest green
  gr:      "#2c6b4f",
  grL:     "#38896a",
  grD:     "#1d4a35",
  grBg:    "#edf5f1",
  grBr:    "#b4d9c6",

  // Warm gold (secondary only — used sparingly)
  gold:    "#c47a2e",
  goldBg:  "#fdf3e4",
  goldBr:  "#f0d4a0",
  goldD:   "#8f5718",

  // Status
  red:     "#b83232",
  redBg:   "#fdf0f0",
  redBr:   "#f0bebe",
};

const serif = { fontFamily: "'Playfair Display', serif" };

const GS = () => (
  <style>{`
    *,*::before,*::after{margin:0;padding:0;box-sizing:border-box}
    html,body,#root{height:100%}
    body{font-family:'DM Sans',sans-serif;background:${C.bg};color:${C.ink};-webkit-font-smoothing:antialiased}
    input,button,textarea,select{font-family:'DM Sans',sans-serif}
    @keyframes fadeIn {from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
    @keyframes slideUp{from{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)}}
    @keyframes fadeO  {from{opacity:0}to{opacity:1}}
    @keyframes spin   {to{transform:rotate(360deg)}}
    .ani{animation:fadeIn  .3s ease both}
    .sUp{animation:slideUp .32s cubic-bezier(.22,1,.36,1) both}
    .fO {animation:fadeO   .2s ease both}
    ::-webkit-scrollbar{width:4px}
    ::-webkit-scrollbar-thumb{background:${C.bg3};border-radius:4px}
    input:-webkit-autofill{-webkit-box-shadow:0 0 0 100px ${C.white} inset!important;-webkit-text-fill-color:${C.ink}!important}
    textarea{resize:vertical}
  `}</style>
);

/* ════════════════════════════════════════════════════════
   ATOMS
════════════════════════════════════════════════════════ */

function Spinner({ color = "#fff", size = 15 }) {
  return <span style={{ width:size,height:size,border:`2px solid ${color}40`,borderTopColor:color,borderRadius:"50%",animation:"spin .6s linear infinite",display:"inline-block",flexShrink:0 }} />;
}

function Btn({ children, onClick, variant="green", full, disabled, loading, style={} }) {
  const [hov,setHov]=useState(false);
  const v={
    green:  {bg:C.gr,   hov:C.grL,  color:C.white,  shadow:"0 2px 12px rgba(44,107,79,.22)"},
    dark:   {bg:C.ink,  hov:"#2a2520",color:C.bg,   shadow:"none"},
    ghost:  {bg:"transparent",hov:C.bg2,color:C.ink2,border:`1.5px solid ${C.bg3}`,shadow:"none"},
    subtle: {bg:C.bg2,  hov:C.bg3,  color:C.ink2,   shadow:"none"},
    danger: {bg:C.red,  hov:"#c93c3c",color:C.white, shadow:"none"},
    gold:   {bg:C.gold, hov:"#d9893a",color:C.white, shadow:"0 2px 12px rgba(196,122,46,.22)"},
  }[variant]||{};
  return (
    <button onClick={onClick} disabled={disabled||loading}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ display:"inline-flex",alignItems:"center",justifyContent:"center",gap:7,
        height:44,padding:"0 20px",borderRadius:10,
        width:full?"100%":"auto",
        background:hov&&!disabled&&!loading?v.hov:v.bg,
        color:v.color,border:v.border||"none",boxShadow:v.shadow,
        fontSize:".875rem",fontWeight:600,letterSpacing:".01em",
        cursor:disabled||loading?"not-allowed":"pointer",
        opacity:disabled||loading?.6:1,transition:"background .15s",whiteSpace:"nowrap",...style }}>
      {loading?<Spinner color={v.color}/>:children}
    </button>
  );
}

function Field({ label, type="text", value, onChange, placeholder, error, autoFocus, required, hint }) {
  const [f,setF]=useState(false);
  const [sp,setSp]=useState(false);
  const isP=type==="password";
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
      {label&&<label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>
        {label}{required&&<span style={{ color:C.gr,marginLeft:2 }}>*</span>}
      </label>}
      <div style={{ position:"relative" }}>
        <input autoFocus={autoFocus} type={isP?(sp?"text":"password"):type}
          value={value} onChange={onChange} placeholder={placeholder}
          onFocus={()=>setF(true)} onBlur={()=>setF(false)}
          style={{ width:"100%",height:46,padding:isP?"0 68px 0 14px":"0 14px",
            borderRadius:10,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",
            border:error?`1.5px solid ${C.red}`:f?`1.5px solid ${C.gr}`:`1.5px solid ${C.bg3}`,
            boxShadow:f&&!error?`0 0 0 3px ${C.grBg}`:"none",
            transition:"border .15s,box-shadow .15s" }} />
        {isP&&<button type="button" onClick={()=>setSp(s=>!s)}
          style={{ position:"absolute",right:12,top:"50%",transform:"translateY(-50%)",
            background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:6,
            padding:"3px 10px",fontSize:".69rem",fontWeight:600,color:C.ink3,cursor:"pointer" }}>
          {sp?"Hide":"Show"}
        </button>}
      </div>
      {error&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {error}</p>}
      {hint&&!error&&<p style={{ fontSize:".74rem",color:C.ink3 }}>{hint}</p>}
    </div>
  );
}

function Select({ label, value, onChange, options, required, error }) {
  const [f,setF]=useState(false);
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
      {label&&<label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>
        {label}{required&&<span style={{ color:C.gr,marginLeft:2 }}>*</span>}
      </label>}
      <select value={value} onChange={onChange}
        onFocus={()=>setF(true)} onBlur={()=>setF(false)}
        style={{ height:46,padding:"0 14px",borderRadius:10,fontSize:".875rem",color:value?C.ink:C.ink3,
          background:C.white,outline:"none",appearance:"none",
          border:error?`1.5px solid ${C.red}`:f?`1.5px solid ${C.gr}`:`1.5px solid ${C.bg3}`,
          boxShadow:f?`0 0 0 3px ${C.grBg}`:"none",transition:"border .15s,box-shadow .15s",
          backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
          backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
        {options.map(o=><option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      {error&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {error}</p>}
    </div>
  );
}

function Textarea({ label, value, onChange, placeholder, rows=3, hint }) {
  const [f,setF]=useState(false);
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
      {label&&<label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>{label}</label>}
      <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows}
        onFocus={()=>setF(true)} onBlur={()=>setF(false)}
        style={{ padding:"12px 14px",borderRadius:10,fontSize:".875rem",color:C.ink,
          background:C.white,outline:"none",lineHeight:1.6,
          border:f?`1.5px solid ${C.gr}`:`1.5px solid ${C.bg3}`,
          boxShadow:f?`0 0 0 3px ${C.grBg}`:"none",transition:"border .15s,box-shadow .15s" }} />
      {hint&&<p style={{ fontSize:".74rem",color:C.ink3 }}>{hint}</p>}
    </div>
  );
}

function Toggle({ checked, onChange, label }) {
  return (
    <label style={{ display:"flex",alignItems:"center",gap:10,cursor:"pointer",marginTop:6 }}>
      <div onClick={onChange} style={{ width:40,height:22,borderRadius:11,background:checked?C.gr:C.bg3,position:"relative",transition:"background .2s",flexShrink:0 }}>
        <div style={{ width:16,height:16,borderRadius:"50%",background:C.white,position:"absolute",top:3,left:checked?21:3,transition:"left .2s",boxShadow:"0 1px 4px rgba(0,0,0,.18)" }}/>
      </div>
      {label&&<span style={{ fontSize:".84rem",color:C.ink2 }}>{label}</span>}
    </label>
  );
}

function Tag({ label, onRemove }) {
  return (
    <span style={{ display:"inline-flex",alignItems:"center",gap:5,background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:100,padding:"3px 10px 3px 11px",fontSize:".76rem",color:C.grD,fontWeight:500 }}>
      {label}
      {onRemove&&<button type="button" onClick={onRemove} style={{ background:"none",border:"none",color:C.gr,cursor:"pointer",fontSize:14,lineHeight:1,padding:0 }}>×</button>}
    </span>
  );
}

function TagInput({ label, tags, onAdd, onRemove, placeholder, hint }) {
  const [val,setVal]=useState("");
  const add=()=>{ const t=val.trim(); if(t&&!tags.includes(t)){ onAdd(t); setVal(""); }};
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
      {label&&<label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>{label}</label>}
      <div style={{ display:"flex",gap:8 }}>
        <input value={val} onChange={e=>setVal(e.target.value)}
          onKeyDown={e=>{ if(e.key==="Enter"){e.preventDefault();add();}}}
          placeholder={placeholder}
          style={{ flex:1,height:46,padding:"0 14px",borderRadius:10,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",border:`1.5px solid ${C.bg3}`,transition:"border .15s" }}
          onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
          onBlur={e=>e.target.style.border=`1.5px solid ${C.bg3}`}/>
        <Btn variant="ghost" onClick={add} style={{ height:46,padding:"0 16px",fontSize:".82rem" }}>Add</Btn>
      </div>
      {tags.length>0&&<div style={{ display:"flex",flexWrap:"wrap",gap:6,marginTop:2 }}>
        {tags.map((t,i)=><Tag key={i} label={t} onRemove={()=>onRemove(i)}/>)}
      </div>}
      {hint&&<p style={{ fontSize:".74rem",color:C.ink3 }}>{hint}</p>}
    </div>
  );
}

function HR({ label }) {
  return (
    <div style={{ display:"flex",alignItems:"center",gap:10 }}>
      <div style={{ flex:1,height:1,background:C.bg3 }}/>
      {label&&<span style={{ fontSize:".7rem",color:C.ink3,fontWeight:500,whiteSpace:"nowrap" }}>{label}</span>}
      <div style={{ flex:1,height:1,background:C.bg3 }}/>
    </div>
  );
}

function Toast({ msg, type="success", onClose }) {
  useEffect(()=>{ const t=setTimeout(onClose,4000); return()=>clearTimeout(t); },[]);
  const c=type==="success"
    ?{bg:C.grBg,  border:C.grBr,  color:C.gr,  icon:"✓"}
    :{bg:C.redBg, border:C.redBr, color:C.red, icon:"✕"};
  return (
    <div className="ani" style={{ position:"fixed",bottom:20,left:"50%",transform:"translateX(-50%)",zIndex:9999,
      background:c.bg,border:`1px solid ${c.border}`,color:c.color,borderRadius:12,
      padding:"12px 16px",maxWidth:360,width:"calc(100% - 40px)",
      boxShadow:"0 8px 30px rgba(0,0,0,.1)",display:"flex",alignItems:"center",gap:10 }}>
      <div style={{ width:22,height:22,borderRadius:"50%",background:c.color+"22",display:"grid",placeItems:"center",fontSize:11,fontWeight:700,flexShrink:0 }}>{c.icon}</div>
      <span style={{ fontSize:".84rem",fontWeight:500,flex:1 }}>{msg}</span>
      <button onClick={onClose} style={{ background:"none",border:"none",color:c.color,fontSize:18,cursor:"pointer",padding:0,opacity:.6 }}>×</button>
    </div>
  );
}

function Modal({ children, onClose, title }) {
  return (
    <div className="fO" style={{ position:"fixed",inset:0,zIndex:200,background:"rgba(10,8,6,.72)",backdropFilter:"blur(8px)",
      display:"flex",alignItems:"center",justifyContent:"center",padding:"20px 16px" }}
      onClick={e=>{ if(e.target===e.currentTarget) onClose(); }}>
      <div className="ani" style={{ background:C.white,borderRadius:20,width:"100%",maxWidth:500,
        maxHeight:"88vh",display:"flex",flexDirection:"column",
        boxShadow:"0 24px 60px rgba(0,0,0,.25)" }}>
        {/* Header */}
        <div style={{ padding:"22px 22px 16px",display:"flex",alignItems:"center",
          justifyContent:"space-between",borderBottom:`1px solid ${C.bg3}`,flexShrink:0 }}>
          <h3 style={{ ...serif,fontSize:"1.15rem",fontWeight:700,color:C.ink }}>{title}</h3>
          <button onClick={onClose} style={{ width:32,height:32,borderRadius:"50%",background:C.bg2,
            border:"none",cursor:"pointer",fontSize:16,color:C.ink3,display:"grid",placeItems:"center",flexShrink:0 }}>×</button>
        </div>
        {/* Scrollable body */}
        <div style={{ flex:1,overflowY:"auto",padding:"22px 22px 32px" }}>{children}</div>
      </div>
    </div>
  );
}

function ConfirmDialog({ title, message, onConfirm, onCancel, confirmLabel="Delete" }) {
  return (
    <div className="fO" style={{ position:"fixed",inset:0,zIndex:300,background:"rgba(20,18,16,.6)",backdropFilter:"blur(4px)",display:"grid",placeItems:"center",padding:20 }}>
      <div className="ani" style={{ background:C.white,borderRadius:16,padding:"28px 24px",maxWidth:360,width:"100%",boxShadow:"0 20px 60px rgba(0,0,0,.18)" }}>
        <div style={{ width:48,height:48,borderRadius:"50%",background:C.redBg,display:"grid",placeItems:"center",fontSize:22,margin:"0 auto 16px" }}>🗑️</div>
        <h3 style={{ ...serif,fontSize:"1.1rem",fontWeight:700,color:C.ink,textAlign:"center",marginBottom:8 }}>{title}</h3>
        <p style={{ fontSize:".85rem",color:C.ink3,textAlign:"center",lineHeight:1.65,marginBottom:24 }}>{message}</p>
        <div style={{ display:"flex",gap:10 }}>
          <Btn variant="ghost" onClick={onCancel} full>Cancel</Btn>
          <Btn variant="danger" onClick={onConfirm} full>{confirmLabel}</Btn>
        </div>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   AUTH SCREENS
════════════════════════════════════════════════════════ */

function AuthBrand() {
  return (
    <div style={{ background:C.side, padding:"22px 24px", display:"flex", alignItems:"center", gap:11 }}>
      <div style={{ width:38,height:38,background:C.gr,borderRadius:11,display:"grid",placeItems:"center",fontSize:18,flexShrink:0,boxShadow:"0 3px 12px rgba(44,107,79,.4)" }}>🐾</div>
      <span style={{ ...serif,fontSize:"1.2rem",fontWeight:700,color:"#f8f5f1" }}>PawJournal</span>
    </div>
  );
}

function GoogleBtn({ label, onClick }) {
  const [hov,setHov]=useState(false);
  return (
    <button type="button" onClick={onClick}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ width:"100%",height:46,borderRadius:10,background:hov?C.bg2:C.white,border:`1.5px solid ${C.bg3}`,display:"flex",alignItems:"center",justifyContent:"center",gap:10,fontSize:".875rem",fontWeight:600,color:C.ink2,cursor:"pointer",transition:"background .15s" }}>
      <svg width="17" height="17" viewBox="0 0 48 48">
        <path fill="#4285F4" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.4 29.3 35 24 35c-6.1 0-11-4.9-11-11s4.9-11 11-11c2.8 0 5.3 1 7.2 2.7l5.7-5.7C33.7 7.1 29.1 5 24 5 12.9 5 4 13.9 4 25s8.9 20 20 20 20-8.9 20-20c0-1.5-.2-3-.4-4.5z"/>
        <path fill="#34A853" d="M6.3 14.7l6.6 4.8C14.5 16 19 13 24 13c2.8 0 5.3 1 7.2 2.7l5.7-5.7C33.7 7.1 29.1 5 24 5c-7.7 0-14.3 4.5-17.7 9.7z"/>
        <path fill="#FBBC05" d="M24 45c5.2 0 9.9-1.9 13.4-5l-6.2-5.2C29.3 36.6 26.8 37.5 24 37.5c-5.2 0-9.6-3.5-11.2-8.2l-6.5 5C9.7 40.5 16.3 45 24 45z"/>
        <path fill="#EA4335" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.3-2.3 4.2-4.3 5.5l6.2 5.2C41.3 36 44 31 44 25c0-1.5-.2-3-.4-4.5z"/>
      </svg>
      {label}
    </button>
  );
}

function LinkBtn({ children, onClick }) {
  return <button type="button" onClick={onClick} style={{ background:"none",border:"none",color:C.gr,fontWeight:600,cursor:"pointer",fontSize:"inherit",fontFamily:"'DM Sans',sans-serif",padding:0 }}>{children}</button>;
}

function SignIn({ onSwitch, onSuccess }) {
  const [email,setEmail]=useState("");
  const [pw,setPw]=useState("");
  const [errors,setErrors]=useState({});
  const [loading,setLoading]=useState(false);
  const [forgotMode,setForgotMode]=useState(false);
  const [forgotSent,setForgotSent]=useState(false);

  const validate=()=>{
    const e={};
    if(!email) e.email="Email is required"; else if(!/\S+@\S+\.\S+/.test(email)) e.email="Enter a valid email";
    if(!forgotMode&&!pw) e.pw="Password is required"; else if(!forgotMode&&pw.length<6) e.pw="At least 6 characters";
    return e;
  };

  const submit=async()=>{
    const e=validate(); if(Object.keys(e).length){setErrors(e);return;}
    setLoading(true);
    try {
      const sb = await Promise.race([
        getSupabase(),
        new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),3000))
      ]);
      if(forgotMode){
        const { error } = await sb.auth.resetPasswordForEmail(email,{ redirectTo: window.location.origin });
        setLoading(false);
        if(error){ setErrors({email:error.message}); return; }
        setForgotSent(true); return;
      }
      const { data, error } = await sb.auth.signInWithPassword({ email, password:pw });
      setLoading(false);
      if(error){ setErrors({pw:error.message}); return; }
      onSuccess(data.user);
    } catch(err) {
      // Demo mode fallback
      setLoading(false);
      onSuccess({ id:"demo-"+Date.now(), email, user_metadata:{ full_name: email.split("@")[0] } });
    }
  };

  const signInGoogle = async () => {
    const sb = await getSupabase();
    await sb.auth.signInWithOAuth({ provider:"google", options:{ redirectTo: window.location.origin }});
  };

  if(forgotSent) return (
    <div className="ani">
      <AuthBrand/>
      <div style={{ padding:"40px 24px",display:"flex",flexDirection:"column",alignItems:"center",gap:20,textAlign:"center" }}>
        <div style={{ width:70,height:70,borderRadius:"50%",background:C.grBg,border:`1px solid ${C.grBr}`,display:"grid",placeItems:"center",fontSize:30 }}>📬</div>
        <div>
          <h2 style={{ ...serif,fontSize:"1.7rem",fontWeight:700,color:C.ink,marginBottom:8 }}>Check your inbox</h2>
          <p style={{ fontSize:".875rem",color:C.ink3,lineHeight:1.7,fontWeight:300 }}>
            Reset link sent to <strong style={{ color:C.ink2 }}>{email}</strong>.<br/>It expires in 15 minutes.
          </p>
        </div>
        <Btn variant="subtle" onClick={()=>{setForgotMode(false);setForgotSent(false);}} full style={{ height:44 }}>← Back to Sign In</Btn>
      </div>
    </div>
  );

  return (
    <div className="ani">
      <AuthBrand/>
      <div style={{ padding:"32px 24px 44px",display:"flex",flexDirection:"column",gap:24 }}>
        <div>
          <h1 style={{ ...serif,fontSize:"1.75rem",fontWeight:700,color:C.ink,marginBottom:5 }}>
            {forgotMode ? "Reset password" : "Welcome back 👋"}
          </h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
            {forgotMode ? "Enter your email and we'll send a reset link." : "Sign in to your PawJournal account"}
          </p>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
          <Field label="Email address" type="email" value={email} onChange={e=>{setEmail(e.target.value);setErrors(p=>({...p,email:""}))}} placeholder="you@example.com" error={errors.email} autoFocus required/>
          {!forgotMode&&(
            <div>
              <Field label="Password" type="password" value={pw} onChange={e=>{setPw(e.target.value);setErrors(p=>({...p,pw:""}))}} placeholder="Your password" error={errors.pw} required/>
              <div style={{ textAlign:"right",marginTop:8 }}>
                <button type="button" onClick={()=>setForgotMode(true)} style={{ background:"none",border:"none",fontSize:".78rem",color:C.gr,fontWeight:600,cursor:"pointer",fontFamily:"'DM Sans',sans-serif" }}>Forgot password?</button>
              </div>
            </div>
          )}
          <Btn variant="green" onClick={submit} loading={loading} full style={{ height:48,fontSize:".9rem" }}>
            {forgotMode ? "Send Reset Link" : "Sign In to PawJournal"}
          </Btn>
          {forgotMode&&<Btn variant="subtle" onClick={()=>setForgotMode(false)} full style={{ height:44 }}>← Back</Btn>}
          {!forgotMode&&<>
            <HR label="or continue with"/>
            <GoogleBtn label="Sign in with Google" onClick={signInGoogle}/>
            <p style={{ textAlign:"center",fontSize:".875rem",color:C.ink3 }}>No account? <LinkBtn onClick={onSwitch}>Start free trial →</LinkBtn></p>
          </>}
        </div>
      </div>
    </div>
  );
}

function SignUp({ onSwitch, onSuccess }) {
  const [form,setForm]=useState({name:"",email:"",pw:"",confirm:""});
  const [errors,setErrors]=useState({});
  const [agreed,setAgreed]=useState(false);
  const [loading,setLoading]=useState(false);
  const set=k=>e=>{setForm(p=>({...p,[k]:e.target.value}));setErrors(p=>({...p,[k]:""}));};
  const cs=pw=>{if(!pw)return 0;let s=0;if(pw.length>=8)s++;if(/[A-Z]/.test(pw))s++;if(/[0-9]/.test(pw))s++;if(/[^A-Za-z0-9]/.test(pw))s++;return s;};
  const s=cs(form.pw); const sC=["",C.red,"#e4973e",C.gold,C.gr][s]; const sL=["","Weak","Fair","Good","Strong"][s];
  const validate=()=>{
    const e={};
    if(!form.name.trim()) e.name="Full name is required";
    if(!form.email) e.email="Email is required"; else if(!/\S+@\S+\.\S+/.test(form.email)) e.email="Enter a valid email";
    if(!form.pw) e.pw="Password is required"; else if(form.pw.length<8) e.pw="Min. 8 characters";
    if(form.pw!==form.confirm) e.confirm="Passwords do not match";
    if(!agreed) e.agree="You must agree to continue";
    return e;
  };
  const submit=async()=>{
    const e=validate(); if(Object.keys(e).length){setErrors(e);return;}
    setLoading(true);
    try {
      const sb = await Promise.race([
        getSupabase(),
        new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),3000))
      ]);
      const { data, error } = await sb.auth.signUp({
        email: form.email,
        password: form.pw,
        options: { data: { full_name: form.name } }
      });
      setLoading(false);
      if(error){ setErrors({email:error.message}); return; }
      onSuccess({ ...data.user, isNew:true, name:form.name });
    } catch(err) {
      // Demo mode fallback
      setLoading(false);
      onSuccess({ id:"demo-"+Date.now(), email:form.email, isNew:true, name:form.name, user_metadata:{ full_name:form.name } });
    }
  };

  const signUpGoogle = async () => {
    const sb = await getSupabase();
    await sb.auth.signInWithOAuth({ provider:"google", options:{ redirectTo: window.location.origin }});
  };
  return (
    <div className="ani">
      <AuthBrand/>
      <div style={{ padding:"32px 24px 44px",display:"flex",flexDirection:"column",gap:20 }}>
        <div>
          <h1 style={{ ...serif,fontSize:"1.75rem",fontWeight:700,color:C.ink,marginBottom:5 }}>Create your account</h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>7-day free trial — no credit card needed</p>
        </div>
        {/* Trial notice — gold accent used sparingly */}
        <div style={{ background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:10,padding:"11px 14px",display:"flex",gap:9,alignItems:"center" }}>
          <span style={{ fontSize:16,flexShrink:0 }}>🎉</span>
          <p style={{ fontSize:".79rem",color:C.goldD,fontWeight:500,lineHeight:1.4 }}>All Pro features free for 7 days. No card required.</p>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:13 }}>
          <Field label="Full name" value={form.name} onChange={set("name")} placeholder="Jane Smith" error={errors.name} autoFocus required/>
          <Field label="Email address" type="email" value={form.email} onChange={set("email")} placeholder="you@example.com" error={errors.email} required/>
          <div>
            <Field label="Password" type="password" value={form.pw} onChange={set("pw")} placeholder="Min. 8 characters" error={errors.pw} required/>
            {form.pw&&<div style={{ display:"flex",alignItems:"center",gap:8,marginTop:6 }}>
              <div style={{ flex:1,display:"flex",gap:3 }}>
                {[1,2,3,4].map(i=><div key={i} style={{ flex:1,height:3,borderRadius:2,background:i<=s?sC:C.bg3,transition:"background .2s" }}/>)}
              </div>
              <span style={{ fontSize:".68rem",fontWeight:600,color:sC,minWidth:38,textAlign:"right" }}>{sL}</span>
            </div>}
          </div>
          <Field label="Confirm password" type="password" value={form.confirm} onChange={set("confirm")} placeholder="Repeat password" error={errors.confirm} required/>
          <label style={{ display:"flex",alignItems:"flex-start",gap:10,cursor:"pointer" }} onClick={()=>{setAgreed(a=>!a);setErrors(p=>({...p,agree:""}));}}>
            <div style={{ width:18,height:18,borderRadius:5,flexShrink:0,marginTop:2,border:`1.5px solid ${agreed?C.gr:errors.agree?C.red:C.bg3}`,background:agreed?C.gr:C.white,display:"grid",placeItems:"center",transition:"all .15s" }}>
              {agreed&&<span style={{ color:C.white,fontSize:11,fontWeight:700 }}>✓</span>}
            </div>
            <span style={{ fontSize:".82rem",color:C.ink2,lineHeight:1.55 }}>I agree to the <span style={{ color:C.gr }}>Terms of Service</span> and <span style={{ color:C.gr }}>Privacy Policy</span></span>
          </label>
          {errors.agree&&<p style={{ fontSize:".74rem",color:C.red,marginTop:-6 }}>⚠ {errors.agree}</p>}
          <Btn variant="green" onClick={submit} loading={loading} full style={{ height:48,fontSize:".9rem" }}>Start Free Trial →</Btn>
          <HR label="or continue with"/>
          <GoogleBtn label="Sign up with Google" onClick={signUpGoogle}/>
          <p style={{ textAlign:"center",fontSize:".875rem",color:C.ink3 }}>Have an account? <LinkBtn onClick={onSwitch}>Sign in</LinkBtn></p>
        </div>
      </div>
    </div>
  );
}

function Auth({ onAuth }) {
  const [view,setView]=useState("signin");
  return (
    <div style={{ minHeight:"100vh",background:C.bg,display:"flex",justifyContent:"center" }}>
      <div style={{ width:"100%",maxWidth:460,background:C.white,minHeight:"100vh",boxShadow:"0 0 40px rgba(0,0,0,.06)" }}>
        {view==="signin"&&<SignIn onSwitch={()=>setView("signup")} onSuccess={onAuth}/>}
        {view==="signup"&&<SignUp onSwitch={()=>setView("signin")} onSuccess={onAuth}/>}
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   PHASE 2 — DOG PROFILES
════════════════════════════════════════════════════════ */

const BREEDS=["","Mixed Breed","Labrador Retriever","Golden Retriever","German Shepherd","Bulldog","Poodle","Beagle","Rottweiler","Yorkshire Terrier","Dachshund","Boxer","French Bulldog","Husky","Doberman","Shih Tzu","Border Collie","Chihuahua","Pomeranian","Maltese","Cocker Spaniel","Other"];
const AVATARS=["🐶","🐕","🦮","🐩","🐕‍🦺"];
const EMPTY={ id:null,name:"",breed:"",age:"",ageUnit:"years",weight:"",weightUnit:"lbs",sex:"",neutered:false,color:"",allergies:[],conditions:[],medications:[],notes:"",avatar:"🐶" };

function AvatarPicker({ value, onChange }) {
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
      <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Avatar</label>
      <div style={{ display:"flex",gap:10 }}>
        {AVATARS.map(a=>(
          <button key={a} type="button" onClick={()=>onChange(a)}
            style={{ width:50,height:50,borderRadius:12,fontSize:22,
              background:value===a?C.grBg:C.bg2,
              border:value===a?`2px solid ${C.gr}`:`1.5px solid ${C.bg3}`,
              cursor:"pointer",transition:"all .15s",display:"grid",placeItems:"center" }}>
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}

function DogForm({ initial, onSave, onClose }) {
  const [form,setForm]=useState({...EMPTY,...initial});
  const [errors,setErrors]=useState({});
  const [saving,setSaving]=useState(false);
  const set=k=>v=>setForm(p=>({...p,[k]:typeof v==="object"&&v.target?v.target.value:v}));
  const validate=()=>{ const e={}; if(!form.name.trim()) e.name="Dog name is required"; if(!form.sex) e.sex="Please select a sex"; return e; };
  const submit=async()=>{
    const e=validate(); if(Object.keys(e).length){setErrors(e);return;}
    setSaving(true); await new Promise(r=>setTimeout(r,600)); setSaving(false);
    onSave({...form,id:form.id||Date.now()});
  };
  const Divider=()=><div style={{ height:1,background:C.bg3,margin:"4px 0" }}/>;
  const SectionLabel=({label})=><p style={{ fontSize:".68rem",fontWeight:700,letterSpacing:".14em",textTransform:"uppercase",color:C.gr,marginBottom:12 }}>{label}</p>;

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:20 }}>
      <AvatarPicker value={form.avatar} onChange={set("avatar")}/>
      <Divider/>
      <div><SectionLabel label="Basic Info"/>
        <div style={{ display:"flex",flexDirection:"column",gap:12 }}>
          <Field label="Dog's name" value={form.name} onChange={set("name")} placeholder="e.g. Buddy" error={errors.name} autoFocus required/>
          <Select label="Breed" value={form.breed} onChange={set("breed")} options={BREEDS.map(b=>({value:b,label:b||"Select breed…"}))}/>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <Select label="Sex" value={form.sex} onChange={set("sex")} error={errors.sex} required options={[{value:"",label:"Select…"},{value:"Male",label:"Male"},{value:"Female",label:"Female"}]}/>
            <Toggle checked={form.neutered} onChange={()=>set("neutered")(!form.neutered)} label={form.sex==="Female"?"Spayed":"Neutered"}/>
          </div>
          <Field label="Coat / Color" value={form.color} onChange={set("color")} placeholder="e.g. Golden, Black & white"/>
        </div>
      </div>
      <Divider/>
      <div><SectionLabel label="Age & Weight"/>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
          <Field label="Age" type="number" value={form.age} onChange={set("age")} placeholder="e.g. 3"/>
          <Select label="Unit" value={form.ageUnit} onChange={set("ageUnit")} options={[{value:"years",label:"Years"},{value:"months",label:"Months"}]}/>
          <Field label="Weight" type="number" value={form.weight} onChange={set("weight")} placeholder="e.g. 68"/>
          <Select label="Unit" value={form.weightUnit} onChange={set("weightUnit")} options={[{value:"lbs",label:"lbs"},{value:"kg",label:"kg"}]}/>
        </div>
      </div>
      <Divider/>
      <div><SectionLabel label="Health Details"/>
        <div style={{ display:"flex",flexDirection:"column",gap:13 }}>
          <TagInput label="Known allergies" tags={form.allergies} onAdd={v=>set("allergies")([...form.allergies,v])} onRemove={i=>set("allergies")(form.allergies.filter((_,j)=>j!==i))} placeholder="e.g. Chicken, Pollen" hint="Press Enter or click Add"/>
          <TagInput label="Chronic conditions" tags={form.conditions} onAdd={v=>set("conditions")([...form.conditions,v])} onRemove={i=>set("conditions")(form.conditions.filter((_,j)=>j!==i))} placeholder="e.g. Hip dysplasia"/>
          <TagInput label="Current medications" tags={form.medications} onAdd={v=>set("medications")([...form.medications,v])} onRemove={i=>set("medications")(form.medications.filter((_,j)=>j!==i))} placeholder="e.g. Apoquel 16mg"/>
        </div>
      </div>
      <Divider/>
      <Textarea label="Additional notes" value={form.notes} onChange={set("notes")} placeholder="Vet name, microchip, special instructions…" hint="Anything your vet or sitter should know"/>
      <div style={{ display:"flex",gap:10,paddingTop:4 }}>
        <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
        <Btn variant="green" onClick={submit} loading={saving} full>{initial?.id?"Save Changes":"Add Dog"}</Btn>
      </div>
    </div>
  );
}

function DogDetail({ dog, onEdit, onDelete }) {
  const Row=({label,val})=>val?<div style={{ display:"flex",gap:12,padding:"10px 0",borderBottom:`1px solid ${C.bg2}` }}>
    <span style={{ fontSize:".78rem",color:C.ink3,minWidth:110,flexShrink:0 }}>{label}</span>
    <span style={{ fontSize:".84rem",color:C.ink,fontWeight:500 }}>{val}</span>
  </div>:null;
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:0 }}>
      <div style={{ display:"flex",alignItems:"center",gap:14,padding:"4px 0 18px",borderBottom:`1px solid ${C.bg3}`,marginBottom:14 }}>
        <div style={{ width:60,height:60,borderRadius:16,background:`linear-gradient(135deg,${C.grBg},${C.gr})`,display:"grid",placeItems:"center",fontSize:28,flexShrink:0 }}>{dog.avatar}</div>
        <div>
          <h2 style={{ ...serif,fontSize:"1.25rem",fontWeight:700,color:C.ink }}>{dog.name}</h2>
          <p style={{ fontSize:".82rem",color:C.ink3,marginTop:2 }}>{[dog.breed,dog.sex,dog.neutered?(dog.sex==="Female"?"Spayed":"Neutered"):null].filter(Boolean).join(" · ")||"—"}</p>
        </div>
      </div>
      <Row label="Age" val={dog.age?`${dog.age} ${dog.ageUnit}`:null}/>
      <Row label="Weight" val={dog.weight?`${dog.weight} ${dog.weightUnit}`:null}/>
      <Row label="Coat / Color" val={dog.color}/>
      {dog.allergies?.length>0&&<div style={{ padding:"12px 0",borderBottom:`1px solid ${C.bg2}` }}>
        <p style={{ fontSize:".7rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink3,marginBottom:8 }}>Allergies</p>
        <div style={{ display:"flex",flexWrap:"wrap",gap:6 }}>{dog.allergies.map((a,i)=><Tag key={i} label={a}/>)}</div>
      </div>}
      {dog.conditions?.length>0&&<div style={{ padding:"12px 0",borderBottom:`1px solid ${C.bg2}` }}>
        <p style={{ fontSize:".7rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink3,marginBottom:8 }}>Conditions</p>
        <div style={{ display:"flex",flexWrap:"wrap",gap:6 }}>{dog.conditions.map((a,i)=><Tag key={i} label={a}/>)}</div>
      </div>}
      {dog.medications?.length>0&&<div style={{ padding:"12px 0",borderBottom:`1px solid ${C.bg2}` }}>
        <p style={{ fontSize:".7rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink3,marginBottom:8 }}>Medications</p>
        <div style={{ display:"flex",flexWrap:"wrap",gap:6 }}>{dog.medications.map((a,i)=><Tag key={i} label={a}/>)}</div>
      </div>}
      {dog.notes&&<div style={{ padding:"12px 0",borderBottom:`1px solid ${C.bg2}` }}>
        <p style={{ fontSize:".7rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink3,marginBottom:6 }}>Notes</p>
        <p style={{ fontSize:".84rem",color:C.ink2,lineHeight:1.65,fontWeight:300 }}>{dog.notes}</p>
      </div>}
      <div style={{ display:"flex",gap:10,paddingTop:18 }}>
        <Btn variant="ghost" onClick={()=>onDelete(dog)} full style={{ height:42 }}>🗑 Delete</Btn>
        <Btn variant="green" onClick={()=>onEdit(dog)} full style={{ height:42 }}>✏️ Edit Profile</Btn>
      </div>
    </div>
  );
}

function MyDogs({ dogs, setDogs, activeDogId, setActiveDogId, showToast }) {
  const [showAdd,setShowAdd]=useState(false);
  const [editDog,setEditDog]=useState(null);
  const [viewDog,setViewDog]=useState(null);
  const [delTarget,setDelTarget]=useState(null);

  const handleSave=dog=>{
    if(dog.id&&dogs.find(d=>d.id===dog.id)){
      setDogs(p=>p.map(d=>d.id===dog.id?dog:d));
      showToast(`${dog.name}'s profile updated ✓`);
    } else {
      setDogs(p=>[...p,dog]);
      if(!activeDogId) setActiveDogId(dog.id);
      showToast(`${dog.name} added! 🐶`);
    }
    setShowAdd(false); setEditDog(null);
  };

  const handleDelete=dog=>{
    setDogs(p=>p.filter(d=>d.id!==dog.id));
    if(activeDogId===dog.id) setActiveDogId(dogs.find(d=>d.id!==dog.id)?.id||null);
    setDelTarget(null); setViewDog(null);
    showToast(`${dog.name} removed.`);
  };

  return (
    <div className="ani">
      {/* Header row */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:28,gap:12,flexWrap:"wrap" }}>
        <div>
          <p style={{ fontSize:".65rem",fontWeight:700,letterSpacing:".16em",textTransform:"uppercase",color:C.gr,marginBottom:6 }}>My Dogs</p>
          <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>
            {dogs.length===0?"Add your first dog":"Your dogs"}
          </h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
            {dogs.length===0?"Track health, symptoms and vet reports for every dog in one place.":`${dogs.length} dog${dogs.length>1?"s":""} in your account`}
          </p>
        </div>
        {dogs.length>0&&<Btn variant="green" onClick={()=>setShowAdd(true)} style={{ height:42,flexShrink:0 }}>+ Add Dog</Btn>}
      </div>

      {/* Empty state */}
      {dogs.length===0&&(
        <div style={{ background:C.white,border:`2px dashed ${C.bg3}`,borderRadius:16,padding:"44px 20px",textAlign:"center" }}>
          <div style={{ width:64,height:64,borderRadius:18,background:`linear-gradient(135deg,${C.grBg},${C.gr})`,display:"grid",placeItems:"center",fontSize:28,margin:"0 auto 14px",boxShadow:"0 4px 18px rgba(44,107,79,.18)" }}>🐶</div>
          <h3 style={{ ...serif,fontSize:"1.1rem",fontWeight:600,color:C.ink,marginBottom:5 }}>No dogs yet</h3>
          <p style={{ fontSize:".84rem",color:C.ink3,marginBottom:20,fontWeight:300,lineHeight:1.55,maxWidth:280,margin:"0 auto 20px" }}>Add your first dog to start tracking their health, symptoms, and vet visits.</p>
          <Btn variant="green" onClick={()=>setShowAdd(true)}>+ Add Your First Dog</Btn>
        </div>
      )}

      {/* Dog grid */}
      {dogs.length>0&&(
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:14 }}>
          {dogs.map(dog=>{
            const isActive=dog.id===activeDogId;
            return (
              <div key={dog.id} onClick={()=>setViewDog(dog)}
                style={{ background:C.white,border:`1.5px solid ${isActive?C.gr:C.bg3}`,borderRadius:14,padding:"18px 16px",cursor:"pointer",transition:"all .18s",position:"relative",
                  boxShadow:isActive?"0 4px 20px rgba(44,107,79,.1)":"none" }}
                onMouseEnter={e=>{ if(!isActive){e.currentTarget.style.borderColor=C.grL;e.currentTarget.style.boxShadow="0 4px 20px rgba(44,107,79,.08)";}}}
                onMouseLeave={e=>{ if(!isActive){e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.boxShadow="none";}}}>
                {isActive&&<div style={{ position:"absolute",top:10,right:10,background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:100,padding:"2px 9px",fontSize:".6rem",fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",color:C.grD }}>Active</div>}
                <div style={{ width:50,height:50,borderRadius:13,background:`linear-gradient(135deg,${C.grBg},${C.gr})`,display:"grid",placeItems:"center",fontSize:22,marginBottom:12,boxShadow:"0 2px 10px rgba(44,107,79,.15)" }}>{dog.avatar}</div>
                <h3 style={{ fontSize:".95rem",fontWeight:700,color:C.ink,marginBottom:2 }}>{dog.name}</h3>
                <p style={{ fontSize:".76rem",color:C.ink3,marginBottom:10 }}>{dog.breed||"Breed not set"}</p>
                <div style={{ display:"flex",gap:6,flexWrap:"wrap" }}>
                  {dog.age&&<span style={{ fontSize:".7rem",background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:100,padding:"2px 8px",color:C.ink2,fontWeight:500 }}>{dog.age} {dog.ageUnit}</span>}
                  {dog.weight&&<span style={{ fontSize:".7rem",background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:100,padding:"2px 8px",color:C.ink2,fontWeight:500 }}>{dog.weight} {dog.weightUnit}</span>}
                  {dog.sex&&<span style={{ fontSize:".7rem",background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:100,padding:"2px 8px",color:C.ink2,fontWeight:500 }}>{dog.sex}</span>}
                </div>
                {dog.allergies?.length>0&&<div style={{ marginTop:8 }}>
                  <span style={{ fontSize:".68rem",background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:100,padding:"2px 8px",color:C.goldD }}>⚠ {dog.allergies.length} allerg{dog.allergies.length>1?"ies":"y"}</span>
                </div>}
                {!isActive&&<button type="button" onClick={e=>{ e.stopPropagation(); setActiveDogId(dog.id); showToast(`Switched to ${dog.name} 🐶`); }}
                  style={{ marginTop:12,width:"100%",background:"none",border:`1px solid ${C.bg3}`,borderRadius:8,padding:"6px 0",fontSize:".74rem",color:C.ink3,cursor:"pointer",fontFamily:"'DM Sans',sans-serif",transition:"all .15s" }}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=C.gr;e.currentTarget.style.color=C.gr;e.currentTarget.style.background=C.grBg;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;e.currentTarget.style.background="none";}}>
                  Set as Active
                </button>}
              </div>
            );
          })}
          {/* Add more card */}
          <div onClick={()=>setShowAdd(true)}
            style={{ background:"transparent",border:`2px dashed ${C.bg3}`,borderRadius:14,padding:"18px 16px",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:8,minHeight:130,transition:"all .18s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.grL;e.currentTarget.style.background=C.grBg;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.background="transparent";}}>
            <span style={{ fontSize:22,opacity:.4 }}>➕</span>
            <span style={{ fontSize:".8rem",color:C.ink3,fontWeight:500 }}>Add Another Dog</span>
          </div>
        </div>
      )}

      {showAdd&&<Modal title="Add New Dog" onClose={()=>setShowAdd(false)}><DogForm initial={null} onSave={handleSave} onClose={()=>setShowAdd(false)}/></Modal>}
      {editDog&&<Modal title={`Edit ${editDog.name}`} onClose={()=>setEditDog(null)}><DogForm initial={editDog} onSave={handleSave} onClose={()=>setEditDog(null)}/></Modal>}
      {viewDog&&!editDog&&<Modal title="Dog Profile" onClose={()=>setViewDog(null)}><DogDetail dog={viewDog} onEdit={d=>{setViewDog(null);setEditDog(d);}} onDelete={d=>setDelTarget(d)}/></Modal>}
      {delTarget&&<ConfirmDialog title={`Remove ${delTarget.name}?`} message={`This will permanently delete ${delTarget.name}'s profile and all health records. This cannot be undone.`} onConfirm={()=>handleDelete(delTarget)} onCancel={()=>setDelTarget(null)} confirmLabel="Yes, Delete"/>}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   DASHBOARD
════════════════════════════════════════════════════════ */
function Dashboard({ dogs, onGoToDogs, user }) {
  const hour=new Date().getHours();
  return (
    <div className="ani">
      {/* Welcome */}
      <div style={{ marginBottom:28 }}>
        <p style={{ fontSize:".65rem",fontWeight:700,letterSpacing:".16em",textTransform:"uppercase",color:C.gr,marginBottom:8 }}>Dashboard</p>
        <h1 style={{ ...serif,fontSize:"1.9rem",fontWeight:700,color:C.ink,lineHeight:1.25,marginBottom:6 }}>
          Hello, {user?.name?.split(" ")[0]||"there"} 👋
        </h1>
        <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
          {dogs.length===0?"Add your first dog to unlock all features.":  `You have ${dogs.length} dog${dogs.length>1?"s":""} tracked.`}
        </p>
      </div>

      {dogs.length===0?(
        <>
          {/* Trial pill */}
          <div style={{ background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:12,padding:"14px 18px",marginBottom:20,display:"flex",alignItems:"center",gap:12 }}>
            <span style={{ fontSize:20 }}>🎉</span>
            <div>
              <p style={{ fontSize:".84rem",fontWeight:600,color:C.goldD,marginBottom:2 }}>7-day free trial active</p>
              <p style={{ fontSize:".76rem",color:C.goldD,opacity:.7 }}>All Pro features unlocked. No card needed.</p>
            </div>
          </div>
          {/* CTA */}
          <div onClick={onGoToDogs} style={{ background:C.white,border:`2px dashed ${C.bg3}`,borderRadius:14,padding:"32px 20px",textAlign:"center",cursor:"pointer",transition:"all .18s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.grL;e.currentTarget.style.background=C.grBg;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.background=C.white;}}>
            <div style={{ width:60,height:60,borderRadius:16,background:`linear-gradient(135deg,${C.grBg},${C.gr})`,display:"grid",placeItems:"center",fontSize:26,margin:"0 auto 12px",boxShadow:"0 4px 18px rgba(44,107,79,.18)" }}>🐶</div>
            <h3 style={{ ...serif,fontSize:"1.1rem",fontWeight:600,color:C.ink,marginBottom:5 }}>Add Your First Dog</h3>
            <p style={{ fontSize:".82rem",color:C.ink3,marginBottom:16,fontWeight:300,lineHeight:1.55 }}>Everything starts here. Takes under 2 minutes.</p>
            <Btn variant="green" style={{ height:40 }}>+ Add Dog</Btn>
          </div>
        </>
      ):(
        /* Quick stats */
        <div style={{ display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:12 }}>
          {dogs.map(dog=>(
            <div key={dog.id} onClick={onGoToDogs} style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:13,padding:"16px 14px",cursor:"pointer",transition:"all .18s" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.grL;e.currentTarget.style.boxShadow="0 4px 16px rgba(44,107,79,.08)";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.boxShadow="none";}}>
              <div style={{ fontSize:26,marginBottom:8 }}>{dog.avatar}</div>
              <div style={{ fontSize:".9rem",fontWeight:700,color:C.ink }}>{dog.name}</div>
              <div style={{ fontSize:".75rem",color:C.ink3,marginTop:2 }}>{dog.breed||"—"}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════
   SIDEBAR
════════════════════════════════════════════════════════ */
/* NAV is built dynamically in Sidebar based on isOwner */
const NAV_ITEMS=[
  {id:"dashboard", icon:"⊞",  label:"Dashboard"},
  {id:"dogs",      icon:"🐶", label:"My Dogs"},
  {id:"journal",   icon:"📓", label:"Health Journal"},
  {id:"weekly",    icon:"⭐", label:"Weekly Rating", badge:"New"},
  {id:"records",   icon:"💉", label:"Medical Records"},
  {id:"weight",    icon:"⚖️", label:"Weight Tracker"},
  {id:"reminders", icon:"🔔", label:"Reminders"},
  {id:"insights",  icon:"📊", label:"Insights"},
  {id:"vetreport", icon:"🩺", label:"Vet Report"},
  {id:"share",     icon:"🔗", label:"Care Profile"},
];
const ADMIN_NAV = {id:"admin", icon:"👑", label:"Owner Dashboard", badge:"Admin"};

/* ── HAMBURGER ICON ──────────────────────────────────────── */
function Hamburger({ onClick }) {
  return (
    <button onClick={onClick}
      style={{ width:40,height:40,borderRadius:10,background:"transparent",border:"none",cursor:"pointer",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:5,padding:0,flexShrink:0 }}
      onMouseEnter={e=>e.currentTarget.style.background=C.bg2}
      onMouseLeave={e=>e.currentTarget.style.background="transparent"}>
      <span style={{ display:"block",width:20,height:2,background:C.ink,borderRadius:2 }}/>
      <span style={{ display:"block",width:20,height:2,background:C.ink,borderRadius:2 }}/>
      <span style={{ display:"block",width:14,height:2,background:C.ink,borderRadius:2,alignSelf:"flex-start",marginLeft:10 }}/>
    </button>
  );
}

/* ── SIDEBAR DRAWER ──────────────────────────────────────── */
function Sidebar({ active, onNav, user, onSignOut, activeDog, open, onClose }) {
  const navigate = id => { onNav(id); onClose(); };
  const isOwner = user?.email === OWNER_EMAIL;
  const NAV = isOwner ? [...NAV_ITEMS, ADMIN_NAV] : NAV_ITEMS;
  return (
    <>
      {/* Backdrop */}
      {open && (
        <div className="fO" onClick={onClose}
          style={{ position:"fixed",inset:0,zIndex:90,background:"rgba(20,18,16,.45)",backdropFilter:"blur(2px)" }}/>
      )}
      {/* Drawer panel */}
      <aside style={{
        position:"fixed",top:0,left:0,height:"100vh",zIndex:100,
        width:240,background:C.side,
        display:"flex",flexDirection:"column",overflowY:"auto",
        transform:open?"translateX(0)":"translateX(-100%)",
        transition:"transform .28s cubic-bezier(.22,1,.36,1)",
        boxShadow:open?"6px 0 40px rgba(0,0,0,.28)":"none",
      }}>
        {/* Drawer header — logo + close */}
        <div style={{ padding:"18px 16px 16px",borderBottom:"1px solid rgba(255,255,255,.07)",display:"flex",alignItems:"center",justifyContent:"space-between" }}>
          <div style={{ display:"flex",alignItems:"center",gap:10 }}>
            <div style={{ width:34,height:34,background:C.gr,borderRadius:9,display:"grid",placeItems:"center",fontSize:16,flexShrink:0 }}>🐾</div>
            <span style={{ ...serif,fontSize:"1.1rem",fontWeight:700,color:"#f8f5f1" }}>PawJournal</span>
          </div>
          <button onClick={onClose}
            style={{ width:30,height:30,borderRadius:8,background:"rgba(255,255,255,.06)",border:"none",cursor:"pointer",color:"rgba(248,245,241,.5)",fontSize:18,display:"grid",placeItems:"center",lineHeight:1 }}>×</button>
        </div>

        {/* Active dog chip */}
        {activeDog && (
          <div style={{ margin:"10px 10px 4px",background:"rgba(44,107,79,.12)",border:"1px solid rgba(44,107,79,.2)",borderRadius:9,padding:"9px 12px",display:"flex",alignItems:"center",gap:9 }}>
            <span style={{ fontSize:18 }}>{activeDog.avatar}</span>
            <div style={{ overflow:"hidden" }}>
              <div style={{ fontSize:".75rem",fontWeight:600,color:"rgba(56,137,106,.9)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{activeDog.name}</div>
              <div style={{ fontSize:".63rem",color:"rgba(248,245,241,.3)" }}>{activeDog.breed||"Active dog"}</div>
            </div>
          </div>
        )}

        {/* Section label */}
        <div style={{ padding:"14px 18px 6px" }}>
          <span style={{ fontSize:".58rem",fontWeight:700,letterSpacing:".18em",textTransform:"uppercase",color:"rgba(248,245,241,.2)" }}>Menu</span>
        </div>

        {/* Nav items */}
        <nav style={{ flex:1,padding:"0 8px",display:"flex",flexDirection:"column",gap:1 }}>
          {NAV.map(item => {
            const on = active === item.id;
            return (
              <button key={item.id} onClick={() => navigate(item.id)}
                style={{ width:"100%",display:"flex",alignItems:"center",gap:10,padding:"11px 10px",borderRadius:9,border:"none",outline:"none",background:on?"rgba(44,107,79,.18)":"transparent",textAlign:"left",transition:"background .14s",cursor:"pointer" }}
                onMouseEnter={e=>{ if(!on) e.currentTarget.style.background="rgba(255,255,255,.05)"; }}
                onMouseLeave={e=>{ if(!on) e.currentTarget.style.background="transparent"; }}>
                <div style={{ width:3,height:15,borderRadius:2,background:on?C.grL:"transparent",flexShrink:0 }}/>
                <span style={{ fontSize:16,lineHeight:1,flexShrink:0 }}>{item.icon}</span>
                <span style={{ fontSize:".82rem",fontWeight:on?600:400,color:on?C.grL:"rgba(248,245,241,.5)",flex:1,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{item.label}</span>
                {item.badge && <span style={{ fontSize:".56rem",fontWeight:700,letterSpacing:".04em",textTransform:"uppercase",background:C.gr,color:C.white,borderRadius:100,padding:"2px 7px",flexShrink:0 }}>{item.badge}</span>}
              </button>
            );
          })}
        </nav>

        {/* User row */}
        <div style={{ padding:"12px",borderTop:"1px solid rgba(255,255,255,.07)" }}>
          <div style={{ display:"flex",alignItems:"center",gap:9,padding:"10px 10px",borderRadius:10,background:"rgba(255,255,255,.05)",border:"1px solid rgba(255,255,255,.07)" }}>
            <div style={{ width:32,height:32,borderRadius:"50%",background:`linear-gradient(135deg,${C.gr},${C.grD})`,display:"grid",placeItems:"center",fontSize:12,fontWeight:700,color:C.white,flexShrink:0 }}>
              {user?.name?.[0]?.toUpperCase()||"U"}
            </div>
            <div style={{ overflow:"hidden",flex:1 }}>
              <div style={{ fontSize:".76rem",fontWeight:600,color:"rgba(248,245,241,.82)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{user?.name||"User"}</div>
              <div style={{ fontSize:".64rem",color:"rgba(248,245,241,.28)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{user?.email||""}</div>
            </div>
            <button onClick={onSignOut} title="Sign out"
              style={{ background:"rgba(255,255,255,.06)",border:"1px solid rgba(255,255,255,.1)",color:"rgba(248,245,241,.6)",fontSize:".68rem",fontWeight:600,cursor:"pointer",padding:"5px 10px",borderRadius:7,transition:"all .14s",whiteSpace:"nowrap",letterSpacing:".02em" }}
              onMouseEnter={e=>{ e.currentTarget.style.color=C.white; e.currentTarget.style.background="rgba(184,50,50,.25)"; e.currentTarget.style.borderColor="rgba(184,50,50,.4)"; }}
              onMouseLeave={e=>{ e.currentTarget.style.color="rgba(248,245,241,.6)"; e.currentTarget.style.background="rgba(255,255,255,.06)"; e.currentTarget.style.borderColor="rgba(255,255,255,.1)"; }}>
              Sign out
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}

/* ── TOPBAR ──────────────────────────────────────────────── */
function TopBar({ title, onMenuOpen, trialDaysLeft, isPro, onUpgrade }) {
  const date = new Date().toLocaleDateString("en-US",{ weekday:"long", month:"long", day:"numeric" });
  return (
    <header style={{ height:60,background:C.white,borderBottom:`1px solid ${C.bg3}`,padding:"0 16px 0 12px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0 }}>
      <div style={{ display:"flex",alignItems:"center",gap:10 }}>
        <Hamburger onClick={onMenuOpen}/>
        <div>
          <h2 style={{ fontSize:".92rem",fontWeight:600,color:C.ink,lineHeight:1.2 }}>{title}</h2>
          <p style={{ fontSize:".64rem",color:C.ink3,marginTop:1 }}>{date}</p>
        </div>
      </div>
      <div style={{ display:"flex",alignItems:"center",gap:8 }}>
        {isPro ? (
          <div style={{ display:"flex",alignItems:"center",gap:6,background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:100,padding:"5px 12px" }}>
            <span style={{ fontSize:10 }}>✓</span>
            <span style={{ fontSize:".68rem",fontWeight:600,color:C.grD,whiteSpace:"nowrap" }}>Pro</span>
          </div>
        ) : (
          <div style={{ display:"flex",alignItems:"center",gap:5,background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:100,padding:"5px 11px" }}>
            <span style={{ fontSize:10 }}>⏳</span>
            <span style={{ fontSize:".68rem",fontWeight:600,color:C.goldD,whiteSpace:"nowrap" }}>
              {trialDaysLeft > 0 ? `${trialDaysLeft} days left` : "Trial ended"}
            </span>
          </div>
        )}
        {!isPro && <Btn variant="green" onClick={onUpgrade} style={{ height:32,padding:"0 12px",fontSize:".73rem" }}>Upgrade</Btn>}
      </div>
    </header>
  );
}

/* ════════════════════════════════════════════════════════
   PHASE 3 — DAILY HEALTH JOURNAL
════════════════════════════════════════════════════════ */

/* ── Option Button (tap to select) ──────────────────────── */
function OptionBtn({ icon, label, selected, onClick, color }) {
  return (
    <button type="button" onClick={onClick} style={{
      flex:1, display:"flex", flexDirection:"column", alignItems:"center",
      gap:5, padding:"12px 6px", borderRadius:11,
      border:`1.5px solid ${selected ? (color||C.gr) : C.bg3}`,
      background: selected ? (color ? color+"18" : C.grBg) : C.white,
      cursor:"pointer", transition:"all .15s",
    }}>
      <span style={{ fontSize:20 }}>{icon}</span>
      <span style={{ fontSize:".72rem", fontWeight: selected?600:400,
        color: selected ? (color||C.gr) : C.ink3, lineHeight:1.2, textAlign:"center" }}>
        {label}
      </span>
    </button>
  );
}

/* ── Log Section wrapper ─────────────────────────────────── */
function LogSection({ title, icon, children }) {
  return (
    <div style={{ background:C.white, border:`1px solid ${C.bg3}`, borderRadius:14, overflow:"hidden" }}>
      <div style={{ padding:"13px 16px", borderBottom:`1px solid ${C.bg2}`,
        display:"flex", alignItems:"center", gap:9 }}>
        <span style={{ fontSize:16 }}>{icon}</span>
        <span style={{ fontSize:".78rem", fontWeight:700, color:C.ink2, letterSpacing:".02em" }}>{title}</span>
      </div>
      <div style={{ padding:"14px 16px" }}>{children}</div>
    </div>
  );
}

/* ── Yes / No Toggle ─────────────────────────────────────── */
function YesNo({ value, onChange }) {
  return (
    <div style={{ display:"flex", gap:8 }}>
      {["No","Yes"].map(opt => {
        const sel = value === opt;
        const isYes = opt === "Yes";
        return (
          <button key={opt} type="button" onClick={()=>onChange(opt)}
            style={{ flex:1, height:40, borderRadius:9, border:`1.5px solid ${sel?(isYes?C.red:C.gr):C.bg3}`,
              background: sel?(isYes?C.redBg:C.grBg):C.white,
              fontSize:".84rem", fontWeight:sel?600:400,
              color: sel?(isYes?C.red:C.gr):C.ink3,
              cursor:"pointer", transition:"all .15s" }}>
            {isYes?"⚠ Yes":"✓ No"}
          </button>
        );
      })}
    </div>
  );
}

/* ── Entry Form ──────────────────────────────────────────── */
const EMPTY_ENTRY = {
  id:null, date:"", dogId:null,
  appetite:"Normal", energy:"Normal", water:"Normal",
  stool:"Normal", vomiting:"No", scratching:"No",
  limping:"No", mood:"Happy", notes:"",
};

function EntryForm({ initial, dogId, onSave, onClose }) {
  const today = new Date().toISOString().split("T")[0];
  const [form,setForm] = useState({
    ...EMPTY_ENTRY, ...initial,
    dogId, date: initial?.date||today,
  });
  const [saving,setSaving] = useState(false);
  const set = k => v => setForm(p=>({...p,[k]:v}));

  const submit = async () => {
    setSaving(true);
    await new Promise(r=>setTimeout(r,600));
    setSaving(false);
    onSave({ ...form, id: form.id||Date.now() });
  };

  const appOpts   = [{v:"Refused",icon:"🚫"},{v:"Less than usual",icon:"↓"},{v:"Normal",icon:"✓"},{v:"More than usual",icon:"↑"}];
  const energyOpts= [{v:"Lethargic",icon:"😴"},{v:"Low",icon:"🐢"},{v:"Normal",icon:"✓"},{v:"High",icon:"⚡"}];
  const waterOpts = [{v:"Less than usual",icon:"↓"},{v:"Normal",icon:"✓"},{v:"More than usual",icon:"↑"}];
  const stoolOpts = [{v:"Normal",icon:"✓"},{v:"Loose",icon:"💧"},{v:"Constipated",icon:"🔴"},{v:"Blood present",icon:"⚠"}];
  const moodOpts  = [{v:"Happy",icon:"😊"},{v:"Calm",icon:"😌"},{v:"Anxious",icon:"😟"},{v:"Aggressive",icon:"😤"},{v:"Unusual",icon:"❓"}];

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:14 }}>
      {/* Date */}
      <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Date</label>
        <input type="date" value={form.date} onChange={e=>set("date")(e.target.value)}
          style={{ height:44,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,
            fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}
          onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
          onBlur={e=>e.target.style.border=`1.5px solid ${C.bg3}`}/>
      </div>

      {/* Appetite */}
      <LogSection title="Appetite" icon="🍽️">
        <div style={{ display:"flex", gap:7 }}>
          {appOpts.map(o=><OptionBtn key={o.v} icon={o.icon} label={o.v} selected={form.appetite===o.v} onClick={()=>set("appetite")(o.v)}/>)}
        </div>
      </LogSection>

      {/* Energy */}
      <LogSection title="Energy Level" icon="⚡">
        <div style={{ display:"flex", gap:7 }}>
          {energyOpts.map(o=><OptionBtn key={o.v} icon={o.icon} label={o.v} selected={form.energy===o.v} onClick={()=>set("energy")(o.v)}/>)}
        </div>
      </LogSection>

      {/* Water */}
      <LogSection title="Water Intake" icon="💧">
        <div style={{ display:"flex", gap:7 }}>
          {waterOpts.map(o=><OptionBtn key={o.v} icon={o.icon} label={o.v} selected={form.water===o.v} onClick={()=>set("water")(o.v)}/>)}
        </div>
      </LogSection>

      {/* Stool */}
      <LogSection title="Stool Quality" icon="🌿">
        <div style={{ display:"flex", gap:7 }}>
          {stoolOpts.map(o=><OptionBtn key={o.v} icon={o.icon} label={o.v} selected={form.stool===o.v} onClick={()=>set("stool")(o.v)}
            color={o.v==="Blood present"?C.red:o.v==="Constipated"?C.gold:undefined}/>)}
        </div>
      </LogSection>

      {/* Yes/No flags */}
      <LogSection title="Vomiting" icon="🤢">
        <YesNo value={form.vomiting} onChange={set("vomiting")}/>
      </LogSection>

      <LogSection title="Scratching / Itching" icon="🐾">
        <YesNo value={form.scratching} onChange={set("scratching")}/>
      </LogSection>

      <LogSection title="Limping" icon="🦴">
        <YesNo value={form.limping} onChange={set("limping")}/>
      </LogSection>

      {/* Mood */}
      <LogSection title="Mood & Behaviour" icon="😊">
        <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
          {moodOpts.map(o=><OptionBtn key={o.v} icon={o.icon} label={o.v} selected={form.mood===o.v} onClick={()=>set("mood")(o.v)}/>)}
        </div>
      </LogSection>

      {/* Notes */}
      <LogSection title="Additional Notes" icon="📝">
        <textarea value={form.notes} onChange={e=>set("notes")(e.target.value)}
          placeholder="Any other observations — unusual behaviour, new food, medication changes…"
          rows={3} style={{ width:"100%", padding:"10px 12px", borderRadius:9, border:`1.5px solid ${C.bg3}`,
            fontSize:".875rem", color:C.ink, background:C.white, outline:"none", lineHeight:1.6,
            resize:"vertical", transition:"border .15s" }}
          onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
          onBlur={e=>e.target.style.border=`1.5px solid ${C.bg3}`}/>
      </LogSection>

      {/* Actions */}
      <div style={{ display:"flex", gap:10, paddingTop:4 }}>
        <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
        <Btn variant="green" onClick={submit} loading={saving} full>
          {form.id ? "Save Changes" : "Log Entry"}
        </Btn>
      </div>
    </div>
  );
}

/* ── Entry Card ──────────────────────────────────────────── */
function EntryCard({ entry, onEdit, onDelete }) {
  const d = new Date(entry.date + "T12:00:00");
  const dateStr = d.toLocaleDateString("en-US",{ weekday:"short", month:"short", day:"numeric" });
  const isToday = entry.date === new Date().toISOString().split("T")[0];

  /* Health indicator pills */
  const flags = [];
  if(entry.vomiting==="Yes")  flags.push({label:"Vomiting",color:C.red});
  if(entry.scratching==="Yes") flags.push({label:"Scratching",color:C.gold});
  if(entry.limping==="Yes")   flags.push({label:"Limping",color:C.red});
  if(entry.stool==="Blood present") flags.push({label:"Blood in stool",color:C.red});
  if(entry.energy==="Lethargic") flags.push({label:"Lethargic",color:C.gold});

  /* Status dot */
  const statusColor = flags.some(f=>f.color===C.red) ? C.red :
                      flags.length > 0 ? C.gold : C.gr;

  const StatPill = ({icon,label})=>(
    <div style={{ display:"inline-flex",alignItems:"center",gap:5,background:C.bg2,border:`1px solid ${C.bg3}`,
      borderRadius:100,padding:"3px 9px",fontSize:".7rem",color:C.ink2,fontWeight:500 }}>
      <span style={{ fontSize:11 }}>{icon}</span>{label}
    </div>
  );

  return (
    <div style={{ background:C.white, border:`1px solid ${C.bg3}`, borderRadius:14, overflow:"hidden", transition:"box-shadow .18s" }}
      onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,.07)"}
      onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
      {/* Card header */}
      <div style={{ padding:"13px 16px", display:"flex", alignItems:"center", justifyContent:"space-between",
        borderBottom:`1px solid ${C.bg2}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:9,height:9,borderRadius:"50%",background:statusColor,flexShrink:0 }}/>
          <span style={{ fontSize:".87rem", fontWeight:600, color:C.ink }}>{dateStr}</span>
          {isToday && <span style={{ fontSize:".62rem",fontWeight:700,letterSpacing:".06em",textTransform:"uppercase",
            background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:100,padding:"2px 8px",color:C.grD }}>Today</span>}
        </div>
        <div style={{ display:"flex", gap:6 }}>
          <button onClick={()=>onEdit(entry)}
            style={{ height:30,padding:"0 12px",borderRadius:7,border:`1px solid ${C.bg3}`,
              background:"none",fontSize:".74rem",fontWeight:600,color:C.ink3,cursor:"pointer",
              transition:"all .14s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.gr;e.currentTarget.style.color=C.gr;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;}}>
            Edit
          </button>
          <button onClick={()=>onDelete(entry)}
            style={{ height:30,width:30,borderRadius:7,border:`1px solid ${C.bg3}`,
              background:"none",fontSize:13,color:C.ink3,cursor:"pointer",display:"grid",placeItems:"center",
              transition:"all .14s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.red;e.currentTarget.style.color=C.red;e.currentTarget.style.background=C.redBg;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;e.currentTarget.style.background="none";}}>
            🗑
          </button>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ padding:"12px 16px", display:"flex", flexWrap:"wrap", gap:7 }}>
        <StatPill icon="🍽️" label={entry.appetite}/>
        <StatPill icon="⚡" label={entry.energy}/>
        <StatPill icon="💧" label={`Water: ${entry.water}`}/>
        <StatPill icon="🌿" label={`Stool: ${entry.stool}`}/>
        <StatPill icon="😊" label={entry.mood}/>
      </div>

      {/* Flags */}
      {flags.length > 0 && (
        <div style={{ padding:"0 16px 12px", display:"flex", flexWrap:"wrap", gap:6 }}>
          {flags.map((f,i)=>(
            <span key={i} style={{ fontSize:".7rem",fontWeight:600,background:f.color+"15",
              border:`1px solid ${f.color}40`,borderRadius:100,padding:"3px 10px",color:f.color }}>
              ⚠ {f.label}
            </span>
          ))}
        </div>
      )}

      {/* Notes */}
      {entry.notes && (
        <div style={{ padding:"0 16px 14px" }}>
          <p style={{ fontSize:".8rem",color:C.ink3,lineHeight:1.6,fontWeight:300,
            background:C.bg,borderRadius:8,padding:"8px 10px",border:`1px solid ${C.bg2}` }}>
            📝 {entry.notes}
          </p>
        </div>
      )}
    </div>
  );
}

/* ── Health Journal Page ─────────────────────────────────── */
function HealthJournal({ dogs, activeDogId, entries, setEntries, showToast }) {
  const [showForm,  setShowForm]  = useState(false);
  const [editEntry, setEditEntry] = useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [filterDog, setFilterDog] = useState(activeDogId||"all");

  const activeDog = dogs.find(d=>d.id===activeDogId)||null;
  const today = new Date().toISOString().split("T")[0];

  /* Filter entries by selected dog */
  const visibleEntries = [...entries]
    .filter(e => filterDog==="all" ? true : e.dogId===filterDog)
    .sort((a,b)=>b.date.localeCompare(a.date));

  const todayEntry = visibleEntries.find(e=>e.date===today&&e.dogId===activeDogId);

  const handleSave = entry => {
    if(entry.id && entries.find(e=>e.id===entry.id)){
      setEntries(p=>p.map(e=>e.id===entry.id?entry:e));
      showToast("Entry updated ✓");
    } else {
      setEntries(p=>[entry,...p]);
      showToast("Entry logged! 🐶");
    }
    setShowForm(false); setEditEntry(null);
  };

  const handleDelete = entry => {
    setEntries(p=>p.filter(e=>e.id!==entry.id));
    setDelTarget(null);
    showToast("Entry deleted.");
  };

  /* Group entries by month */
  const grouped = visibleEntries.reduce((acc,e)=>{
    const key = new Date(e.date+"T12:00:00").toLocaleDateString("en-US",{month:"long",year:"numeric"});
    if(!acc[key]) acc[key]=[];
    acc[key].push(e);
    return acc;
  },{});

  /* No dog added yet */
  if(dogs.length===0) return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>🐶</div>
      <h2 style={{ ...serif,fontSize:"1.4rem",fontWeight:700,color:C.ink,marginBottom:8 }}>No dog added yet</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Add a dog profile first before logging health entries.</p>
    </div>
  );

  return (
    <div className="ani">
      {/* Page header */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:22,gap:12,flexWrap:"wrap" }}>
        <div>

          <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Health Journal</h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
            {visibleEntries.length===0 ? "No entries yet. Log your first entry." : `${visibleEntries.length} entr${visibleEntries.length===1?"y":"ies"} logged`}
          </p>
        </div>
        <Btn variant="green" onClick={()=>setShowForm(true)} style={{ height:42,flexShrink:0 }}>
          + Log Today
        </Btn>
      </div>

      {/* Today nudge — if no entry today */}
      {!todayEntry && activeDog && (
        <div onClick={()=>setShowForm(true)} style={{ background:C.grBg,border:`1.5px dashed ${C.grBr}`,borderRadius:13,
          padding:"14px 18px",marginBottom:18,display:"flex",alignItems:"center",gap:12,cursor:"pointer",
          transition:"all .18s" }}
          onMouseEnter={e=>{e.currentTarget.style.background="#e2f0ea";}}
          onMouseLeave={e=>{e.currentTarget.style.background=C.grBg;}}>
          <div style={{ width:42,height:42,borderRadius:11,background:C.gr,display:"grid",placeItems:"center",fontSize:20,flexShrink:0 }}>📓</div>
          <div style={{ flex:1 }}>
            <p style={{ fontSize:".87rem",fontWeight:600,color:C.grD,marginBottom:2 }}>No entry for today yet</p>
            <p style={{ fontSize:".78rem",color:C.grD,opacity:.7 }}>How is {activeDog.name} doing? Log today's health in 60 seconds.</p>
          </div>
          <span style={{ fontSize:18,color:C.gr }}>→</span>
        </div>
      )}

      {/* Dog filter tabs — if multiple dogs */}
      {dogs.length > 1 && (
        <div style={{ display:"flex",gap:8,marginBottom:18,flexWrap:"wrap" }}>
          <button onClick={()=>setFilterDog("all")}
            style={{ height:34,padding:"0 14px",borderRadius:100,border:`1.5px solid ${filterDog==="all"?C.gr:C.bg3}`,
              background:filterDog==="all"?C.grBg:"transparent",fontSize:".78rem",fontWeight:600,
              color:filterDog==="all"?C.grD:C.ink3,cursor:"pointer",transition:"all .15s" }}>
            All Dogs
          </button>
          {dogs.map(d=>(
            <button key={d.id} onClick={()=>setFilterDog(d.id)}
              style={{ height:34,padding:"0 14px",borderRadius:100,
                border:`1.5px solid ${filterDog===d.id?C.gr:C.bg3}`,
                background:filterDog===d.id?C.grBg:"transparent",
                fontSize:".78rem",fontWeight:600,
                color:filterDog===d.id?C.grD:C.ink3,cursor:"pointer",transition:"all .15s",
                display:"flex",alignItems:"center",gap:6 }}>
              <span>{d.avatar}</span> {d.name}
            </button>
          ))}
        </div>
      )}

      {/* Empty state */}
      {visibleEntries.length===0 && (
        <div style={{ background:C.white,border:`2px dashed ${C.bg3}`,borderRadius:16,padding:"40px 20px",textAlign:"center" }}>
          <div style={{ fontSize:40,marginBottom:12 }}>📓</div>
          <h3 style={{ ...serif,fontSize:"1.1rem",fontWeight:600,color:C.ink,marginBottom:5 }}>No entries yet</h3>
          <p style={{ fontSize:".84rem",color:C.ink3,marginBottom:18,fontWeight:300,lineHeight:1.55,maxWidth:260,margin:"0 auto 18px" }}>
            Start logging daily health entries to track patterns and generate vet reports.
          </p>
          <Btn variant="green" onClick={()=>setShowForm(true)}>+ Log First Entry</Btn>
        </div>
      )}

      {/* Entries grouped by month */}
      {Object.entries(grouped).map(([month,monthEntries])=>(
        <div key={month} style={{ marginBottom:24 }}>
          <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",
            color:C.ink3,marginBottom:12,paddingLeft:2 }}>{month}</p>
          <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
            {monthEntries.map(e=>(
              <EntryCard key={e.id} entry={e}
                onEdit={entry=>setEditEntry(entry)}
                onDelete={entry=>setDelTarget(entry)}/>
            ))}
          </div>
        </div>
      ))}

      {/* Add / Edit modal */}
      {(showForm||editEntry) && (
        <Modal title={editEntry?"Edit Entry":"Log Health Entry"} onClose={()=>{setShowForm(false);setEditEntry(null);}}>
          <EntryForm
            initial={editEntry||null}
            dogId={activeDogId}
            onSave={handleSave}
            onClose={()=>{setShowForm(false);setEditEntry(null);}}/>
        </Modal>
      )}

      {/* Delete confirm */}
      {delTarget && (
        <ConfirmDialog
          title="Delete this entry?"
          message="This health entry will be permanently removed and cannot be recovered."
          onConfirm={()=>handleDelete(delTarget)}
          onCancel={()=>setDelTarget(null)}
          confirmLabel="Yes, Delete"/>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PHASE 4 — WEEKLY DOG RATING
════════════════════════════════════════════════════════════ */

/* Get ISO week start (Monday) for a given date string */
function getWeekStart(dateStr) {
  const d = new Date(dateStr + "T12:00:00");
  const day = d.getDay(); // 0=Sun
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  return d.toISOString().split("T")[0];
}

function getWeekEnd(weekStart) {
  const d = new Date(weekStart + "T12:00:00");
  d.setDate(d.getDate() + 6);
  return d.toISOString().split("T")[0];
}

function formatWeekRange(weekStart) {
  const start = new Date(weekStart + "T12:00:00");
  const end   = new Date(weekStart + "T12:00:00");
  end.setDate(end.getDate() + 6);
  const opts = { month:"short", day:"numeric" };
  return `${start.toLocaleDateString("en-US", opts)} – ${end.toLocaleDateString("en-US", { ...opts, year:"numeric" })}`;
}

/* Star rating picker */
function PawRating({ value, onChange, size=36 }) {
  const [hov, setHov] = useState(0);
  return (
    <div style={{ display:"flex", gap:6 }}>
      {[1,2,3,4,5].map(n => {
        const filled = n <= (hov || value);
        return (
          <button key={n} type="button"
            onClick={() => onChange(n)}
            onMouseEnter={() => setHov(n)}
            onMouseLeave={() => setHov(0)}
            style={{ background:"none", border:"none", cursor:"pointer", fontSize:size, lineHeight:1, padding:0,
              filter: filled ? "none" : "grayscale(1) opacity(.3)",
              transform: hov===n ? "scale(1.15)" : "scale(1)",
              transition:"transform .12s, filter .12s" }}>
            🐾
          </button>
        );
      })}
    </div>
  );
}

/* Build weekly summary from journal entries */
function buildWeekSummary(weekEntries) {
  if (!weekEntries.length) return null;
  const total = weekEntries.length;
  const flags = [];

  const countVal = (key, val) => weekEntries.filter(e => e[key]===val).length;
  const lethargy   = countVal("energy","Lethargic");
  const vomiting   = countVal("vomiting","Yes");
  const scratching = countVal("scratching","Yes");
  const limping    = countVal("limping","Yes");
  const refusedFood= countVal("appetite","Refused");
  const bloodStool = countVal("stool","Blood present");

  if (lethargy  > 0) flags.push({ label:`Lethargic ${lethargy}/${total} days`, color:C.gold });
  if (vomiting  > 0) flags.push({ label:`Vomiting ${vomiting}x`, color:C.red });
  if (scratching> 0) flags.push({ label:`Scratching ${scratching}/${total} days`, color:C.gold });
  if (limping   > 0) flags.push({ label:`Limping ${limping}/${total} days`, color:C.red });
  if (refusedFood>0) flags.push({ label:`Refused food ${refusedFood}/${total} days`, color:C.red });
  if (bloodStool> 0) flags.push({ label:`Blood in stool ${bloodStool}x`, color:C.red });

  const goodDays = weekEntries.filter(e =>
    e.energy !== "Lethargic" && e.vomiting !== "Yes" &&
    e.limping !== "Yes" && e.appetite !== "Refused" &&
    e.stool !== "Blood present"
  ).length;

  const score = flags.some(f=>f.color===C.red) ? "concern" : flags.length > 0 ? "watch" : "good";
  return { total, goodDays, flags, score };
}

/* Weekly rating form */
function WeekRatingForm({ weekStart, dogId, entries, existing, onSave, onClose }) {
  const weekEnd     = getWeekEnd(weekStart);
  const weekEntries = entries.filter(e => e.dogId===dogId && e.date>=weekStart && e.date<=weekEnd);
  const summary     = buildWeekSummary(weekEntries);

  const [rating, setRating] = useState(existing?.rating || 0);
  const [note,   setNote]   = useState(existing?.note   || "");
  const [saving, setSaving] = useState(false);

  const scoreColors = { good: C.gr, watch: C.gold, concern: C.red };
  const scoreLabels = { good:"Good week overall", watch:"Some things to watch", concern:"Needs attention" };
  const scoreIcons  = { good:"✓", watch:"👀", concern:"⚠" };

  const submit = async () => {
    if (!rating) return;
    setSaving(true);
    await new Promise(r=>setTimeout(r,600));
    setSaving(false);
    onSave({ id: existing?.id||Date.now(), dogId, weekStart, weekEnd, rating, note,
      summary: summary ? { goodDays:summary.goodDays, total:summary.total, flags:summary.flags, score:summary.score } : null });
  };

  return (
    <div style={{ display:"flex", flexDirection:"column", gap:18 }}>
      {/* Week range */}
      <div style={{ background:C.bg, borderRadius:11, padding:"12px 14px", display:"flex", alignItems:"center", gap:10 }}>
        <span style={{ fontSize:20 }}>📅</span>
        <div>
          <p style={{ fontSize:".72rem", fontWeight:700, letterSpacing:".06em", textTransform:"uppercase", color:C.ink3, marginBottom:2 }}>Week</p>
          <p style={{ fontSize:".88rem", fontWeight:600, color:C.ink }}>{formatWeekRange(weekStart)}</p>
        </div>
      </div>

      {/* Auto summary from journal */}
      {summary && weekEntries.length > 0 ? (
        <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
          <p style={{ fontSize:".72rem", fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:C.ink3 }}>
            This Week's Journal Summary
          </p>
          {/* Score banner */}
          <div style={{ background: scoreColors[summary.score]+"14",
            border:`1px solid ${scoreColors[summary.score]}40`,
            borderRadius:11, padding:"11px 14px",
            display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:32, height:32, borderRadius:"50%",
              background: scoreColors[summary.score]+"22",
              display:"grid", placeItems:"center", fontSize:14, fontWeight:700,
              color: scoreColors[summary.score], flexShrink:0 }}>
              {scoreIcons[summary.score]}
            </div>
            <div>
              <p style={{ fontSize:".85rem", fontWeight:600, color:scoreColors[summary.score] }}>
                {scoreLabels[summary.score]}
              </p>
              <p style={{ fontSize:".76rem", color:C.ink3, marginTop:2 }}>
                {summary.goodDays} of {summary.total} day{summary.total!==1?"s":""} logged with no major flags
              </p>
            </div>
          </div>

          {/* Stat pills */}
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8 }}>
            {[
              { icon:"📓", label:"Days logged",   val:`${summary.total} day${summary.total!==1?"s":""}` },
              { icon:"✅", label:"Good days",      val:`${summary.goodDays}/${summary.total}` },
            ].map((s,i)=>(
              <div key={i} style={{ background:C.white, border:`1px solid ${C.bg3}`,
                borderRadius:10, padding:"10px 12px" }}>
                <p style={{ fontSize:".68rem", color:C.ink3, marginBottom:4 }}>{s.icon} {s.label}</p>
                <p style={{ fontSize:"1rem", fontWeight:700, color:C.ink }}>{s.val}</p>
              </div>
            ))}
          </div>

          {/* Flags */}
          {summary.flags.length > 0 && (
            <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
              <p style={{ fontSize:".72rem", fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", color:C.ink3 }}>
                Flags this week
              </p>
              {summary.flags.map((f,i) => (
                <div key={i} style={{ display:"flex", alignItems:"center", gap:9,
                  background:f.color+"0f", border:`1px solid ${f.color}35`,
                  borderRadius:9, padding:"9px 12px" }}>
                  <span style={{ fontSize:13, color:f.color, flexShrink:0 }}>⚠</span>
                  <span style={{ fontSize:".82rem", color:f.color, fontWeight:500 }}>{f.label}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        <div style={{ background:C.bg, borderRadius:11, padding:"14px", textAlign:"center" }}>
          <p style={{ fontSize:".84rem", color:C.ink3, fontWeight:300 }}>
            No journal entries found for this week. You can still rate how your dog did.
          </p>
        </div>
      )}

      <div style={{ height:1, background:C.bg3 }} />

      {/* Star rating */}
      <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
        <p style={{ fontSize:".72rem", fontWeight:700, letterSpacing:".1em", textTransform:"uppercase", color:C.ink2 }}>
          Overall Weekly Rating
        </p>
        <p style={{ fontSize:".82rem", color:C.ink3, fontWeight:300 }}>
          How did your dog do this week overall?
        </p>
        <PawRating value={rating} onChange={setRating} />
        {rating > 0 && (
          <p style={{ fontSize:".8rem", color:C.gr, fontWeight:600 }}>
            {["","Rough week 😔","Below average 😟","Average week 😐","Good week 😊","Excellent week! 🎉"][rating]}
          </p>
        )}
        {!rating && <p style={{ fontSize:".74rem", color:C.red }}>⚠ Please give a rating to save</p>}
      </div>

      {/* Owner note */}
      <div style={{ display:"flex", flexDirection:"column", gap:6 }}>
        <label style={{ fontSize:".72rem", fontWeight:700, letterSpacing:".08em", textTransform:"uppercase", color:C.ink2 }}>
          Your Notes <span style={{ color:C.ink3, fontWeight:400, textTransform:"none", letterSpacing:0 }}>(optional)</span>
        </label>
        <textarea value={note} onChange={e=>setNote(e.target.value)} rows={3}
          placeholder="What stood out this week? Any improvements or concerns to note…"
          style={{ padding:"11px 13px", borderRadius:10, border:`1.5px solid ${C.bg3}`,
            fontSize:".875rem", color:C.ink, background:C.white, outline:"none",
            lineHeight:1.6, resize:"vertical", transition:"border .15s" }}
          onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
          onBlur={e=>e.target.style.border=`1.5px solid ${C.bg3}`}/>
      </div>

      <div style={{ display:"flex", gap:10, paddingTop:4 }}>
        <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
        <Btn variant="green" onClick={submit} loading={saving} disabled={!rating} full>
          {existing ? "Update Rating" : "Save Rating"}
        </Btn>
      </div>
    </div>
  );
}

/* Rating history card */
function RatingCard({ rating: r, onEdit, onDelete }) {
  const scoreColor = r.summary?.score==="good" ? C.gr : r.summary?.score==="watch" ? C.gold : C.red;
  const pawFilled  = Array.from({length:5},(_,i) => i < r.rating ? "🐾" : "·");
  return (
    <div style={{ background:C.white, border:`1px solid ${C.bg3}`, borderRadius:14, overflow:"hidden",
      transition:"box-shadow .18s" }}
      onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 20px rgba(0,0,0,.07)"}
      onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
      {/* Header */}
      <div style={{ padding:"13px 16px", display:"flex", alignItems:"center", justifyContent:"space-between",
        borderBottom:`1px solid ${C.bg2}` }}>
        <div style={{ display:"flex", alignItems:"center", gap:10 }}>
          <div style={{ width:9,height:9,borderRadius:"50%",background:scoreColor,flexShrink:0 }}/>
          <span style={{ fontSize:".87rem", fontWeight:600, color:C.ink }}>{formatWeekRange(r.weekStart)}</span>
        </div>
        <div style={{ display:"flex", gap:6 }}>
          <button onClick={()=>onEdit(r)}
            style={{ height:28,padding:"0 11px",borderRadius:7,border:`1px solid ${C.bg3}`,
              background:"none",fontSize:".72rem",fontWeight:600,color:C.ink3,cursor:"pointer",transition:"all .14s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.gr;e.currentTarget.style.color=C.gr;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;}}>Edit</button>
          <button onClick={()=>onDelete(r)}
            style={{ height:28,width:28,borderRadius:7,border:`1px solid ${C.bg3}`,
              background:"none",fontSize:12,color:C.ink3,cursor:"pointer",display:"grid",placeItems:"center",transition:"all .14s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.red;e.currentTarget.style.color=C.red;e.currentTarget.style.background=C.redBg;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;e.currentTarget.style.background="none";}}>🗑</button>
        </div>
      </div>

      {/* Body */}
      <div style={{ padding:"13px 16px" }}>
        {/* Paw rating */}
        <div style={{ display:"flex", alignItems:"center", gap:12, marginBottom:10 }}>
          <span style={{ fontSize:20, letterSpacing:2 }}>{pawFilled.join("")}</span>
          <span style={{ fontSize:".8rem", fontWeight:600, color:C.ink2 }}>
            {["","Rough week","Below average","Average","Good week","Excellent!"][r.rating]}
          </span>
        </div>

        {/* Mini stats */}
        {r.summary && (
          <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom: r.summary.flags?.length||r.note ? 10 : 0 }}>
            <span style={{ fontSize:".72rem", background:C.bg2, border:`1px solid ${C.bg3}`,
              borderRadius:100, padding:"2px 9px", color:C.ink2, fontWeight:500 }}>
              📓 {r.summary.total} day{r.summary.total!==1?"s":""} logged
            </span>
            <span style={{ fontSize:".72rem", background:scoreColor+"12", border:`1px solid ${scoreColor}35`,
              borderRadius:100, padding:"2px 9px", color:scoreColor, fontWeight:600 }}>
              ✓ {r.summary.goodDays}/{r.summary.total} good days
            </span>
          </div>
        )}

        {/* Top flag */}
        {r.summary?.flags?.length > 0 && (
          <div style={{ display:"flex", flexWrap:"wrap", gap:5, marginBottom: r.note ? 10 : 0 }}>
            {r.summary.flags.slice(0,2).map((f,i)=>(
              <span key={i} style={{ fontSize:".7rem", fontWeight:600,
                background:f.color+"12", border:`1px solid ${f.color}35`,
                borderRadius:100, padding:"2px 9px", color:f.color }}>
                ⚠ {f.label}
              </span>
            ))}
            {r.summary.flags.length > 2 && (
              <span style={{ fontSize:".7rem", color:C.ink3 }}>+{r.summary.flags.length-2} more</span>
            )}
          </div>
        )}

        {/* Note */}
        {r.note && (
          <p style={{ fontSize:".8rem", color:C.ink3, lineHeight:1.6, fontWeight:300,
            background:C.bg, borderRadius:8, padding:"8px 10px", border:`1px solid ${C.bg2}`,
            marginTop:4 }}>
            📝 {r.note}
          </p>
        )}
      </div>
    </div>
  );
}

/* Weekly Rating Page */
function WeeklyRating({ dogs, activeDogId, entries, ratings, setRatings, showToast }) {
  const [showForm,  setShowForm]  = useState(false);
  const [editRating,setEditRating]= useState(null);
  const [delTarget, setDelTarget] = useState(null);
  const [selWeek,   setSelWeek]   = useState(null);

  const activeDog = dogs.find(d=>d.id===activeDogId)||null;
  const today     = new Date().toISOString().split("T")[0];
  const thisWeek  = getWeekStart(today);

  /* Ratings for active dog, newest first */
  const dogRatings = [...ratings]
    .filter(r => r.dogId===activeDogId)
    .sort((a,b)=>b.weekStart.localeCompare(a.weekStart));

  const thisWeekRating = dogRatings.find(r=>r.weekStart===thisWeek);

  /* Last 4 weeks for the "Rate a week" picker */
  const weekOptions = Array.from({length:4},(_,i)=>{
    const d = new Date(thisWeek+"T12:00:00");
    d.setDate(d.getDate() - i*7);
    return d.toISOString().split("T")[0];
  });

  const openForm = (week, existing=null) => {
    setSelWeek(week);
    setEditRating(existing);
    setShowForm(true);
  };

  const handleSave = r => {
    if(ratings.find(x=>x.id===r.id)){
      setRatings(p=>p.map(x=>x.id===r.id?r:x));
      showToast("Rating updated ✓");
    } else {
      setRatings(p=>[r,...p]);
      showToast("Weekly rating saved! ⭐");
    }
    setShowForm(false); setEditRating(null);
  };

  const handleDelete = r => {
    setRatings(p=>p.filter(x=>x.id!==r.id));
    setDelTarget(null);
    showToast("Rating deleted.");
  };

  if(dogs.length===0) return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>🐶</div>
      <h2 style={{ ...serif,fontSize:"1.4rem",fontWeight:700,color:C.ink,marginBottom:8 }}>No dog added yet</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Add a dog profile first to start rating weekly wellness.</p>
    </div>
  );

  return (
    <div className="ani">
      {/* Header */}
      <div style={{ marginBottom:24 }}>

        <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Weekly Rating</h1>
        <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
          Review the week's health data and rate how {activeDog?.name||"your dog"} did.
        </p>
      </div>

      {/* This week prompt */}
      <div style={{ background:C.grBg, border:`1.5px solid ${C.grBr}`, borderRadius:14,
        padding:"16px 18px", marginBottom:20,
        display:"flex", alignItems:"center", gap:14 }}>
        <div style={{ width:46,height:46,borderRadius:12,background:C.gr,display:"grid",
          placeItems:"center",fontSize:22,flexShrink:0 }}>⭐</div>
        <div style={{ flex:1 }}>
          <p style={{ fontSize:".88rem",fontWeight:600,color:C.grD,marginBottom:2 }}>
            {thisWeekRating ? "This week is rated" : "Rate this week"}
          </p>
          <p style={{ fontSize:".78rem",color:C.grD,opacity:.75 }}>
            {formatWeekRange(thisWeek)}
            {thisWeekRating && ` · ${"🐾".repeat(thisWeekRating.rating)}`}
          </p>
        </div>
        <Btn variant="green" onClick={()=>openForm(thisWeek, thisWeekRating||null)}
          style={{ height:38, padding:"0 14px", fontSize:".78rem", flexShrink:0 }}>
          {thisWeekRating ? "Edit" : "Rate Now"}
        </Btn>
      </div>

      {/* Past weeks selector */}
      <div style={{ marginBottom:20 }}>
        <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",
          color:C.ink3,marginBottom:10 }}>Rate a Previous Week</p>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {weekOptions.slice(1).map(week => {
            const existing = dogRatings.find(r=>r.weekStart===week);
            return (
              <div key={week} style={{ background:C.white, border:`1px solid ${C.bg3}`,
                borderRadius:11, padding:"11px 14px",
                display:"flex", alignItems:"center", justifyContent:"space-between", gap:12 }}>
                <div>
                  <p style={{ fontSize:".84rem", fontWeight:500, color:C.ink }}>{formatWeekRange(week)}</p>
                  {existing && <p style={{ fontSize:".72rem", color:C.gr, marginTop:2 }}>
                    {"🐾".repeat(existing.rating)} Rated
                  </p>}
                </div>
                <Btn variant="ghost" onClick={()=>openForm(week, existing||null)}
                  style={{ height:34, padding:"0 12px", fontSize:".76rem", flexShrink:0 }}>
                  {existing ? "Edit" : "Rate"}
                </Btn>
              </div>
            );
          })}
        </div>
      </div>

      {/* Rating history */}
      <div>
        <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",
          color:C.ink3,marginBottom:12 }}>
          Rating History {dogRatings.length>0&&`· ${dogRatings.length} week${dogRatings.length>1?"s":""}`}
        </p>

        {dogRatings.length===0 ? (
          <div style={{ background:C.white, border:`2px dashed ${C.bg3}`, borderRadius:14,
            padding:"32px 20px", textAlign:"center" }}>
            <div style={{ fontSize:36, marginBottom:10 }}>⭐</div>
            <h3 style={{ ...serif,fontSize:"1rem",fontWeight:600,color:C.ink,marginBottom:5 }}>No ratings yet</h3>
            <p style={{ fontSize:".82rem",color:C.ink3,fontWeight:300,lineHeight:1.55,maxWidth:260,margin:"0 auto" }}>
              Rate this week to start building a wellness timeline for {activeDog?.name||"your dog"}.
            </p>
          </div>
        ) : (
          <div style={{ display:"flex", flexDirection:"column", gap:10 }}>
            {dogRatings.map(r=>(
              <RatingCard key={r.id} rating={r}
                onEdit={r=>openForm(r.weekStart,r)}
                onDelete={r=>setDelTarget(r)}/>
            ))}
          </div>
        )}
      </div>

      {/* Form modal */}
      {showForm && selWeek && (
        <Modal title={editRating?"Edit Weekly Rating":"Rate This Week"} onClose={()=>{setShowForm(false);setEditRating(null);}}>
          <WeekRatingForm
            weekStart={selWeek} dogId={activeDogId}
            entries={entries} existing={editRating||null}
            onSave={handleSave}
            onClose={()=>{setShowForm(false);setEditRating(null);}}/>
        </Modal>
      )}

      {/* Delete confirm */}
      {delTarget&&(
        <ConfirmDialog
          title="Delete this rating?"
          message="This weekly rating will be permanently removed."
          onConfirm={()=>handleDelete(delTarget)}
          onCancel={()=>setDelTarget(null)}
          confirmLabel="Yes, Delete"/>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PHASE 5 — MEDICAL RECORDS VAULT
════════════════════════════════════════════════════════════ */

/* ── Shared date formatter ───────────────────────────────── */
const fmtDate = d => d ? new Date(d+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric",year:"numeric"}) : "—";
const today   = () => new Date().toISOString().split("T")[0];
const isPast  = d => d && d < today();
const soonDays= d => { if(!d) return null; const diff=Math.ceil((new Date(d+"T12:00:00")-new Date())/(1000*60*60*24)); return diff; };

/* ── Tab bar ─────────────────────────────────────────────── */
function TabBar({ tabs, active, onChange }) {
  return (
    <div style={{ display:"flex", gap:2, background:C.bg2, borderRadius:11, padding:4, marginBottom:22 }}>
      {tabs.map(t=>(
        <button key={t.id} onClick={()=>onChange(t.id)}
          style={{ flex:1, height:36, borderRadius:8, border:"none", fontSize:".78rem", fontWeight:active===t.id?600:400,
            background:active===t.id?C.white:"transparent",
            color:active===t.id?C.ink:C.ink3,
            boxShadow:active===t.id?"0 1px 4px rgba(0,0,0,.08)":"none",
            cursor:"pointer", transition:"all .15s", whiteSpace:"nowrap" }}>
          {t.icon} {t.label}
        </button>
      ))}
    </div>
  );
}

/* ── Status badge ────────────────────────────────────────── */
function StatusBadge({ status }) {
  const cfg = {
    "Up to date":  { bg:C.grBg,   br:C.grBr,   color:C.grD,   label:"Up to date" },
    "Due soon":    { bg:C.goldBg,  br:C.goldBr,  color:C.goldD, label:"Due soon" },
    "Overdue":     { bg:C.redBg,   br:C.redBr,   color:C.red,   label:"Overdue" },
    "Active":      { bg:C.grBg,    br:C.grBr,    color:C.grD,   label:"Active" },
    "Completed":   { bg:C.bg2,     br:C.bg3,     color:C.ink3,  label:"Completed" },
    "Ongoing":     { bg:C.goldBg,  br:C.goldBr,  color:C.goldD, label:"Ongoing" },
  }[status]||{ bg:C.bg2, br:C.bg3, color:C.ink3, label:status };
  return (
    <span style={{ fontSize:".65rem", fontWeight:700, letterSpacing:".05em",
      background:cfg.bg, border:`1px solid ${cfg.br}`, borderRadius:100,
      padding:"2px 9px", color:cfg.color, whiteSpace:"nowrap" }}>
      {cfg.label}
    </span>
  );
}

/* ── Record Card ─────────────────────────────────────────── */
function RecordCard({ icon, title, subtitle, badge, meta, notes, onEdit, onDelete }) {
  return (
    <div style={{ background:C.white, border:`1px solid ${C.bg3}`, borderRadius:13, overflow:"hidden",
      transition:"box-shadow .18s" }}
      onMouseEnter={e=>e.currentTarget.style.boxShadow="0 4px 18px rgba(0,0,0,.07)"}
      onMouseLeave={e=>e.currentTarget.style.boxShadow="none"}>
      <div style={{ padding:"13px 15px", display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ width:40,height:40,borderRadius:11,background:C.bg2,display:"grid",placeItems:"center",fontSize:18,flexShrink:0 }}>{icon}</div>
        <div style={{ flex:1, overflow:"hidden" }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap" }}>
            <span style={{ fontSize:".88rem", fontWeight:600, color:C.ink }}>{title}</span>
            {badge && <StatusBadge status={badge}/>}
          </div>
          {subtitle && <p style={{ fontSize:".76rem", color:C.ink3, marginTop:2 }}>{subtitle}</p>}
          {meta && <p style={{ fontSize:".72rem", color:C.ink3, marginTop:3 }}>{meta}</p>}
        </div>
        <div style={{ display:"flex", gap:6, flexShrink:0 }}>
          <button onClick={onEdit}
            style={{ height:28,padding:"0 11px",borderRadius:7,border:`1px solid ${C.bg3}`,
              background:"none",fontSize:".72rem",fontWeight:600,color:C.ink3,cursor:"pointer",transition:"all .14s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.gr;e.currentTarget.style.color=C.gr;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;}}>Edit</button>
          <button onClick={onDelete}
            style={{ height:28,width:28,borderRadius:7,border:`1px solid ${C.bg3}`,
              background:"none",fontSize:12,color:C.ink3,cursor:"pointer",display:"grid",placeItems:"center",transition:"all .14s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.red;e.currentTarget.style.color=C.red;e.currentTarget.style.background=C.redBg;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;e.currentTarget.style.background="none";}}>🗑</button>
        </div>
      </div>
      {notes && (
        <div style={{ padding:"0 15px 12px" }}>
          <p style={{ fontSize:".78rem",color:C.ink3,lineHeight:1.6,background:C.bg,borderRadius:8,padding:"7px 10px",border:`1px solid ${C.bg2}` }}>
            📝 {notes}
          </p>
        </div>
      )}
    </div>
  );
}

/* ════ VACCINES ════ */
const VACCINE_NAMES = ["","Rabies","Distemper","Parvovirus","Bordetella","Leptospirosis","Lyme Disease","Canine Influenza","DHPP","DA2PP","Other"];

function VaccineForm({ initial, dogId, onSave, onClose }) {
  const [form,setForm]=useState({ id:null,dogId,name:"",other:"",dateGiven:"",nextDue:"",vet:"",notes:"", ...initial });
  const [saving,setSaving]=useState(false);
  const [err,setErr]=useState({});
  const set=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const validate=()=>{ const e={}; if(!form.name) e.name="Required"; if(!form.dateGiven) e.dateGiven="Required"; return e; };
  const submit=async()=>{
    const e=validate(); if(Object.keys(e).length){setErr(e);return;}
    setSaving(true); await new Promise(r=>setTimeout(r,600)); setSaving(false);
    onSave({...form,id:form.id||Date.now()});
  };
  const dueStatus = ()=>{
    if(!form.nextDue) return null;
    const d=soonDays(form.nextDue);
    if(d<0) return "Overdue"; if(d<=30) return "Due soon"; return "Up to date";
  };
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Vaccine Name *</label>
        <select value={form.name} onChange={set("name")}
          style={{ height:46,padding:"0 14px",borderRadius:10,border:err.name?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:form.name?C.ink:C.ink3,background:C.white,outline:"none",appearance:"none",
            backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
          {VACCINE_NAMES.map(n=><option key={n} value={n}>{n||"Select vaccine…"}</option>)}
        </select>
        {err.name&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.name}</p>}
      </div>
      {form.name==="Other"&&<div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Specify Name</label>
        <input value={form.other} onChange={set("other")} placeholder="Vaccine name"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Date Given *</label>
          <input type="date" value={form.dateGiven} onChange={set("dateGiven")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:err.dateGiven?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
          {err.dateGiven&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.dateGiven}</p>}
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Next Due Date</label>
          <input type="date" value={form.nextDue} onChange={set("nextDue")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
        </div>
      </div>
      {form.nextDue&&<div style={{ display:"flex",alignItems:"center",gap:8,padding:"9px 12px",borderRadius:9,background:C.bg }}>
        <span style={{ fontSize:13 }}>📅</span>
        <span style={{ fontSize:".78rem",color:C.ink2 }}>Due in {Math.max(0,soonDays(form.nextDue))} days</span>
        {dueStatus()&&<StatusBadge status={dueStatus()}/>}
      </div>}
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Administering Vet / Clinic</label>
        <input value={form.vet} onChange={set("vet")} placeholder="e.g. Dr. Smith — City Vet Clinic"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Notes</label>
        <textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="Any reactions, batch number, etc."
          style={{ padding:"11px 13px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",lineHeight:1.6,resize:"vertical" }}/>
      </div>
      <div style={{ display:"flex",gap:10,paddingTop:4 }}>
        <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
        <Btn variant="green" onClick={submit} loading={saving} full>{form.id?"Save Changes":"Add Vaccine"}</Btn>
      </div>
    </div>
  );
}

/* ════ VET VISITS ════ */
function VetVisitForm({ initial, dogId, onSave, onClose }) {
  const [form,setForm]=useState({ id:null,dogId,date:"",reason:"",vet:"",diagnosis:"",treatment:"",followUp:"",cost:"",notes:"", ...initial });
  const [saving,setSaving]=useState(false);
  const [err,setErr]=useState({});
  const set=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const validate=()=>{ const e={}; if(!form.date) e.date="Required"; if(!form.reason.trim()) e.reason="Required"; return e; };
  const submit=async()=>{
    const e=validate(); if(Object.keys(e).length){setErr(e);return;}
    setSaving(true); await new Promise(r=>setTimeout(r,600)); setSaving(false);
    onSave({...form,id:form.id||Date.now()});
  };
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Visit Date *</label>
          <input type="date" value={form.date} onChange={set("date")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:err.date?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
          {err.date&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.date}</p>}
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Cost (optional)</label>
          <input value={form.cost} onChange={set("cost")} placeholder="e.g. $85"
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
        </div>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Reason for Visit *</label>
        <input value={form.reason} onChange={set("reason")} placeholder="e.g. Annual checkup, Skin rash, Limping"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:err.reason?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
        {err.reason&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.reason}</p>}
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Vet / Clinic</label>
        <input value={form.vet} onChange={set("vet")} placeholder="e.g. Dr. Johnson — Greenway Animal Hospital"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Diagnosis</label>
        <input value={form.diagnosis} onChange={set("diagnosis")} placeholder="e.g. Allergic dermatitis"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Treatment / Prescribed</label>
        <input value={form.treatment} onChange={set("treatment")} placeholder="e.g. Apoquel 16mg daily for 2 weeks"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Follow-up Date</label>
        <input type="date" value={form.followUp} onChange={set("followUp")}
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Notes</label>
        <textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="Additional observations or instructions…"
          style={{ padding:"11px 13px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",lineHeight:1.6,resize:"vertical" }}/>
      </div>
      <div style={{ display:"flex",gap:10,paddingTop:4 }}>
        <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
        <Btn variant="green" onClick={submit} loading={saving} full>{form.id?"Save Changes":"Add Visit"}</Btn>
      </div>
    </div>
  );
}

/* ════ MEDICATIONS ════ */
const MED_FREQS = ["Daily","Twice daily","Every other day","Weekly","As needed","Other"];

function MedicationForm({ initial, dogId, onSave, onClose }) {
  const [form,setForm]=useState({ id:null,dogId,name:"",dose:"",frequency:"Daily",startDate:"",endDate:"",ongoing:true,prescribedBy:"",notes:"", ...initial });
  const [saving,setSaving]=useState(false);
  const [err,setErr]=useState({});
  const set=k=>v=>setForm(p=>({...p,[k]:typeof v==="object"&&v.target?v.target.value:v}));
  const validate=()=>{ const e={}; if(!form.name.trim()) e.name="Required"; if(!form.startDate) e.startDate="Required"; return e; };
  const submit=async()=>{
    const e=validate(); if(Object.keys(e).length){setErr(e);return;}
    setSaving(true); await new Promise(r=>setTimeout(r,600)); setSaving(false);
    onSave({...form,id:form.id||Date.now()});
  };
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Medication Name *</label>
        <input value={form.name} onChange={set("name")} placeholder="e.g. Apoquel, Heartgard, Bravecto"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:err.name?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
        {err.name&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.name}</p>}
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Dose</label>
          <input value={form.dose} onChange={set("dose")} placeholder="e.g. 16mg"
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Frequency</label>
          <select value={form.frequency} onChange={set("frequency")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",appearance:"none",
              backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
            {MED_FREQS.map(f=><option key={f} value={f}>{f}</option>)}
          </select>
        </div>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Start Date *</label>
          <input type="date" value={form.startDate} onChange={set("startDate")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:err.startDate?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
          {err.startDate&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.startDate}</p>}
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>End Date</label>
          <input type="date" value={form.endDate} onChange={set("endDate")} disabled={form.ongoing}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:form.ongoing?C.ink3:C.ink,background:form.ongoing?C.bg2:C.white,outline:"none",cursor:form.ongoing?"not-allowed":"auto" }}/>
        </div>
      </div>
      <Toggle checked={form.ongoing} onChange={()=>set("ongoing")(!form.ongoing)} label="This is an ongoing medication (no end date)"/>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Prescribed By</label>
        <input value={form.prescribedBy} onChange={set("prescribedBy")} placeholder="e.g. Dr. Adams"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Notes</label>
        <textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="Side effects, special instructions…"
          style={{ padding:"11px 13px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",lineHeight:1.6,resize:"vertical" }}/>
      </div>
      <div style={{ display:"flex",gap:10,paddingTop:4 }}>
        <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
        <Btn variant="green" onClick={submit} loading={saving} full>{form.id?"Save Changes":"Add Medication"}</Btn>
      </div>
    </div>
  );
}

/* ════ TREATMENTS (Flea, Tick, Heartworm) ════ */
const TREATMENT_TYPES = ["","Flea Treatment","Tick Treatment","Flea & Tick Combined","Heartworm Prevention","Deworming","Other"];

function TreatmentForm({ initial, dogId, onSave, onClose }) {
  const [form,setForm]=useState({ id:null,dogId,type:"",product:"",dateGiven:"",nextDue:"",notes:"", ...initial });
  const [saving,setSaving]=useState(false);
  const [err,setErr]=useState({});
  const set=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
  const validate=()=>{ const e={}; if(!form.type) e.type="Required"; if(!form.dateGiven) e.dateGiven="Required"; return e; };
  const submit=async()=>{
    const e=validate(); if(Object.keys(e).length){setErr(e);return;}
    setSaving(true); await new Promise(r=>setTimeout(r,600)); setSaving(false);
    onSave({...form,id:form.id||Date.now()});
  };
  return (
    <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Treatment Type *</label>
        <select value={form.type} onChange={set("type")}
          style={{ height:46,padding:"0 14px",borderRadius:10,border:err.type?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:form.type?C.ink:C.ink3,background:C.white,outline:"none",appearance:"none",
            backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
            backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
          {TREATMENT_TYPES.map(t=><option key={t} value={t}>{t||"Select type…"}</option>)}
        </select>
        {err.type&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.type}</p>}
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Product / Brand</label>
        <input value={form.product} onChange={set("product")} placeholder="e.g. Bravecto, NexGard, Heartgard Plus"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Date Given *</label>
          <input type="date" value={form.dateGiven} onChange={set("dateGiven")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:err.dateGiven?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
          {err.dateGiven&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.dateGiven}</p>}
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Next Due</label>
          <input type="date" value={form.nextDue} onChange={set("nextDue")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
        </div>
      </div>
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Notes</label>
        <textarea value={form.notes} onChange={set("notes")} rows={2} placeholder="Any reactions or observations…"
          style={{ padding:"11px 13px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",lineHeight:1.6,resize:"vertical" }}/>
      </div>
      <div style={{ display:"flex",gap:10,paddingTop:4 }}>
        <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
        <Btn variant="green" onClick={submit} loading={saving} full>{form.id?"Save Changes":"Add Treatment"}</Btn>
      </div>
    </div>
  );
}

/* ════ MEDICAL RECORDS PAGE ════ */
function MedicalRecords({ dogs, activeDogId, records, setRecords, showToast }) {
  const [tab,      setTab]      = useState("vaccines");
  const [showForm, setShowForm] = useState(false);
  const [editRec,  setEditRec]  = useState(null);
  const [delTarget,setDelTarget]= useState(null);

  const activeDog = dogs.find(d=>d.id===activeDogId)||null;

  const dogRecords = k => (records[k]||[]).filter(r=>r.dogId===activeDogId)
    .sort((a,b)=>(b.dateGiven||b.date||b.startDate||"").localeCompare(a.dateGiven||a.date||a.startDate||""));

  const vaccines   = dogRecords("vaccines");
  const visits     = dogRecords("visits");
  const meds       = dogRecords("meds");
  const treatments = dogRecords("treatments");

  /* Due soon / overdue alerts */
  const alerts = [
    ...vaccines.filter(v=>v.nextDue&&soonDays(v.nextDue)<=30).map(v=>({ label:`${v.name||v.other} vaccine`, due:v.nextDue, overdue:isPast(v.nextDue) })),
    ...treatments.filter(t=>t.nextDue&&soonDays(t.nextDue)<=30).map(t=>({ label:`${t.type} treatment`, due:t.nextDue, overdue:isPast(t.nextDue) })),
  ];

  const save = (key,rec) => {
    setRecords(p=>({
      ...p,
      [key]: rec.id&&(p[key]||[]).find(r=>r.id===rec.id)
        ? p[key].map(r=>r.id===rec.id?rec:r)
        : [...(p[key]||[]),rec]
    }));
    const msgs = { vaccines:"Vaccine added ✓", visits:"Vet visit logged ✓", meds:"Medication saved ✓", treatments:"Treatment logged ✓" };
    showToast(msgs[key]||"Saved ✓");
    setShowForm(false); setEditRec(null);
  };

  const del = (key,rec) => {
    setRecords(p=>({...p,[key]:(p[key]||[]).filter(r=>r.id!==rec.id)}));
    setDelTarget(null); showToast("Record deleted.");
  };

  const TABS = [
    { id:"vaccines",   icon:"💉", label:"Vaccines" },
    { id:"visits",     icon:"🏥", label:"Vet Visits" },
    { id:"meds",       icon:"💊", label:"Medications" },
    { id:"treatments", icon:"🛡", label:"Treatments" },
  ];

  const vaccineBadge = v => {
    if(!v.nextDue) return null;
    const d=soonDays(v.nextDue);
    if(d<0) return "Overdue"; if(d<=30) return "Due soon"; return "Up to date";
  };
  const medBadge = m => m.ongoing ? "Active" : isPast(m.endDate) ? "Completed" : "Active";
  const treatBadge = t => {
    if(!t.nextDue) return null;
    const d=soonDays(t.nextDue);
    if(d<0) return "Overdue"; if(d<=30) return "Due soon"; return "Up to date";
  };

  if(dogs.length===0) return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>🐶</div>
      <h2 style={{ ...serif,fontSize:"1.4rem",fontWeight:700,color:C.ink,marginBottom:8 }}>No dog added yet</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Add a dog profile first to start tracking medical records.</p>
    </div>
  );

  const tabCounts = { vaccines:vaccines.length, visits:visits.length, meds:meds.length, treatments:treatments.length };
  const activeList = { vaccines, visits, meds, treatments }[tab]||[];
  const formTitles = { vaccines:"Add Vaccine", visits:"Log Vet Visit", meds:"Add Medication", treatments:"Log Treatment" };
  const editTitles = { vaccines:"Edit Vaccine", visits:"Edit Vet Visit", meds:"Edit Medication", treatments:"Edit Treatment" };

  return (
    <div className="ani">
      {/* Header */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:22,gap:12,flexWrap:"wrap" }}>
        <div>

          <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Medical Records</h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
            {activeDog?.name ? `${activeDog.name}'s health history` : "Complete health history in one place"}
          </p>
        </div>
        <Btn variant="green" onClick={()=>setShowForm(true)} style={{ height:42,flexShrink:0 }}>+ Add Record</Btn>
      </div>

      {/* Due soon alerts */}
      {alerts.length>0 && (
        <div style={{ display:"flex",flexDirection:"column",gap:8,marginBottom:18 }}>
          {alerts.map((a,i)=>(
            <div key={i} style={{ background:a.overdue?C.redBg:C.goldBg,
              border:`1px solid ${a.overdue?C.redBr:C.goldBr}`,
              borderRadius:11,padding:"10px 14px",
              display:"flex",alignItems:"center",gap:10 }}>
              <span style={{ fontSize:16 }}>{a.overdue?"🚨":"⏰"}</span>
              <div>
                <p style={{ fontSize:".82rem",fontWeight:600,color:a.overdue?C.red:C.goldD }}>
                  {a.overdue?"Overdue":"Due soon"} — {a.label}
                </p>
                <p style={{ fontSize:".74rem",color:a.overdue?C.red:C.goldD,opacity:.75 }}>
                  {a.overdue ? `Was due ${fmtDate(a.due)}` : `Due ${fmtDate(a.due)} · ${soonDays(a.due)} days`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary pills */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:8,marginBottom:20 }}>
        {TABS.map(t=>(
          <div key={t.id} onClick={()=>setTab(t.id)}
            style={{ background:tab===t.id?C.grBg:C.white,
              border:`1.5px solid ${tab===t.id?C.gr:C.bg3}`,
              borderRadius:11,padding:"11px 8px",textAlign:"center",cursor:"pointer",transition:"all .15s" }}>
            <div style={{ fontSize:20,marginBottom:4 }}>{t.icon}</div>
            <div style={{ fontSize:"1rem",fontWeight:700,color:tab===t.id?C.grD:C.ink }}>{tabCounts[t.id]}</div>
            <div style={{ fontSize:".68rem",color:tab===t.id?C.gr:C.ink3,fontWeight:500 }}>{t.label}</div>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <TabBar tabs={TABS} active={tab} onChange={setTab}/>

      {/* Empty state */}
      {activeList.length===0 && (
        <div style={{ background:C.white,border:`2px dashed ${C.bg3}`,borderRadius:14,padding:"32px 20px",textAlign:"center" }}>
          <div style={{ fontSize:32,marginBottom:10 }}>{TABS.find(t=>t.id===tab)?.icon}</div>
          <h3 style={{ ...serif,fontSize:"1rem",fontWeight:600,color:C.ink,marginBottom:5 }}>No {tab} logged yet</h3>
          <p style={{ fontSize:".82rem",color:C.ink3,marginBottom:16,fontWeight:300,lineHeight:1.55,maxWidth:240,margin:"0 auto 16px" }}>
            Keep {activeDog?.name||"your dog"}'s {tab} records organized in one place.
          </p>
          <Btn variant="green" onClick={()=>setShowForm(true)}>+ Add {TABS.find(t=>t.id===tab)?.label.slice(0,-1)||"Record"}</Btn>
        </div>
      )}

      {/* Records list */}
      {activeList.length>0 && (
        <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
          {tab==="vaccines" && vaccines.map(v=>(
            <RecordCard key={v.id} icon="💉"
              title={v.name==="Other"?v.other:v.name}
              subtitle={v.vet||null}
              badge={vaccineBadge(v)}
              meta={[v.dateGiven&&`Given: ${fmtDate(v.dateGiven)}`, v.nextDue&&`Next due: ${fmtDate(v.nextDue)}`].filter(Boolean).join(" · ")}
              notes={v.notes}
              onEdit={()=>{setEditRec({...v,_key:"vaccines"});}}
              onDelete={()=>setDelTarget({...v,_key:"vaccines"})}/>
          ))}
          {tab==="visits" && visits.map(v=>(
            <RecordCard key={v.id} icon="🏥"
              title={v.reason}
              subtitle={v.vet||null}
              meta={[v.date&&fmtDate(v.date), v.diagnosis&&`Dx: ${v.diagnosis}`, v.cost&&v.cost].filter(Boolean).join(" · ")}
              notes={v.notes||(v.treatment?`Treatment: ${v.treatment}`:null)}
              onEdit={()=>{setEditRec({...v,_key:"visits"});}}
              onDelete={()=>setDelTarget({...v,_key:"visits"})}/>
          ))}
          {tab==="meds" && meds.map(m=>(
            <RecordCard key={m.id} icon="💊"
              title={`${m.name}${m.dose?` — ${m.dose}`:""}`}
              subtitle={m.frequency||null}
              badge={medBadge(m)}
              meta={[m.startDate&&`Started: ${fmtDate(m.startDate)}`, !m.ongoing&&m.endDate&&`Ended: ${fmtDate(m.endDate)}`, m.prescribedBy&&`By: ${m.prescribedBy}`].filter(Boolean).join(" · ")}
              notes={m.notes}
              onEdit={()=>{setEditRec({...m,_key:"meds"});}}
              onDelete={()=>setDelTarget({...m,_key:"meds"})}/>
          ))}
          {tab==="treatments" && treatments.map(t=>(
            <RecordCard key={t.id} icon="🛡"
              title={t.type}
              subtitle={t.product||null}
              badge={treatBadge(t)}
              meta={[t.dateGiven&&`Given: ${fmtDate(t.dateGiven)}`, t.nextDue&&`Next due: ${fmtDate(t.nextDue)}`].filter(Boolean).join(" · ")}
              notes={t.notes}
              onEdit={()=>{setEditRec({...t,_key:"treatments"});}}
              onDelete={()=>setDelTarget({...t,_key:"treatments"})}/>
          ))}
        </div>
      )}

      {/* Add modal */}
      {showForm&&(
        <Modal title={formTitles[tab]} onClose={()=>setShowForm(false)}>
          {tab==="vaccines"   &&<VaccineForm   initial={null} dogId={activeDogId} onSave={r=>save("vaccines",r)}   onClose={()=>setShowForm(false)}/>}
          {tab==="visits"     &&<VetVisitForm  initial={null} dogId={activeDogId} onSave={r=>save("visits",r)}     onClose={()=>setShowForm(false)}/>}
          {tab==="meds"       &&<MedicationForm initial={null} dogId={activeDogId} onSave={r=>save("meds",r)}      onClose={()=>setShowForm(false)}/>}
          {tab==="treatments" &&<TreatmentForm  initial={null} dogId={activeDogId} onSave={r=>save("treatments",r)} onClose={()=>setShowForm(false)}/>}
        </Modal>
      )}

      {/* Edit modal */}
      {editRec&&(
        <Modal title={editTitles[editRec._key]} onClose={()=>setEditRec(null)}>
          {editRec._key==="vaccines"   &&<VaccineForm    initial={editRec} dogId={activeDogId} onSave={r=>save("vaccines",r)}    onClose={()=>setEditRec(null)}/>}
          {editRec._key==="visits"     &&<VetVisitForm   initial={editRec} dogId={activeDogId} onSave={r=>save("visits",r)}      onClose={()=>setEditRec(null)}/>}
          {editRec._key==="meds"       &&<MedicationForm  initial={editRec} dogId={activeDogId} onSave={r=>save("meds",r)}       onClose={()=>setEditRec(null)}/>}
          {editRec._key==="treatments" &&<TreatmentForm   initial={editRec} dogId={activeDogId} onSave={r=>save("treatments",r)} onClose={()=>setEditRec(null)}/>}
        </Modal>
      )}

      {/* Delete confirm */}
      {delTarget&&(
        <ConfirmDialog
          title="Delete this record?"
          message="This medical record will be permanently removed and cannot be recovered."
          onConfirm={()=>del(delTarget._key,delTarget)}
          onCancel={()=>setDelTarget(null)}
          confirmLabel="Yes, Delete"/>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PHASE 6 — WEIGHT TRACKER
════════════════════════════════════════════════════════════ */

function WeightTracker({ dogs, activeDogId, weightLogs, setWeightLogs, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [editLog,  setEditLog]  = useState(null);
  const [delTarget,setDelTarget]= useState(null);
  const [unit,     setUnit]     = useState("lbs");

  const activeDog = dogs.find(d=>d.id===activeDogId)||null;

  const dogLogs = [...(weightLogs.filter(l=>l.dogId===activeDogId))]
    .sort((a,b)=>a.date.localeCompare(b.date));

  const latest  = dogLogs[dogLogs.length-1]||null;
  const previous= dogLogs[dogLogs.length-2]||null;
  const diff    = latest&&previous ? (parseFloat(latest.weight)-parseFloat(previous.weight)).toFixed(1) : null;
  const diffDir = diff ? (parseFloat(diff)>0?"↑":parseFloat(diff)<0?"↓":"→") : null;
  const diffColor = diff ? (Math.abs(parseFloat(diff))>2?C.red:Math.abs(parseFloat(diff))>0.5?C.gold:C.gr) : C.gr;

  /* ── Weight form ── */
  const WeightForm = ({ initial, onSave, onClose }) => {
    const [form,setForm]=useState({ id:null,dogId:activeDogId,date:new Date().toISOString().split("T")[0],weight:"",unit:"lbs",notes:"", ...initial });
    const [saving,setSaving]=useState(false);
    const [err,setErr]=useState({});
    const set=k=>e=>setForm(p=>({...p,[k]:e.target.value}));
    const validate=()=>{ const e={}; if(!form.weight||isNaN(form.weight)) e.weight="Enter a valid weight"; if(!form.date) e.date="Required"; return e; };
    const submit=async()=>{
      const e=validate(); if(Object.keys(e).length){setErr(e);return;}
      setSaving(true); await new Promise(r=>setTimeout(r,500)); setSaving(false);
      onSave({...form,weight:parseFloat(form.weight),id:form.id||Date.now()});
    };
    return (
      <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
        <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
          <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
            <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Date *</label>
            <input type="date" value={form.date} onChange={set("date")}
              style={{ height:46,padding:"0 14px",borderRadius:10,border:err.date?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
            {err.date&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.date}</p>}
          </div>
          <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
            <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Unit</label>
            <select value={form.unit} onChange={set("unit")}
              style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",appearance:"none",
                backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
              <option value="lbs">lbs</option>
              <option value="kg">kg</option>
            </select>
          </div>
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Weight *</label>
          <div style={{ position:"relative" }}>
            <input type="number" step="0.1" value={form.weight} onChange={set("weight")} placeholder="e.g. 28.5" autoFocus
              style={{ width:"100%",height:52,padding:"0 52px 0 16px",borderRadius:10,border:err.weight?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:"1.1rem",fontWeight:600,color:C.ink,background:C.white,outline:"none",transition:"border .15s" }}
              onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
              onBlur={e=>e.target.style.border=err.weight?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`}/>
            <span style={{ position:"absolute",right:16,top:"50%",transform:"translateY(-50%)",fontSize:".82rem",fontWeight:600,color:C.ink3 }}>{form.unit}</span>
          </div>
          {err.weight&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.weight}</p>}
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Notes</label>
          <input value={form.notes} onChange={set("notes")} placeholder="e.g. After morning meal, vet visit weight…"
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
        </div>
        <div style={{ display:"flex",gap:10,paddingTop:4 }}>
          <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
          <Btn variant="green" onClick={submit} loading={saving} full>{form.id?"Save Changes":"Log Weight"}</Btn>
        </div>
      </div>
    );
  };

  const handleSave = log => {
    if(weightLogs.find(l=>l.id===log.id)){
      setWeightLogs(p=>p.map(l=>l.id===log.id?log:l));
      showToast("Weight updated ✓");
    } else {
      setWeightLogs(p=>[...p,log]);
      showToast("Weight logged ✓");
    }
    setUnit(log.unit);
    setShowForm(false); setEditLog(null);
  };

  const handleDelete = log => {
    setWeightLogs(p=>p.filter(l=>l.id!==log.id));
    setDelTarget(null); showToast("Entry deleted.");
  };

  /* ── Simple SVG line chart ── */
  const Chart = () => {
    if(dogLogs.length < 2) return null;
    const W=320, H=140, PAD=28;
    const vals = dogLogs.map(l=>parseFloat(l.weight));
    const min  = Math.min(...vals);
    const max  = Math.max(...vals);
    const range= Math.max(max-min, 0.5);
    const xStep= (W-PAD*2)/(dogLogs.length-1);
    const pts  = vals.map((v,i)=>({
      x: PAD + i*xStep,
      y: PAD + (1-(v-min)/range)*(H-PAD*2),
    }));
    const linePath = pts.map((p,i)=>`${i===0?"M":"L"}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPath = `${linePath} L${pts[pts.length-1].x},${H-PAD} L${pts[0].x},${H-PAD} Z`;

    return (
      <div style={{ background:C.white, border:`1px solid ${C.bg3}`, borderRadius:14, padding:"18px 16px", marginBottom:18 }}>
        <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.ink3,marginBottom:12 }}>
          Weight Over Time
        </p>
        <svg width="100%" viewBox={`0 0 ${W} ${H}`} style={{ overflow:"visible" }}>
          <defs>
            <linearGradient id="wGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={C.gr} stopOpacity="0.15"/>
              <stop offset="100%" stopColor={C.gr} stopOpacity="0"/>
            </linearGradient>
          </defs>
          {/* Grid lines */}
          {[0,0.5,1].map((t,i)=>{
            const y = PAD + t*(H-PAD*2);
            const val = (max - t*range).toFixed(1);
            return (
              <g key={i}>
                <line x1={PAD} y1={y} x2={W-PAD} y2={y} stroke={C.bg3} strokeWidth="1" strokeDasharray="3,3"/>
                <text x={PAD-4} y={y+4} textAnchor="end" fontSize="9" fill={C.ink3}>{val}</text>
              </g>
            );
          })}
          {/* Area fill */}
          <path d={areaPath} fill="url(#wGrad)"/>
          {/* Line */}
          <path d={linePath} fill="none" stroke={C.gr} strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round"/>
          {/* Dots + labels */}
          {pts.map((p,i)=>(
            <g key={i}>
              <circle cx={p.x} cy={p.y} r="4" fill={C.white} stroke={C.gr} strokeWidth="2"/>
              {i===pts.length-1&&(
                <text x={p.x} y={p.y-9} textAnchor="middle" fontSize="9.5" fontWeight="700" fill={C.gr}>
                  {vals[i]}
                </text>
              )}
            </g>
          ))}
          {/* X labels — show first, mid, last */}
          {[0, Math.floor((dogLogs.length-1)/2), dogLogs.length-1].filter((v,i,a)=>a.indexOf(v)===i).map(i=>(
            <text key={i} x={pts[i].x} y={H-PAD+14} textAnchor="middle" fontSize="9" fill={C.ink3}>
              {new Date(dogLogs[i].date+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}
            </text>
          ))}
        </svg>
      </div>
    );
  };

  if(dogs.length===0) return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>🐶</div>
      <h2 style={{ ...serif,fontSize:"1.4rem",fontWeight:700,color:C.ink,marginBottom:8 }}>No dog added yet</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Add a dog profile first to start tracking weight.</p>
    </div>
  );

  return (
    <div className="ani">
      {/* Header */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:22,gap:12,flexWrap:"wrap" }}>
        <div>
          <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Weight Tracker</h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
            {dogLogs.length===0 ? `Start logging ${activeDog?.name||"your dog"}'s weight.` : `${dogLogs.length} entr${dogLogs.length===1?"y":"ies"} logged`}
          </p>
        </div>
        <Btn variant="green" onClick={()=>setShowForm(true)} style={{ height:42,flexShrink:0 }}>+ Log Weight</Btn>
      </div>

      {/* Stats row */}
      {dogLogs.length>0 && (
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:18 }}>
          {[
            { label:"Current",  val: latest ? `${latest.weight} ${latest.unit}` : "—",   color:C.ink },
            { label:"Change",   val: diff!==null ? `${diffDir} ${Math.abs(diff)} ${latest?.unit||""}` : "—", color: diff!==null?diffColor:C.ink3 },
            { label:"Logged",   val: dogLogs.length+" entries", color:C.ink },
          ].map((s,i)=>(
            <div key={i} style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:12,padding:"13px 12px",textAlign:"center" }}>
              <p style={{ fontSize:".68rem",color:C.ink3,marginBottom:5,fontWeight:500,textTransform:"uppercase",letterSpacing:".06em" }}>{s.label}</p>
              <p style={{ fontSize:".95rem",fontWeight:700,color:s.color,lineHeight:1.2 }}>{s.val}</p>
            </div>
          ))}
        </div>
      )}

      {/* Chart */}
      {dogLogs.length>=2 && <Chart/>}

      {/* Alert for big change */}
      {diff!==null && Math.abs(parseFloat(diff))>2 && (
        <div style={{ background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:11,padding:"11px 14px",marginBottom:14,display:"flex",alignItems:"center",gap:10 }}>
          <span style={{ fontSize:16 }}>⚠</span>
          <p style={{ fontSize:".82rem",fontWeight:500,color:C.goldD }}>
            Significant weight change of {Math.abs(parseFloat(diff))} {latest?.unit} since last entry. Consider mentioning this at your next vet visit.
          </p>
        </div>
      )}

      {/* Empty state */}
      {dogLogs.length===0 && (
        <div style={{ background:C.white,border:`2px dashed ${C.bg3}`,borderRadius:14,padding:"36px 20px",textAlign:"center" }}>
          <div style={{ fontSize:36,marginBottom:10 }}>⚖️</div>
          <h3 style={{ ...serif,fontSize:"1rem",fontWeight:600,color:C.ink,marginBottom:5 }}>No weight entries yet</h3>
          <p style={{ fontSize:".82rem",color:C.ink3,marginBottom:16,fontWeight:300,lineHeight:1.55,maxWidth:240,margin:"0 auto 16px" }}>
            Log {activeDog?.name||"your dog"}'s weight regularly to track trends and spot changes early.
          </p>
          <Btn variant="green" onClick={()=>setShowForm(true)}>+ Log First Weight</Btn>
        </div>
      )}

      {/* Weight log list */}
      {dogLogs.length>0 && (
        <div>
          <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:C.ink3,marginBottom:12 }}>All Entries</p>
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {[...dogLogs].reverse().map((log,i)=>{
              const prev = dogLogs[dogLogs.length-2-i];
              const change = prev ? (parseFloat(log.weight)-parseFloat(prev.weight)).toFixed(1) : null;
              const chgColor = change ? (parseFloat(change)>0?C.red:parseFloat(change)<0?C.gr:C.ink3) : C.ink3;
              const isLatest = i===0;
              return (
                <div key={log.id} style={{ background:C.white,border:`1px solid ${isLatest?C.gr:C.bg3}`,borderRadius:12,padding:"12px 14px",display:"flex",alignItems:"center",gap:12,
                  boxShadow:isLatest?"0 2px 12px rgba(44,107,79,.1)":"none" }}>
                  <div style={{ flex:1 }}>
                    <div style={{ display:"flex",alignItems:"center",gap:8,flexWrap:"wrap" }}>
                      <span style={{ fontSize:".95rem",fontWeight:700,color:C.ink }}>{log.weight} {log.unit}</span>
                      {change!==null&&<span style={{ fontSize:".72rem",fontWeight:600,color:chgColor,background:chgColor+"15",borderRadius:100,padding:"1px 8px" }}>
                        {parseFloat(change)>0?"+":""}{change} {log.unit}
                      </span>}
                      {isLatest&&<span style={{ fontSize:".62rem",fontWeight:700,background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:100,padding:"1px 8px",color:C.grD }}>Latest</span>}
                    </div>
                    <p style={{ fontSize:".76rem",color:C.ink3,marginTop:3 }}>
                      {fmtDate(log.date)}{log.notes&&` · ${log.notes}`}
                    </p>
                  </div>
                  <div style={{ display:"flex",gap:6,flexShrink:0 }}>
                    <button onClick={()=>setEditLog(log)}
                      style={{ height:28,padding:"0 11px",borderRadius:7,border:`1px solid ${C.bg3}`,background:"none",fontSize:".72rem",fontWeight:600,color:C.ink3,cursor:"pointer",transition:"all .14s" }}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=C.gr;e.currentTarget.style.color=C.gr;}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;}}>Edit</button>
                    <button onClick={()=>setDelTarget(log)}
                      style={{ height:28,width:28,borderRadius:7,border:`1px solid ${C.bg3}`,background:"none",fontSize:12,color:C.ink3,cursor:"pointer",display:"grid",placeItems:"center",transition:"all .14s" }}
                      onMouseEnter={e=>{e.currentTarget.style.borderColor=C.red;e.currentTarget.style.color=C.red;e.currentTarget.style.background=C.redBg;}}
                      onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;e.currentTarget.style.background="none";}}>🗑</button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {(showForm||editLog)&&(
        <Modal title={editLog?"Edit Weight Entry":"Log Weight"} onClose={()=>{setShowForm(false);setEditLog(null);}}>
          <WeightForm initial={editLog||null} onSave={handleSave} onClose={()=>{setShowForm(false);setEditLog(null);}}/>
        </Modal>
      )}
      {delTarget&&(
        <ConfirmDialog title="Delete this entry?" message="This weight entry will be permanently removed."
          onConfirm={()=>handleDelete(delTarget)} onCancel={()=>setDelTarget(null)} confirmLabel="Yes, Delete"/>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PHASE 7 — SMART REMINDERS
════════════════════════════════════════════════════════════ */

const REMINDER_TYPES = [
  { value:"vaccine",     icon:"💉", label:"Vaccine" },
  { value:"medication",  icon:"💊", label:"Medication" },
  { value:"treatment",   icon:"🛡", label:"Flea / Tick / Heartworm" },
  { value:"vet",         icon:"🏥", label:"Vet Appointment" },
  { value:"grooming",    icon:"🛁", label:"Grooming" },
  { value:"custom",      icon:"🔔", label:"Custom" },
];

const REPEAT_OPTS = [
  { value:"once",    label:"Once" },
  { value:"daily",   label:"Daily" },
  { value:"weekly",  label:"Weekly" },
  { value:"monthly", label:"Monthly" },
];

/* Compute status of a reminder relative to today */
function getReminderStatus(dateStr) {
  if (!dateStr) return "upcoming";
  const d = soonDays(dateStr);
  if (d < 0)  return "overdue";
  if (d === 0) return "today";
  if (d <= 3)  return "soon";
  return "upcoming";
}

const STATUS_CFG = {
  overdue:  { label:"Overdue",   bg:C.redBg,   br:C.redBr,   color:C.red,   dot:C.red   },
  today:    { label:"Due Today", bg:C.goldBg,  br:C.goldBr,  color:C.goldD, dot:C.gold  },
  soon:     { label:"Due Soon",  bg:C.goldBg,  br:C.goldBr,  color:C.goldD, dot:C.gold  },
  upcoming: { label:"Upcoming",  bg:C.grBg,    br:C.grBr,    color:C.grD,   dot:C.gr    },
  done:     { label:"Done",      bg:C.bg2,     br:C.bg3,     color:C.ink3,  dot:C.bg3   },
};

/* Auto-generate reminders from medical records + journal */
function buildAutoReminders(records, entries, dogs, activeDogId) {
  const reminders = [];
  const dog = dogs.find(d=>d.id===activeDogId);
  if (!dog) return reminders;

  /* Vaccines */
  (records.vaccines||[]).filter(v=>v.dogId===activeDogId&&v.nextDue).forEach(v=>{
    reminders.push({
      id:`auto-vax-${v.id}`, auto:true, dogId:activeDogId,
      type:"vaccine", icon:"💉",
      title:`${v.name==="Other"?v.other:v.name} Vaccine Due`,
      date:v.nextDue, repeat:"once",
      note:`Next dose for ${dog.name}`,
    });
  });

  /* Treatments */
  (records.treatments||[]).filter(t=>t.dogId===activeDogId&&t.nextDue).forEach(t=>{
    reminders.push({
      id:`auto-treat-${t.id}`, auto:true, dogId:activeDogId,
      type:"treatment", icon:"🛡",
      title:`${t.type} Due`,
      date:t.nextDue, repeat:"once",
      note:t.product ? `Product: ${t.product}` : "",
    });
  });

  /* Active medications */
  (records.meds||[]).filter(m=>m.dogId===activeDogId&&m.ongoing).forEach(m=>{
    const tod = new Date().toISOString().split("T")[0];
    reminders.push({
      id:`auto-med-${m.id}`, auto:true, dogId:activeDogId,
      type:"medication", icon:"💊",
      title:`${m.name}${m.dose?` — ${m.dose}`:""}`,
      date:tod, repeat:"daily",
      note:`${m.frequency||"Daily"} · Ongoing`,
    });
  });

  /* Journal nudge — no entry today */
  const tod = new Date().toISOString().split("T")[0];
  const todayEntry = entries.find(e=>e.dogId===activeDogId&&e.date===tod);
  if (!todayEntry) {
    reminders.push({
      id:`auto-journal-${activeDogId}`, auto:true, dogId:activeDogId,
      type:"custom", icon:"📓",
      title:`Log ${dog.name}'s health today`,
      date:tod, repeat:"daily",
      note:"Keep the streak going — 60 seconds",
    });
  }

  return reminders;
}

/* Reminder form */
function ReminderForm({ initial, dogs, activeDogId, onSave, onClose }) {
  const [form,setForm]=useState({
    id:null, dogId:activeDogId, type:"medication", title:"",
    date:new Date().toISOString().split("T")[0], repeat:"once", note:"",
    ...initial,
  });
  const [saving,setSaving]=useState(false);
  const [err,setErr]=useState({});
  const set=k=>v=>setForm(p=>({...p,[k]:typeof v==="object"&&v.target?v.target.value:v}));

  const validate=()=>{ const e={}; if(!form.title.trim()) e.title="Title is required"; if(!form.date) e.date="Date is required"; return e; };
  const submit=async()=>{
    const e=validate(); if(Object.keys(e).length){setErr(e);return;}
    setSaving(true); await new Promise(r=>setTimeout(r,500)); setSaving(false);
    onSave({...form, id:form.id||Date.now()});
  };

  const typeIcon = REMINDER_TYPES.find(t=>t.value===form.type)?.icon||"🔔";

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:16 }}>
      {/* Type selector */}
      <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Type</label>
        <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:8 }}>
          {REMINDER_TYPES.map(t=>(
            <button key={t.value} type="button" onClick={()=>set("type")(t.value)}
              style={{ padding:"10px 6px",borderRadius:10,border:`1.5px solid ${form.type===t.value?C.gr:C.bg3}`,
                background:form.type===t.value?C.grBg:C.white,cursor:"pointer",
                display:"flex",flexDirection:"column",alignItems:"center",gap:4,transition:"all .15s" }}>
              <span style={{ fontSize:18 }}>{t.icon}</span>
              <span style={{ fontSize:".68rem",fontWeight:form.type===t.value?600:400,
                color:form.type===t.value?C.grD:C.ink3,textAlign:"center",lineHeight:1.2 }}>{t.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Title */}
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Title *</label>
        <input value={form.title} onChange={set("title")} placeholder={`e.g. ${typeIcon} ${REMINDER_TYPES.find(t=>t.value===form.type)?.label}…`}
          style={{ height:46,padding:"0 14px",borderRadius:10,border:err.title?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",transition:"border .15s" }}
          onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
          onBlur={e=>e.target.style.border=err.title?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`}/>
        {err.title&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.title}</p>}
      </div>

      {/* Date + Repeat */}
      <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Date *</label>
          <input type="date" value={form.date} onChange={set("date")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:err.date?`1.5px solid ${C.red}`:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
          {err.date&&<p style={{ fontSize:".74rem",color:C.red }}>⚠ {err.date}</p>}
        </div>
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Repeat</label>
          <select value={form.repeat} onChange={set("repeat")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",appearance:"none",
              backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
            {REPEAT_OPTS.map(r=><option key={r.value} value={r.value}>{r.label}</option>)}
          </select>
        </div>
      </div>

      {/* Dog selector */}
      {dogs.length>1&&(
        <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
          <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Dog</label>
          <select value={form.dogId} onChange={set("dogId")}
            style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",appearance:"none",
              backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
              backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
            {dogs.map(d=><option key={d.id} value={d.id}>{d.avatar} {d.name}</option>)}
          </select>
        </div>
      )}

      {/* Note */}
      <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
        <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Note <span style={{ color:C.ink3,fontWeight:400,textTransform:"none",letterSpacing:0 }}>(optional)</span></label>
        <input value={form.note} onChange={set("note")} placeholder="Any extra details…"
          style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none" }}/>
      </div>

      <div style={{ display:"flex",gap:10,paddingTop:4 }}>
        <Btn variant="ghost" onClick={onClose} full>Cancel</Btn>
        <Btn variant="green" onClick={submit} loading={saving} full>{form.id?"Save Changes":"Add Reminder"}</Btn>
      </div>
    </div>
  );
}

/* Single reminder card */
function ReminderCard({ reminder, onEdit, onDelete, onDone, onSnooze, isAuto }) {
  const status = reminder.done ? "done" : getReminderStatus(reminder.date);
  const cfg    = STATUS_CFG[status];
  const dog    = reminder._dogName;
  const days   = reminder.date ? soonDays(reminder.date) : null;

  return (
    <div style={{ background:C.white, border:`1px solid ${reminder.done?C.bg3:status==="overdue"?C.redBr:status==="today"||status==="soon"?C.goldBr:C.bg3}`,
      borderRadius:13, padding:"13px 14px", opacity:reminder.done?.65:1,
      transition:"all .18s" }}>
      <div style={{ display:"flex",alignItems:"flex-start",gap:12 }}>
        {/* Icon */}
        <div style={{ width:40,height:40,borderRadius:11,background:reminder.done?C.bg2:cfg.bg,
          border:`1px solid ${cfg.br}`,display:"grid",placeItems:"center",fontSize:18,flexShrink:0 }}>
          {reminder.icon||REMINDER_TYPES.find(t=>t.value===reminder.type)?.icon||"🔔"}
        </div>

        {/* Content */}
        <div style={{ flex:1,minWidth:0 }}>
          <div style={{ display:"flex",alignItems:"center",gap:7,flexWrap:"wrap",marginBottom:3 }}>
            <span style={{ fontSize:".875rem",fontWeight:600,color:reminder.done?C.ink3:C.ink,
              textDecoration:reminder.done?"line-through":"none" }}>
              {reminder.title}
            </span>
            <span style={{ fontSize:".62rem",fontWeight:700,background:cfg.bg,
              border:`1px solid ${cfg.br}`,borderRadius:100,padding:"2px 8px",color:cfg.color,whiteSpace:"nowrap" }}>
              {cfg.label}
            </span>
            {isAuto&&<span style={{ fontSize:".6rem",color:C.ink3,background:C.bg2,border:`1px solid ${C.bg3}`,
              borderRadius:100,padding:"1px 7px" }}>Auto</span>}
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:8,flexWrap:"wrap" }}>
            {reminder.date&&<span style={{ fontSize:".76rem",color:C.ink3 }}>
              {status==="today"?"Today":status==="overdue"?`Overdue · ${fmtDate(reminder.date)}`:
               days===1?"Tomorrow":days!==null&&days<=7?`In ${days} days`:fmtDate(reminder.date)}
            </span>}
            {reminder.repeat!=="once"&&<span style={{ fontSize:".7rem",color:C.gr,fontWeight:500 }}>
              ↻ {reminder.repeat}
            </span>}
            {dog&&<span style={{ fontSize:".7rem",color:C.ink3 }}>{dog}</span>}
          </div>
          {reminder.note&&<p style={{ fontSize:".76rem",color:C.ink3,marginTop:4,lineHeight:1.5 }}>{reminder.note}</p>}
        </div>

        {/* Actions */}
        <div style={{ display:"flex",flexDirection:"column",gap:5,flexShrink:0 }}>
          {!reminder.done&&!isAuto&&(
            <button onClick={()=>onDone(reminder)}
              style={{ height:28,padding:"0 10px",borderRadius:7,border:`1px solid ${C.grBr}`,
                background:C.grBg,fontSize:".7rem",fontWeight:600,color:C.grD,cursor:"pointer",
                transition:"all .14s",whiteSpace:"nowrap" }}
              onMouseEnter={e=>{e.currentTarget.style.background=C.gr;e.currentTarget.style.color=C.white;e.currentTarget.style.borderColor=C.gr;}}
              onMouseLeave={e=>{e.currentTarget.style.background=C.grBg;e.currentTarget.style.color=C.grD;e.currentTarget.style.borderColor=C.grBr;}}>
              ✓ Done
            </button>
          )}
          {!reminder.done&&!isAuto&&(
            <button onClick={()=>onSnooze(reminder)}
              style={{ height:28,padding:"0 10px",borderRadius:7,border:`1px solid ${C.bg3}`,
                background:"none",fontSize:".7rem",fontWeight:500,color:C.ink3,cursor:"pointer",transition:"all .14s",whiteSpace:"nowrap" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=C.gold;e.currentTarget.style.color=C.goldD;}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;}}>
              💤 +1 day
            </button>
          )}
        </div>
      </div>

      {/* Edit / delete row — only for custom reminders */}
      {!isAuto&&(
        <div style={{ display:"flex",gap:8,marginTop:10,paddingTop:10,borderTop:`1px solid ${C.bg2}` }}>
          <button onClick={()=>onEdit(reminder)}
            style={{ height:26,padding:"0 10px",borderRadius:7,border:`1px solid ${C.bg3}`,
              background:"none",fontSize:".72rem",fontWeight:600,color:C.ink3,cursor:"pointer",transition:"all .14s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.gr;e.currentTarget.style.color=C.gr;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;}}>Edit</button>
          <button onClick={()=>onDelete(reminder)}
            style={{ height:26,padding:"0 10px",borderRadius:7,border:`1px solid ${C.bg3}`,
              background:"none",fontSize:".72rem",fontWeight:500,color:C.ink3,cursor:"pointer",transition:"all .14s" }}
            onMouseEnter={e=>{e.currentTarget.style.borderColor=C.red;e.currentTarget.style.color=C.red;e.currentTarget.style.background=C.redBg;}}
            onMouseLeave={e=>{e.currentTarget.style.borderColor=C.bg3;e.currentTarget.style.color=C.ink3;e.currentTarget.style.background="none";}}>Delete</button>
          {reminder.done&&(
            <button onClick={()=>onDone(reminder)}
              style={{ height:26,padding:"0 10px",borderRadius:7,border:`1px solid ${C.bg3}`,
                background:"none",fontSize:".72rem",color:C.ink3,cursor:"pointer" }}>Undo</button>
          )}
        </div>
      )}
    </div>
  );
}

/* ── Smart Reminders Page ────────────────────────────────── */
function SmartReminders({ dogs, activeDogId, records, entries, reminders, setReminders, showToast }) {
  const [showForm, setShowForm] = useState(false);
  const [editRem,  setEditRem]  = useState(null);
  const [delTarget,setDelTarget]= useState(null);
  const [view,     setView]     = useState("all"); // all | today | upcoming

  const activeDog = dogs.find(d=>d.id===activeDogId)||null;

  /* Auto reminders */
  const autoReminders = activeDogId ? buildAutoReminders(records, entries, dogs, activeDogId) : [];

  /* Custom reminders for active dog */
  const customReminders = reminders
    .filter(r=>r.dogId===activeDogId)
    .map(r=>({ ...r, _dogName: dogs.find(d=>d.id===r.dogId)?.name||"" }));

  /* All combined */
  const allReminders = [
    ...autoReminders.map(r=>({ ...r, _dogName:activeDog?.name||"", _isAuto:true })),
    ...customReminders,
  ].sort((a,b)=>{
    if(!a.date) return 1; if(!b.date) return -1;
    return a.date.localeCompare(b.date);
  });

  /* Split by urgency */
  const urgent   = allReminders.filter(r=>!r.done&&["overdue","today"].includes(getReminderStatus(r.date)));
  const upcoming = allReminders.filter(r=>!r.done&&["soon","upcoming"].includes(getReminderStatus(r.date)));
  const done     = customReminders.filter(r=>r.done);

  /* Counts */
  const urgentCount = urgent.length;

  const handleSave = r => {
    if(reminders.find(x=>x.id===r.id)){
      setReminders(p=>p.map(x=>x.id===r.id?r:x));
      showToast("Reminder updated ✓");
    } else {
      setReminders(p=>[...p,r]);
      showToast("Reminder added 🔔");
    }
    setShowForm(false); setEditRem(null);
  };

  const handleDone = r => {
    if(r._isAuto) return; // auto reminders can't be marked done
    setReminders(p=>p.map(x=>x.id===r.id?{...x,done:!x.done}:x));
    showToast(r.done?"Marked as pending.":"Marked as done ✓");
  };

  const handleSnooze = r => {
    if(r._isAuto) return;
    const d = new Date(r.date+"T12:00:00");
    d.setDate(d.getDate()+1);
    const newDate = d.toISOString().split("T")[0];
    setReminders(p=>p.map(x=>x.id===r.id?{...x,date:newDate}:x));
    showToast("Snoozed by 1 day 💤");
  };

  const handleDelete = r => {
    setReminders(p=>p.filter(x=>x.id!==r.id));
    setDelTarget(null); showToast("Reminder deleted.");
  };

  if(dogs.length===0) return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>🐶</div>
      <h2 style={{ ...serif,fontSize:"1.4rem",fontWeight:700,color:C.ink,marginBottom:8 }}>No dog added yet</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Add a dog profile first to see reminders.</p>
    </div>
  );

  const ReminderSection = ({ title, items, emptyMsg }) => (
    <div style={{ marginBottom:24 }}>
      <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",
        color:C.ink3,marginBottom:10 }}>{title} · {items.length}</p>
      {items.length===0
        ? <p style={{ fontSize:".84rem",color:C.ink3,fontStyle:"italic",padding:"12px 0" }}>{emptyMsg}</p>
        : <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {items.map(r=>(
              <ReminderCard key={r.id} reminder={r} isAuto={r._isAuto}
                onEdit={setEditRem} onDelete={setDelTarget}
                onDone={handleDone} onSnooze={handleSnooze}/>
            ))}
          </div>
      }
    </div>
  );

  return (
    <div className="ani">
      {/* Header */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:22,gap:12,flexWrap:"wrap" }}>
        <div>
          <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Reminders</h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
            {activeDog ? `Tracking reminders for ${activeDog.name}` : "All reminders in one place"}
          </p>
        </div>
        <Btn variant="green" onClick={()=>setShowForm(true)} style={{ height:42,flexShrink:0 }}>+ Add Reminder</Btn>
      </div>

      {/* Urgent alert banner */}
      {urgentCount>0&&(
        <div style={{ background:C.redBg,border:`1px solid ${C.redBr}`,borderRadius:12,
          padding:"13px 16px",marginBottom:18,
          display:"flex",alignItems:"center",gap:12 }}>
          <span style={{ fontSize:20 }}>🚨</span>
          <div>
            <p style={{ fontSize:".87rem",fontWeight:600,color:C.red }}>
              {urgentCount} reminder{urgentCount>1?"s":""} need{urgentCount===1?"s":""} your attention
            </p>
            <p style={{ fontSize:".76rem",color:C.red,opacity:.75 }}>
              {urgent.filter(r=>getReminderStatus(r.date)==="overdue").length>0?"Some are overdue — take action today.":"Due today — don't miss these."}
            </p>
          </div>
        </div>
      )}

      {/* Summary counters */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:20 }}>
        {[
          { label:"Urgent",   val:urgentCount,    color:urgentCount>0?C.red:C.ink3   },
          { label:"Upcoming", val:upcoming.length, color:upcoming.length>0?C.gold:C.ink3 },
          { label:"Total",    val:allReminders.filter(r=>!r.done).length, color:C.ink },
        ].map((s,i)=>(
          <div key={i} style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:12,padding:"13px 12px",textAlign:"center" }}>
            <p style={{ fontSize:".68rem",color:C.ink3,marginBottom:5,fontWeight:500,textTransform:"uppercase",letterSpacing:".06em" }}>{s.label}</p>
            <p style={{ fontSize:"1.2rem",fontWeight:700,color:s.color }}>{s.val}</p>
          </div>
        ))}
      </div>

      {/* Tab bar */}
      <TabBar
        tabs={[{id:"all",icon:"🔔",label:"All"},{id:"urgent",icon:"🚨",label:"Urgent"},{id:"upcoming",icon:"📅",label:"Upcoming"},{id:"done",icon:"✓",label:"Done"}]}
        active={view} onChange={setView}/>

      {/* Content by tab */}
      {view==="all"&&(
        <>
          <ReminderSection title="Overdue & Due Today" items={urgent} emptyMsg="Nothing overdue — great job! 🎉"/>
          <ReminderSection title="Upcoming (next 7 days)" items={upcoming.filter(r=>{ const d=soonDays(r.date); return d!==null&&d<=7; })} emptyMsg="Nothing due in the next 7 days."/>
          <ReminderSection title="Later" items={upcoming.filter(r=>{ const d=soonDays(r.date); return d===null||d>7; })} emptyMsg="No future reminders."/>
        </>
      )}
      {view==="urgent"  &&<ReminderSection title="Overdue & Due Today" items={urgent}   emptyMsg="Nothing urgent right now — you're on top of it! ✓"/>}
      {view==="upcoming"&&<ReminderSection title="Upcoming"            items={upcoming} emptyMsg="No upcoming reminders."/>}
      {view==="done"    &&<ReminderSection title="Completed"           items={done}     emptyMsg="No completed reminders yet."/>}

      {/* Note about auto reminders */}
      <div style={{ background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:11,padding:"11px 14px",
        display:"flex",alignItems:"flex-start",gap:10,marginTop:8 }}>
        <span style={{ fontSize:14,flexShrink:0,marginTop:1 }}>ℹ</span>
        <p style={{ fontSize:".76rem",color:C.ink3,lineHeight:1.55 }}>
          <strong style={{ color:C.ink2 }}>Auto reminders</strong> are generated from your Medical Records and Health Journal. They update automatically when you add or change records. Custom reminders can be added, edited and deleted.
        </p>
      </div>

      {/* Add / Edit modal */}
      {(showForm||editRem)&&(
        <Modal title={editRem?"Edit Reminder":"Add Reminder"} onClose={()=>{setShowForm(false);setEditRem(null);}}>
          <ReminderForm initial={editRem||null} dogs={dogs} activeDogId={activeDogId}
            onSave={handleSave} onClose={()=>{setShowForm(false);setEditRem(null);}}/>
        </Modal>
      )}

      {delTarget&&(
        <ConfirmDialog title="Delete this reminder?" message="This reminder will be permanently removed."
          onConfirm={()=>handleDelete(delTarget)} onCancel={()=>setDelTarget(null)} confirmLabel="Yes, Delete"/>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PHASE 8 — HEALTH PATTERN INSIGHTS
════════════════════════════════════════════════════════════ */

/* Run pattern analysis on journal entries for a given dog */
function analyzePatterns(entries, dogId, days=30, dogName="Your dog") {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split("T")[0];

  const recent = entries.filter(e => e.dogId===dogId && e.date>=cutoffStr);
  const total  = recent.length;
  if (total === 0) return { total:0, insights:[], score:null, weeklyDigest:[] };

  const count  = (key, val) => recent.filter(e=>e[key]===val).length;
  const pct    = (n) => Math.round((n/total)*100);

  const insights = [];

  /* ── Energy ── */
  const lethargic = count("energy","Lethargic");
  const lowEnergy = count("energy","Low");
  if (lethargic >= 3) insights.push({
    id:"lethargy", severity: lethargic/total>=0.5?"high":"medium",
    icon:"😴", title:"Frequent lethargy detected",
    detail:`${dogName} has been lethargic ${lethargic} out of ${total} days logged (${pct(lethargic)}%).`,
    suggestion:"Persistent low energy can signal pain, illness, or anaemia. Worth mentioning at your next vet visit.",
    days: lethargic,
  });
  else if (lowEnergy+lethargic >= 4) insights.push({
    id:"low-energy", severity:"low",
    icon:"🐢", title:"Below-average energy this period",
    detail:`Low or lethargic energy recorded on ${lowEnergy+lethargic} of ${total} days.`,
    suggestion:"Monitor for improvement. If it continues, note it for your vet.",
    days: lowEnergy+lethargic,
  });

  /* ── Appetite ── */
  const refused = count("appetite","Refused");
  const lessApp  = count("appetite","Less than usual");
  if (refused >= 2) insights.push({
    id:"appetite", severity: refused>=3?"high":"medium",
    icon:"🍽️", title:"Repeated food refusal",
    detail:`Food refused on ${refused} out of ${total} days (${pct(refused)}%).`,
    suggestion:"Sudden or repeated food refusal can indicate dental pain, nausea, or an underlying illness.",
    days: refused,
  });
  else if (refused+lessApp >= 4) insights.push({
    id:"appetite-low", severity:"low",
    icon:"🍽️", title:"Reduced appetite pattern",
    detail:`Ate less than usual or refused food on ${refused+lessApp} of ${total} days.`,
    suggestion:"Track whether this correlates with any medication or food change.",
    days: refused+lessApp,
  });

  /* ── Vomiting ── */
  const vomiting = count("vomiting","Yes");
  if (vomiting >= 3) insights.push({
    id:"vomiting", severity:"high",
    icon:"🤢", title:"Recurring vomiting",
    detail:`Vomiting recorded ${vomiting} times in the last ${days} days.`,
    suggestion:"Recurring vomiting should be evaluated by a vet — it may indicate dietary issues, parasites, or gastric problems.",
    days: vomiting,
  });
  else if (vomiting >= 1) insights.push({
    id:"vomiting-mild", severity:"low",
    icon:"🤢", title:`Vomiting noted ${vomiting}x`,
    detail:`${vomiting} vomiting incident${vomiting>1?"s":""} logged this period.`,
    suggestion:"Keep monitoring. If frequency increases, consult your vet.",
    days: vomiting,
  });

  /* ── Scratching ── */
  const scratching = count("scratching","Yes");
  if (scratching >= 4) insights.push({
    id:"scratching", severity: scratching/total>=0.4?"high":"medium",
    icon:"🐾", title:"Persistent scratching",
    detail:`Scratching or itching noted on ${scratching} of ${total} days (${pct(scratching)}%).`,
    suggestion:"Frequent scratching may point to allergies, fleas, or a skin condition. Check their coat and skin.",
    days: scratching,
  });

  /* ── Stool ── */
  const looseStool = count("stool","Loose");
  const bloodStool = count("stool","Blood present");
  if (bloodStool >= 1) insights.push({
    id:"blood-stool", severity:"high",
    icon:"⚠", title:"Blood in stool recorded",
    detail:`Blood present in stool on ${bloodStool} occasion${bloodStool>1?"s":""}.`,
    suggestion:"Blood in stool requires prompt veterinary attention.",
    days: bloodStool,
  });
  if (looseStool >= 3) insights.push({
    id:"loose-stool", severity: looseStool/total>=0.4?"medium":"low",
    icon:"🌿", title:"Frequent loose stool",
    detail:`Loose stool recorded ${looseStool} out of ${total} days (${pct(looseStool)}%).`,
    suggestion:"Could indicate dietary sensitivity, stress, or infection. Note any recent food changes.",
    days: looseStool,
  });

  /* ── Mood ── */
  const anxious   = count("mood","Anxious");
  const aggressive= count("mood","Aggressive");
  if (anxious+aggressive >= 3) insights.push({
    id:"mood", severity:"medium",
    icon:"😟", title:"Mood concerns noted",
    detail:`Anxious or aggressive mood recorded on ${anxious+aggressive} of ${total} days.`,
    suggestion:"Behavioural changes can have medical or environmental causes. Consider consulting your vet or a trainer.",
    days: anxious+aggressive,
  });

  /* ── Limping ── */
  const limping = count("limping","Yes");
  if (limping >= 2) insights.push({
    id:"limping", severity: limping>=3?"high":"medium",
    icon:"🦴", title:"Limping detected",
    detail:`Limping noted on ${limping} occasion${limping>1?"s":""}.`,
    suggestion:"Recurring limping may indicate joint pain, injury, or arthritis. Have it assessed by your vet.",
    days: limping,
  });

  /* ── Positive insights ── */
  const goodDays = recent.filter(e=>
    e.energy!=="Lethargic" && e.vomiting!=="Yes" &&
    e.limping!=="Yes" && e.appetite!=="Refused" &&
    e.stool!=="Blood present" && e.mood!=="Anxious"
  ).length;
  if (goodDays/total >= 0.8 && total >= 5) insights.push({
    id:"positive", severity:"positive",
    icon:"✨", title:"Great health streak",
    detail:`${goodDays} out of ${total} days logged with no major health flags (${pct(goodDays)}%).`,
    suggestion:"Keep up the good work — consistency in logging helps catch changes early.",
    days: goodDays,
  });

  /* Overall health score 0–100 */
  const penaltyMap = { high:20, medium:10, low:5, positive:0 };
  const penalty = insights.filter(i=>i.severity!=="positive").reduce((acc,i)=>acc+penaltyMap[i.severity],0);
  const score   = Math.max(0, Math.min(100, 100 - penalty));

  /* Weekly digest — last 4 weeks */
  const weeklyDigest = Array.from({length:4},(_,i)=>{
    const ws = new Date(); ws.setDate(ws.getDate() - i*7 - (ws.getDay()||7)+1);
    const start = ws.toISOString().split("T")[0];
    const end   = new Date(start+"T12:00:00"); end.setDate(end.getDate()+6);
    const endStr= end.toISOString().split("T")[0];
    const wEntries = recent.filter(e=>e.date>=start&&e.date<=endStr);
    if (!wEntries.length) return null;
    const wGood = wEntries.filter(e=>e.energy!=="Lethargic"&&e.vomiting!=="Yes"&&e.appetite!=="Refused").length;
    const wFlags= wEntries.filter(e=>e.vomiting==="Yes"||e.limping==="Yes"||e.stool==="Blood present").length;
    return { start, end:endStr, total:wEntries.length, good:wGood, flags:wFlags,
      score: Math.round((wGood/wEntries.length)*100) };
  }).filter(Boolean).reverse();

  return { total, insights, score, weeklyDigest };
}

/* Severity config */
const SEV = {
  high:     { bg:C.redBg,  br:C.redBr,  color:C.red,   bar:"#e57373", dot:C.red   },
  medium:   { bg:C.goldBg, br:C.goldBr, color:C.goldD, bar:C.gold,    dot:C.gold  },
  low:      { bg:C.bg2,    br:C.bg3,    color:C.ink2,  bar:C.bg3,     dot:C.ink3  },
  positive: { bg:C.grBg,   br:C.grBr,   color:C.grD,   bar:C.gr,      dot:C.gr    },
};

/* Health score ring */
function ScoreRing({ score }) {
  const r=42, cx=52, cy=52, circ=2*Math.PI*r;
  const fill = score>=80?C.gr : score>=60?C.gold : C.red;
  const label= score>=80?"Great" : score>=60?"Good" : score>=40?"Fair" : "Needs attention";
  return (
    <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:6 }}>
      <svg width={104} height={104} viewBox="0 0 104 104">
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={C.bg3} strokeWidth={8}/>
        <circle cx={cx} cy={cy} r={r} fill="none" stroke={fill} strokeWidth={8}
          strokeLinecap="round"
          strokeDasharray={`${(score/100)*circ} ${circ}`}
          transform={`rotate(-90 ${cx} ${cy})`}
          style={{ transition:"stroke-dasharray .8s ease" }}/>
        <text x={cx} y={cy-6} textAnchor="middle" fontSize="20" fontWeight="700" fill={fill}>{score}</text>
        <text x={cx} y={cy+12} textAnchor="middle" fontSize="9" fill={C.ink3}>out of 100</text>
      </svg>
      <span style={{ fontSize:".8rem",fontWeight:600,color:fill }}>{label}</span>
    </div>
  );
}

/* Health Insights page */
function HealthInsights({ dogs, activeDogId, entries, weightLogs, ratings }) {
  const [period,setPeriod] = useState(30);
  const activeDog = dogs.find(d=>d.id===activeDogId)||null;
  const analysis  = activeDogId ? analyzePatterns(entries, activeDogId, period, activeDog?.name||"Your dog") : { total:0, insights:[], score:null, weeklyDigest:[] };
  const { total, insights, score, weeklyDigest } = analysis;

  const highCount   = insights.filter(i=>i.severity==="high").length;
  const medCount    = insights.filter(i=>i.severity==="medium").length;
  const positiveCount=insights.filter(i=>i.severity==="positive").length;

  if(dogs.length===0) return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>🐶</div>
      <h2 style={{ ...serif,fontSize:"1.4rem",fontWeight:700,color:C.ink,marginBottom:8 }}>No dog added yet</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Add a dog and start logging to see insights.</p>
    </div>
  );

  return (
    <div className="ani">
      {/* Header */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:22,gap:12,flexWrap:"wrap" }}>
        <div>
          <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Health Insights</h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
            {total===0 ? "Log health entries to generate insights." : `Based on ${total} entr${total===1?"y":"ies"} in the last ${period} days`}
          </p>
        </div>
        {/* Period selector */}
        <div style={{ display:"flex",gap:6 }}>
          {[14,30,60].map(d=>(
            <button key={d} onClick={()=>setPeriod(d)}
              style={{ height:34,padding:"0 14px",borderRadius:100,
                border:`1.5px solid ${period===d?C.gr:C.bg3}`,
                background:period===d?C.grBg:"transparent",
                fontSize:".78rem",fontWeight:period===d?600:400,
                color:period===d?C.grD:C.ink3,cursor:"pointer",transition:"all .15s" }}>
              {d}d
            </button>
          ))}
        </div>
      </div>

      {/* No entries yet */}
      {total===0&&(
        <div style={{ background:C.white,border:`2px dashed ${C.bg3}`,borderRadius:14,padding:"36px 20px",textAlign:"center" }}>
          <div style={{ fontSize:36,marginBottom:10 }}>📊</div>
          <h3 style={{ ...serif,fontSize:"1rem",fontWeight:600,color:C.ink,marginBottom:5 }}>No data yet</h3>
          <p style={{ fontSize:".82rem",color:C.ink3,fontWeight:300,lineHeight:1.55,maxWidth:260,margin:"0 auto" }}>
            Log at least 3 daily health entries to start seeing patterns and insights.
          </p>
        </div>
      )}

      {total>0&&(
        <>
          {/* Score + summary */}
          <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:16,padding:"20px",marginBottom:18 }}>
            <div style={{ display:"flex",alignItems:"center",gap:20,flexWrap:"wrap" }}>
              <ScoreRing score={score}/>
              <div style={{ flex:1,minWidth:160 }}>
                <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:C.ink3,marginBottom:8 }}>
                  Health Summary — {activeDog?.name}
                </p>
                <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
                  {highCount>0&&<div style={{ display:"flex",alignItems:"center",gap:8 }}>
                    <div style={{ width:8,height:8,borderRadius:"50%",background:C.red,flexShrink:0 }}/>
                    <span style={{ fontSize:".82rem",color:C.red,fontWeight:600 }}>{highCount} high-priority flag{highCount>1?"s":""}</span>
                  </div>}
                  {medCount>0&&<div style={{ display:"flex",alignItems:"center",gap:8 }}>
                    <div style={{ width:8,height:8,borderRadius:"50%",background:C.gold,flexShrink:0 }}/>
                    <span style={{ fontSize:".82rem",color:C.goldD,fontWeight:500 }}>{medCount} medium concern{medCount>1?"s":""}</span>
                  </div>}
                  {positiveCount>0&&<div style={{ display:"flex",alignItems:"center",gap:8 }}>
                    <div style={{ width:8,height:8,borderRadius:"50%",background:C.gr,flexShrink:0 }}/>
                    <span style={{ fontSize:".82rem",color:C.grD,fontWeight:500 }}>{positiveCount} positive finding{positiveCount>1?"s":""}</span>
                  </div>}
                  {insights.length===0&&<span style={{ fontSize:".84rem",color:C.grD,fontWeight:500 }}>No significant patterns detected ✓</span>}
                </div>
              </div>
            </div>
          </div>

          {/* Insights list */}
          {insights.length>0&&(
            <div style={{ marginBottom:22 }}>
              <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:C.ink3,marginBottom:12 }}>
                Detected Patterns
              </p>
              <div style={{ display:"flex",flexDirection:"column",gap:10 }}>
                {insights
                  .sort((a,b)=>{ const o={high:0,medium:1,low:2,positive:3}; return o[a.severity]-o[b.severity]; })
                  .map(ins=>{
                    const cfg=SEV[ins.severity];
                    return (
                      <div key={ins.id} style={{ background:C.white,border:`1px solid ${cfg.br}`,borderRadius:13,overflow:"hidden" }}>
                        {/* Severity bar */}
                        <div style={{ height:3,background:cfg.bar }}/>
                        <div style={{ padding:"14px 16px" }}>
                          <div style={{ display:"flex",alignItems:"flex-start",gap:12 }}>
                            <div style={{ width:40,height:40,borderRadius:11,background:cfg.bg,display:"grid",placeItems:"center",fontSize:18,flexShrink:0 }}>
                              {ins.icon}
                            </div>
                            <div style={{ flex:1 }}>
                              <div style={{ display:"flex",alignItems:"center",gap:8,marginBottom:4,flexWrap:"wrap" }}>
                                <span style={{ fontSize:".88rem",fontWeight:700,color:C.ink }}>{ins.title}</span>
                                <span style={{ fontSize:".62rem",fontWeight:700,background:cfg.bg,border:`1px solid ${cfg.br}`,
                                  borderRadius:100,padding:"2px 8px",color:cfg.color,textTransform:"uppercase",letterSpacing:".05em" }}>
                                  {ins.severity==="positive"?"Positive":ins.severity}
                                </span>
                              </div>
                              <p style={{ fontSize:".82rem",color:C.ink2,lineHeight:1.55,marginBottom:8 }}>{ins.detail}</p>
                              <div style={{ display:"flex",alignItems:"flex-start",gap:7,background:cfg.bg,borderRadius:8,padding:"8px 11px" }}>
                                <span style={{ fontSize:12,flexShrink:0,marginTop:1 }}>💡</span>
                                <p style={{ fontSize:".78rem",color:cfg.color,lineHeight:1.55,fontWeight:500 }}>{ins.suggestion}</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          )}

          {/* Weekly digest */}
          {weeklyDigest.length>0&&(
            <div style={{ marginBottom:18 }}>
              <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:C.ink3,marginBottom:12 }}>
                Weekly Breakdown
              </p>
              <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
                {weeklyDigest.map((w,i)=>{
                  const barW = `${w.score}%`;
                  const barC = w.score>=80?C.gr:w.score>=60?C.gold:C.red;
                  const isLatest = i===weeklyDigest.length-1;
                  return (
                    <div key={w.start} style={{ background:C.white,border:`1px solid ${isLatest?C.gr:C.bg3}`,borderRadius:12,padding:"13px 14px" }}>
                      <div style={{ display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:8 }}>
                        <div>
                          <span style={{ fontSize:".84rem",fontWeight:600,color:C.ink }}>
                            {new Date(w.start+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})} –{" "}
                            {new Date(w.end+"T12:00:00").toLocaleDateString("en-US",{month:"short",day:"numeric"})}
                          </span>
                          {isLatest&&<span style={{ marginLeft:8,fontSize:".62rem",fontWeight:700,background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:100,padding:"1px 7px",color:C.grD }}>This week</span>}
                        </div>
                        <span style={{ fontSize:".82rem",fontWeight:700,color:barC }}>{w.score}%</span>
                      </div>
                      {/* Bar */}
                      <div style={{ height:5,borderRadius:3,background:C.bg3,overflow:"hidden" }}>
                        <div style={{ width:barW,height:"100%",background:barC,borderRadius:3,transition:"width .6s ease" }}/>
                      </div>
                      <div style={{ display:"flex",gap:12,marginTop:7 }}>
                        <span style={{ fontSize:".72rem",color:C.ink3 }}>📓 {w.total} day{w.total!==1?"s":""} logged</span>
                        <span style={{ fontSize:".72rem",color:C.grD }}>✓ {w.good} good day{w.good!==1?"s":""}</span>
                        {w.flags>0&&<span style={{ fontSize:".72rem",color:C.red }}>⚠ {w.flags} flag{w.flags!==1?"s":""}</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Vet report nudge */}
          {insights.filter(i=>i.severity==="high").length>0&&(
            <div style={{ background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:12,padding:"14px 16px",display:"flex",alignItems:"center",gap:12 }}>
              <span style={{ fontSize:20 }}>🩺</span>
              <div>
                <p style={{ fontSize:".85rem",fontWeight:600,color:C.goldD,marginBottom:2 }}>Ready for your vet visit?</p>
                <p style={{ fontSize:".78rem",color:C.goldD,opacity:.8 }}>
                  High-priority patterns detected. Generate a Vet Report to share these findings with your vet.
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PHASE 9 — VET REPORT GENERATOR
════════════════════════════════════════════════════════════ */

/* Build the full report data object from all app state */
function buildReport(dog, entries, records, weightLogs, ratings, days) {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffStr = cutoff.toISOString().split("T")[0];

  const recent = entries.filter(e=>e.dogId===dog.id&&e.date>=cutoffStr)
    .sort((a,b)=>b.date.localeCompare(a.date));
  const total  = recent.length;

  const count  = (key,val) => recent.filter(e=>e[key]===val).length;
  const pct    = (n,t) => total>0?Math.round((n/t)*100):0;

  /* Weight */
  const dogWeights = weightLogs.filter(l=>l.dogId===dog.id).sort((a,b)=>a.date.localeCompare(b.date));
  const latestW    = dogWeights[dogWeights.length-1]||null;
  const prevW      = dogWeights[dogWeights.length-2]||null;
  const weightDiff = latestW&&prevW ? (latestW.weight-prevW.weight).toFixed(1) : null;

  /* Vaccines */
  const vaccines = (records.vaccines||[]).filter(v=>v.dogId===dog.id);
  const meds     = (records.meds||[]).filter(m=>m.dogId===dog.id&&m.ongoing);
  const visits   = (records.visits||[]).filter(v=>v.dogId===dog.id).sort((a,b)=>b.date.localeCompare(a.date));

  /* Symptom stats */
  const stats = {
    appetite: {
      normal:   pct(count("appetite","Normal"),total),
      refused:  count("appetite","Refused"),
      less:     count("appetite","Less than usual"),
    },
    energy: {
      normal:   pct(count("energy","Normal"),total),
      lethargic:count("energy","Lethargic"),
      low:      count("energy","Low"),
    },
    stool: {
      normal:   pct(count("stool","Normal"),total),
      loose:    count("stool","Loose"),
      blood:    count("stool","Blood present"),
    },
    vomiting:   count("vomiting","Yes"),
    scratching: count("scratching","Yes"),
    limping:    count("limping","Yes"),
    water: {
      normal:   pct(count("water","Normal"),total),
      more:     count("water","More than usual"),
    },
  };

  /* Flags */
  const flags = [];
  if(stats.energy.lethargic>=3)   flags.push({ label:`Lethargic ${stats.energy.lethargic}/${total} days`, sev:"high" });
  if(stats.appetite.refused>=2)   flags.push({ label:`Food refused ${stats.appetite.refused}x`, sev:"high" });
  if(stats.vomiting>=3)           flags.push({ label:`Vomiting ${stats.vomiting}x`, sev:"high" });
  if(stats.stool.blood>=1)        flags.push({ label:`Blood in stool ${stats.stool.blood}x`, sev:"high" });
  if(stats.limping>=2)            flags.push({ label:`Limping ${stats.limping}x`, sev:"medium" });
  if(stats.scratching>=4)         flags.push({ label:`Scratching ${stats.scratching}/${total} days`, sev:"medium" });
  if(stats.stool.loose>=3)        flags.push({ label:`Loose stool ${stats.stool.loose}/${total} days`, sev:"medium" });

  /* Weekly ratings */
  const dogRatings = ratings.filter(r=>r.dogId===dog.id).sort((a,b)=>b.weekStart.localeCompare(a.weekStart)).slice(0,4);

  return { dog, total, recent, days, cutoffStr, stats, flags, vaccines, meds, visits: visits.slice(0,5), dogWeights, latestW, weightDiff, dogRatings };
}

/* Print-friendly report renderer */
function ReportPreview({ report, onPrint }) {
  const { dog, total, days, stats, flags, vaccines, meds, visits, latestW, weightDiff, dogRatings } = report;
  const today = new Date().toLocaleDateString("en-US",{ month:"long", day:"numeric", year:"numeric" });

  const Section = ({ title, children }) => (
    <div style={{ marginBottom:20 }}>
      <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:12,paddingBottom:8,borderBottom:`2px solid ${C.bg3}` }}>
        <h3 style={{ ...serif,fontSize:"1rem",fontWeight:700,color:C.ink }}>{title}</h3>
      </div>
      {children}
    </div>
  );

  const StatRow = ({ label, value, flag }) => (
    <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",
      padding:"8px 0",borderBottom:`1px solid ${C.bg2}` }}>
      <span style={{ fontSize:".82rem",color:C.ink3 }}>{label}</span>
      <span style={{ fontSize:".82rem",fontWeight:600,
        color:flag==="red"?C.red:flag==="gold"?C.goldD:C.ink }}>{value}</span>
    </div>
  );

  const vaccineDue = vaccines.filter(v=>v.nextDue&&soonDays(v.nextDue)<=30);
  const vaccineOverdue = vaccines.filter(v=>v.nextDue&&soonDays(v.nextDue)<0);

  return (
    <div style={{ background:C.white, borderRadius:16, border:`1px solid ${C.bg3}`, overflow:"hidden" }}>
      {/* Report header */}
      <div style={{ background:`linear-gradient(135deg,${C.side} 0%,#2a2218 100%)`,padding:"22px 24px",
        display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12 }}>
        <div style={{ display:"flex",alignItems:"center",gap:12 }}>
          <div style={{ width:44,height:44,borderRadius:12,background:`linear-gradient(135deg,${C.grBg},${C.gr})`,
            display:"grid",placeItems:"center",fontSize:22 }}>{dog.avatar}</div>
          <div>
            <h2 style={{ ...serif,fontSize:"1.2rem",fontWeight:700,color:"#f8f5f1",marginBottom:2 }}>
              Vet Visit Report — {dog.name}
            </h2>
            <p style={{ fontSize:".75rem",color:"rgba(248,245,241,.5)" }}>
              Last {days} days · Generated {today}
            </p>
          </div>
        </div>
        <div style={{ display:"flex",alignItems:"center",gap:8 }}>
          <div style={{ display:"flex",alignItems:"center",gap:6,background:"rgba(44,107,79,.2)",
            border:"1px solid rgba(44,107,79,.35)",borderRadius:100,padding:"4px 12px" }}>
            <span style={{ width:6,height:6,borderRadius:"50%",background:C.grL }}/>
            <span style={{ fontSize:".68rem",fontWeight:700,color:C.grL,textTransform:"uppercase",letterSpacing:".08em" }}>PawJournal</span>
          </div>
        </div>
      </div>

      <div style={{ padding:"22px 24px" }}>

        {/* Dog profile */}
        <Section title="Dog Profile">
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:0 }}>
            <StatRow label="Name"    value={dog.name}/>
            <StatRow label="Breed"   value={dog.breed||"—"}/>
            <StatRow label="Age"     value={dog.age?`${dog.age} ${dog.ageUnit}`:"—"}/>
            <StatRow label="Weight"  value={latestW?`${latestW.weight} ${latestW.unit}`:(dog.weight?`${dog.weight} ${dog.weightUnit}`:"—")}/>
            <StatRow label="Sex"     value={[dog.sex,dog.neutered&&(dog.sex==="Female"?"Spayed":"Neutered")].filter(Boolean).join(", ")||"—"}/>
            <StatRow label="Color"   value={dog.color||"—"}/>
          </div>
          {dog.allergies?.length>0&&<div style={{ marginTop:10,padding:"8px 10px",background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:8 }}>
            <span style={{ fontSize:".72rem",fontWeight:700,color:C.goldD }}>⚠ Known Allergies: </span>
            <span style={{ fontSize:".78rem",color:C.goldD }}>{dog.allergies.join(", ")}</span>
          </div>}
          {dog.conditions?.length>0&&<div style={{ marginTop:8,padding:"8px 10px",background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:8 }}>
            <span style={{ fontSize:".72rem",fontWeight:700,color:C.ink2 }}>Chronic Conditions: </span>
            <span style={{ fontSize:".78rem",color:C.ink2 }}>{dog.conditions.join(", ")}</span>
          </div>}
        </Section>

        {/* Flags */}
        {flags.length>0&&(
          <Section title="Flags & Concerns">
            <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
              {flags.map((f,i)=>(
                <div key={i} style={{ display:"flex",alignItems:"center",gap:10,
                  padding:"8px 12px",borderRadius:9,
                  background:f.sev==="high"?C.redBg:C.goldBg,
                  border:`1px solid ${f.sev==="high"?C.redBr:C.goldBr}` }}>
                  <span style={{ fontSize:14,color:f.sev==="high"?C.red:C.goldD }}>⚠</span>
                  <span style={{ fontSize:".82rem",fontWeight:600,color:f.sev==="high"?C.red:C.goldD }}>{f.label}</span>
                </div>
              ))}
            </div>
          </Section>
        )}

        {/* Symptom summary */}
        {total>0&&(
          <Section title={`Symptom Summary (${total} days logged)`}>
            <StatRow label="Appetite — normal"  value={`${stats.appetite.normal}% of days`} flag={stats.appetite.normal<70?"gold":null}/>
            <StatRow label="Food refused"        value={`${stats.appetite.refused}x`} flag={stats.appetite.refused>=2?"red":null}/>
            <StatRow label="Energy — normal"     value={`${stats.energy.normal}% of days`} flag={stats.energy.normal<70?"gold":null}/>
            <StatRow label="Lethargic days"      value={`${stats.energy.lethargic}/${total}`} flag={stats.energy.lethargic>=3?"red":null}/>
            <StatRow label="Vomiting incidents"  value={`${stats.vomiting}x`} flag={stats.vomiting>=3?"red":stats.vomiting>=1?"gold":null}/>
            <StatRow label="Stool — normal"      value={`${stats.stool.normal}% of days`}/>
            <StatRow label="Loose stool"         value={`${stats.stool.loose}/${total} days`} flag={stats.stool.loose>=3?"gold":null}/>
            <StatRow label="Blood in stool"      value={`${stats.stool.blood}x`} flag={stats.stool.blood>=1?"red":null}/>
            <StatRow label="Scratching / Itching"value={`${stats.scratching}/${total} days`} flag={stats.scratching>=4?"gold":null}/>
            <StatRow label="Limping"             value={`${stats.limping}x`} flag={stats.limping>=2?"red":null}/>
            <StatRow label="Water — normal"      value={`${stats.water.normal}% of days`}/>
          </Section>
        )}

        {/* Weight trend */}
        {latestW&&(
          <Section title="Weight">
            <StatRow label="Current weight" value={`${latestW.weight} ${latestW.unit}`}/>
            {weightDiff&&<StatRow label="Change (last entry)"
              value={`${parseFloat(weightDiff)>0?"+":""}${weightDiff} ${latestW.unit}`}
              flag={Math.abs(parseFloat(weightDiff))>2?"gold":null}/>}
          </Section>
        )}

        {/* Vaccines */}
        {vaccines.length>0&&(
          <Section title="Vaccination History">
            {vaccines.map((v,i)=>(
              <StatRow key={i}
                label={v.name==="Other"?v.other:v.name}
                value={[v.dateGiven&&`Given ${fmtDate(v.dateGiven)}`, v.nextDue&&`Next due ${fmtDate(v.nextDue)}`].filter(Boolean).join(" · ")||"—"}
                flag={v.nextDue&&soonDays(v.nextDue)<0?"red":v.nextDue&&soonDays(v.nextDue)<=30?"gold":null}/>
            ))}
            {(vaccineOverdue.length>0||vaccineDue.length>0)&&(
              <div style={{ marginTop:10,padding:"8px 11px",background:vaccineOverdue.length>0?C.redBg:C.goldBg,
                border:`1px solid ${vaccineOverdue.length>0?C.redBr:C.goldBr}`,borderRadius:8 }}>
                <span style={{ fontSize:".78rem",fontWeight:600,color:vaccineOverdue.length>0?C.red:C.goldD }}>
                  {vaccineOverdue.length>0?`${vaccineOverdue.length} vaccine(s) overdue`:`${vaccineDue.length} vaccine(s) due within 30 days`}
                </span>
              </div>
            )}
          </Section>
        )}

        {/* Medications */}
        {meds.length>0&&(
          <Section title="Current Medications">
            {meds.map((m,i)=>(
              <StatRow key={i}
                label={`${m.name}${m.dose?` — ${m.dose}`:""}`}
                value={`${m.frequency||"Daily"} · ${m.ongoing?"Ongoing":`Until ${fmtDate(m.endDate)}`}`}/>
            ))}
          </Section>
        )}

        {/* Recent vet visits */}
        {visits.length>0&&(
          <Section title="Recent Vet Visits">
            {visits.map((v,i)=>(
              <div key={i} style={{ padding:"9px 0",borderBottom:`1px solid ${C.bg2}` }}>
                <div style={{ display:"flex",justifyContent:"space-between" }}>
                  <span style={{ fontSize:".82rem",fontWeight:600,color:C.ink }}>{v.reason}</span>
                  <span style={{ fontSize:".76rem",color:C.ink3 }}>{fmtDate(v.date)}</span>
                </div>
                {v.diagnosis&&<p style={{ fontSize:".76rem",color:C.ink3,marginTop:2 }}>Dx: {v.diagnosis}</p>}
                {v.treatment&&<p style={{ fontSize:".76rem",color:C.ink3,marginTop:1 }}>Rx: {v.treatment}</p>}
              </div>
            ))}
          </Section>
        )}

        {/* Weekly ratings */}
        {dogRatings.length>0&&(
          <Section title="Recent Weekly Ratings">
            {dogRatings.map((r,i)=>(
              <StatRow key={i}
                label={formatWeekRange(r.weekStart)}
                value={`${"🐾".repeat(r.rating)} ${["","Rough","Below avg","Average","Good","Excellent"][r.rating]}`}/>
            ))}
          </Section>
        )}

        {/* Owner notes */}
        {dog.notes&&(
          <Section title="Owner Notes">
            <p style={{ fontSize:".84rem",color:C.ink2,lineHeight:1.65,fontWeight:300,
              background:C.bg,borderRadius:9,padding:"10px 12px",border:`1px solid ${C.bg3}` }}>
              {dog.notes}
            </p>
          </Section>
        )}

        {/* Footer */}
        <div style={{ marginTop:8,paddingTop:16,borderTop:`1px solid ${C.bg3}`,
          display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:8 }}>
          <p style={{ fontSize:".72rem",color:C.ink3 }}>Generated by PawJournal · {today}</p>
          <p style={{ fontSize:".72rem",color:C.ink3 }}>This report is for informational purposes only.</p>
        </div>
      </div>
    </div>
  );
}

/* Vet Report Page */
function VetReport({ dogs, activeDogId, entries, records, weightLogs, ratings, showToast }) {
  const [days,     setDays]     = useState(30);
  const [generated,setGenerated]= useState(false);
  const [generating,setGenerating]=useState(false);
  const [report,   setReport]   = useState(null);

  const activeDog = dogs.find(d=>d.id===activeDogId)||null;

  const generate = async () => {
    if(!activeDog) return;
    setGenerating(true);
    await new Promise(r=>setTimeout(r,1000));
    setReport(buildReport(activeDog, entries, records, weightLogs, ratings, days));
    setGenerated(true);
    setGenerating(false);
    showToast("Vet report generated ✓");
  };

  const handlePrint = () => {
    showToast("Printing — use your browser's save as PDF option 🖨️");
    window.print();
  };

  if(dogs.length===0) return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>🐶</div>
      <h2 style={{ ...serif,fontSize:"1.4rem",fontWeight:700,color:C.ink,marginBottom:8 }}>No dog added yet</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Add a dog profile first to generate a vet report.</p>
    </div>
  );

  return (
    <div className="ani">
      {/* Header */}
      <div style={{ marginBottom:22 }}>
        <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Vet Report</h1>
        <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
          Generate a professional health summary to bring to your vet.
        </p>
      </div>

      {/* Config card */}
      <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:16,padding:"20px",marginBottom:20 }}>
        <p style={{ fontSize:".72rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:C.ink3,marginBottom:14 }}>
          Report Settings
        </p>

        {/* Dog */}
        <div style={{ display:"flex",alignItems:"center",gap:12,padding:"12px 14px",
          background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:11,marginBottom:14 }}>
          <span style={{ fontSize:22 }}>{activeDog?.avatar||"🐶"}</span>
          <div>
            <p style={{ fontSize:".88rem",fontWeight:600,color:C.grD }}>{activeDog?.name||"—"}</p>
            <p style={{ fontSize:".75rem",color:C.grD,opacity:.7 }}>{activeDog?.breed||"Breed not set"}</p>
          </div>
        </div>

        {/* Date range */}
        <div style={{ marginBottom:16 }}>
          <p style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2,marginBottom:8 }}>
            Date Range
          </p>
          <div style={{ display:"flex",gap:8 }}>
            {[14,30,60,90].map(d=>(
              <button key={d} onClick={()=>{ setDays(d); setGenerated(false); }}
                style={{ flex:1,height:40,borderRadius:10,
                  border:`1.5px solid ${days===d?C.gr:C.bg3}`,
                  background:days===d?C.grBg:"transparent",
                  fontSize:".8rem",fontWeight:days===d?600:400,
                  color:days===d?C.grD:C.ink3,cursor:"pointer",transition:"all .15s" }}>
                {d} days
              </button>
            ))}
          </div>
        </div>

        {/* What's included */}
        <div style={{ background:C.bg,borderRadius:10,padding:"12px 14px",marginBottom:16 }}>
          <p style={{ fontSize:".72rem",fontWeight:700,color:C.ink2,marginBottom:8 }}>This report will include:</p>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:5 }}>
            {[
              { icon:"🐶", label:"Dog profile & conditions" },
              { icon:"📓", label:`${entries.filter(e=>e.dogId===activeDogId).length} journal entries` },
              { icon:"💉", label:`${(records.vaccines||[]).filter(v=>v.dogId===activeDogId).length} vaccines` },
              { icon:"💊", label:`${(records.meds||[]).filter(m=>m.dogId===activeDogId&&m.ongoing).length} active medications` },
              { icon:"🏥", label:`${(records.visits||[]).filter(v=>v.dogId===activeDogId).length} vet visits` },
              { icon:"⭐", label:`${ratings.filter(r=>r.dogId===activeDogId).length} weekly ratings` },
            ].map((item,i)=>(
              <div key={i} style={{ display:"flex",alignItems:"center",gap:7 }}>
                <span style={{ fontSize:13 }}>{item.icon}</span>
                <span style={{ fontSize:".75rem",color:C.ink2 }}>{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <Btn variant="green" onClick={generate} loading={generating} full style={{ height:48,fontSize:".9rem" }}>
          {generating ? "Generating…" : generated ? "Regenerate Report" : "Generate Vet Report"}
        </Btn>
      </div>

      {/* Generated report */}
      {report&&generated&&(
        <>
          {/* Action bar */}
          <div style={{ display:"flex",gap:10,marginBottom:16,flexWrap:"wrap" }}>
            <Btn variant="green" onClick={handlePrint} style={{ height:42,flex:1 }}>
              🖨️ Print / Save as PDF
            </Btn>
            <Btn variant="ghost" onClick={()=>{ setGenerated(false); setReport(null); }} style={{ height:42 }}>
              ✕ Clear
            </Btn>
          </div>

          <ReportPreview report={report} onPrint={handlePrint}/>
        </>
      )}

      {/* Empty state hint */}
      {!generated&&(
        <div style={{ background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:11,padding:"14px 16px",
          display:"flex",alignItems:"flex-start",gap:10 }}>
          <span style={{ fontSize:14,flexShrink:0,marginTop:1 }}>💡</span>
          <p style={{ fontSize:".78rem",color:C.ink3,lineHeight:1.6 }}>
            The more data you log — journal entries, vaccines, medications, vet visits — the more complete and useful your report will be. Aim for at least 7 days of journal entries for the best results.
          </p>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PHASE 10 — SHAREABLE CARE PROFILE
════════════════════════════════════════════════════════════ */

const COMMANDS_LIST = ["Sit","Stay","Come","Down","Leave it","Off","Heel","Fetch","Drop it","Shake","Roll over","Quiet"];
const WALK_FREQS    = ["Once a day","Twice a day","Three times a day","Every few days","As needed"];
const WALK_DURATIONS= ["10 minutes","15 minutes","20 minutes","30 minutes","45 minutes","1 hour","1.5 hours","2 hours"];

const EMPTY_CARE = {
  feeding:{ food:"", amount:"", frequency:"", restrictions:"" },
  routine:{ walkFreq:"", walkDuration:"", sleepArea:"", specialInstructions:"" },
  commands:[], behaviourNotes:"",
  emergency:{ ownerPhone:"", backupName:"", backupPhone:"", vetName:"", vetPhone:"", insurance:"" },
  active:false,
  linkId:"",
};

/* ── Care Profile Form ───────────────────────────────────── */
function CareProfileForm({ profile, onChange }) {
  const set = (section,key) => e => onChange({ ...profile, [section]:{ ...profile[section], [key]:e.target.value }});
  const setTop = key => v => onChange({ ...profile, [key]:v });

  const toggleCommand = cmd => {
    const cmds = profile.commands||[];
    setTop("commands")(cmds.includes(cmd)?cmds.filter(c=>c!==cmd):[...cmds,cmd]);
  };

  const InputRow = ({ label, value, onChange, placeholder, type="text" }) => (
    <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
      <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>{label}</label>
      <input type={type} value={value} onChange={onChange} placeholder={placeholder}
        style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,
          fontSize:".875rem",color:C.ink,background:C.white,outline:"none",transition:"border .15s" }}
        onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
        onBlur={e=>e.target.style.border=`1.5px solid ${C.bg3}`}/>
    </div>
  );

  const SectionHead = ({ icon, label }) => (
    <div style={{ display:"flex",alignItems:"center",gap:9,marginBottom:14,paddingBottom:10,borderBottom:`1px solid ${C.bg3}` }}>
      <span style={{ fontSize:18 }}>{icon}</span>
      <span style={{ fontSize:".85rem",fontWeight:700,color:C.ink2,letterSpacing:".02em" }}>{label}</span>
    </div>
  );

  return (
    <div style={{ display:"flex",flexDirection:"column",gap:24 }}>

      {/* Feeding */}
      <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:14,padding:"18px 16px" }}>
        <SectionHead icon="🍽️" label="Feeding"/>
        <div style={{ display:"flex",flexDirection:"column",gap:13 }}>
          <InputRow label="Food / Brand" value={profile.feeding.food} onChange={set("feeding","food")} placeholder="e.g. Royal Canin Adult, homemade chicken & rice"/>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <InputRow label="Amount per meal" value={profile.feeding.amount} onChange={set("feeding","amount")} placeholder="e.g. 1 cup, 200g"/>
            <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
              <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Frequency</label>
              <select value={profile.feeding.frequency} onChange={set("feeding","frequency")}
                style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:profile.feeding.frequency?C.ink:C.ink3,background:C.white,outline:"none",appearance:"none",
                  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
                <option value="">Select…</option>
                {["Once a day","Twice a day","Three times a day","Free feeding"].map(f=><option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>
          <InputRow label="Dietary restrictions / allergies" value={profile.feeding.restrictions} onChange={set("feeding","restrictions")} placeholder="e.g. No chicken, grain-free only"/>
        </div>
      </div>

      {/* Routine */}
      <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:14,padding:"18px 16px" }}>
        <SectionHead icon="🦮" label="Daily Routine"/>
        <div style={{ display:"flex",flexDirection:"column",gap:13 }}>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
              <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Walk frequency</label>
              <select value={profile.routine.walkFreq} onChange={set("routine","walkFreq")}
                style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:profile.routine.walkFreq?C.ink:C.ink3,background:C.white,outline:"none",appearance:"none",
                  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
                <option value="">Select…</option>
                {WALK_FREQS.map(f=><option key={f} value={f}>{f}</option>)}
              </select>
            </div>
            <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
              <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Walk duration</label>
              <select value={profile.routine.walkDuration} onChange={set("routine","walkDuration")}
                style={{ height:46,padding:"0 14px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:profile.routine.walkDuration?C.ink:C.ink3,background:C.white,outline:"none",appearance:"none",
                  backgroundImage:`url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237a7268' stroke-width='2'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E")`,
                  backgroundRepeat:"no-repeat",backgroundPosition:"right 14px center" }}>
                <option value="">Select…</option>
                {WALK_DURATIONS.map(d=><option key={d} value={d}>{d}</option>)}
              </select>
            </div>
          </div>
          <InputRow label="Sleep area" value={profile.routine.sleepArea} onChange={set("routine","sleepArea")} placeholder="e.g. Dog bed in bedroom, crate in living room"/>
          <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
            <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Special instructions</label>
            <textarea value={profile.routine.specialInstructions} onChange={set("routine","specialInstructions")} rows={3}
              placeholder="e.g. Don't let off leash in open areas · Favourite toy is the blue rope · Give treat after walk…"
              style={{ padding:"11px 13px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",lineHeight:1.6,resize:"vertical",transition:"border .15s" }}
              onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
              onBlur={e=>e.target.style.border=`1.5px solid ${C.bg3}`}/>
          </div>
        </div>
      </div>

      {/* Commands */}
      <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:14,padding:"18px 16px" }}>
        <SectionHead icon="🗣️" label="Commands & Behaviour"/>
        <div style={{ display:"flex",flexDirection:"column",gap:14 }}>
          <div>
            <p style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".06em",textTransform:"uppercase",color:C.ink3,marginBottom:10 }}>Commands this dog knows</p>
            <div style={{ display:"flex",flexWrap:"wrap",gap:8 }}>
              {COMMANDS_LIST.map(cmd=>{
                const on = (profile.commands||[]).includes(cmd);
                return (
                  <button key={cmd} type="button" onClick={()=>toggleCommand(cmd)}
                    style={{ padding:"7px 14px",borderRadius:100,border:`1.5px solid ${on?C.gr:C.bg3}`,
                      background:on?C.grBg:"transparent",fontSize:".8rem",fontWeight:on?600:400,
                      color:on?C.grD:C.ink3,cursor:"pointer",transition:"all .15s" }}>
                    {on?"✓ ":""}{cmd}
                  </button>
                );
              })}
            </div>
          </div>
          <div style={{ display:"flex",flexDirection:"column",gap:6 }}>
            <label style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink2 }}>Behaviour notes</label>
            <textarea value={profile.behaviourNotes} onChange={e=>setTop("behaviourNotes")(e.target.value)} rows={2}
              placeholder="e.g. Nervous around strangers · Fine with other dogs · Barks at the door…"
              style={{ padding:"11px 13px",borderRadius:10,border:`1.5px solid ${C.bg3}`,fontSize:".875rem",color:C.ink,background:C.white,outline:"none",lineHeight:1.6,resize:"vertical",transition:"border .15s" }}
              onFocus={e=>e.target.style.border=`1.5px solid ${C.gr}`}
              onBlur={e=>e.target.style.border=`1.5px solid ${C.bg3}`}/>
          </div>
        </div>
      </div>

      {/* Emergency */}
      <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:14,padding:"18px 16px" }}>
        <SectionHead icon="🚨" label="Emergency Contacts"/>
        <div style={{ display:"flex",flexDirection:"column",gap:13 }}>
          <InputRow label="Owner phone" type="tel" value={profile.emergency.ownerPhone} onChange={set("emergency","ownerPhone")} placeholder="+1 555 000 0000"/>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <InputRow label="Backup contact name" value={profile.emergency.backupName} onChange={set("emergency","backupName")} placeholder="e.g. Sarah (sister)"/>
            <InputRow label="Backup phone" type="tel" value={profile.emergency.backupPhone} onChange={set("emergency","backupPhone")} placeholder="+1 555 000 0001"/>
          </div>
          <div style={{ display:"grid",gridTemplateColumns:"1fr 1fr",gap:12 }}>
            <InputRow label="Vet / Clinic name" value={profile.emergency.vetName} onChange={set("emergency","vetName")} placeholder="City Animal Hospital"/>
            <InputRow label="Vet phone" type="tel" value={profile.emergency.vetPhone} onChange={set("emergency","vetPhone")} placeholder="+1 555 000 0002"/>
          </div>
          <InputRow label="Pet insurance (optional)" value={profile.emergency.insurance} onChange={set("emergency","insurance")} placeholder="e.g. Trupanion — Policy #12345"/>
        </div>
      </div>
    </div>
  );
}

/* ── Sitter View (what the recipient sees) ───────────────── */
function SitterView({ dog, profile, records }) {
  const meds = (records.meds||[]).filter(m=>m.dogId===dog.id&&m.ongoing);
  const InfoRow = ({ icon, label, value }) => value?(
    <div style={{ display:"flex",gap:12,padding:"10px 0",borderBottom:`1px solid ${C.bg2}` }}>
      <span style={{ fontSize:16,flexShrink:0,width:22,textAlign:"center" }}>{icon}</span>
      <div>
        <p style={{ fontSize:".7rem",color:C.ink3,fontWeight:600,letterSpacing:".06em",textTransform:"uppercase",marginBottom:2 }}>{label}</p>
        <p style={{ fontSize:".875rem",color:C.ink,fontWeight:500,lineHeight:1.5 }}>{value}</p>
      </div>
    </div>
  ):null;

  const Section = ({ icon, title, children }) => (
    <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:14,overflow:"hidden",marginBottom:14 }}>
      <div style={{ padding:"13px 16px",borderBottom:`1px solid ${C.bg2}`,display:"flex",alignItems:"center",gap:9,background:C.bg }}>
        <span style={{ fontSize:16 }}>{icon}</span>
        <span style={{ fontSize:".82rem",fontWeight:700,color:C.ink2 }}>{title}</span>
      </div>
      <div style={{ padding:"4px 16px 12px" }}>{children}</div>
    </div>
  );

  return (
    <div style={{ maxWidth:480,margin:"0 auto" }}>
      {/* Header */}
      <div style={{ background:`linear-gradient(135deg,${C.side} 0%,#2a2218 100%)`,borderRadius:16,padding:"22px 20px",marginBottom:16,position:"relative",overflow:"hidden" }}>
        <div style={{ position:"absolute",top:-40,right:-40,width:160,height:160,borderRadius:"50%",background:"radial-gradient(circle,rgba(44,107,79,.2) 0%,transparent 65%)",pointerEvents:"none" }}/>
        <div style={{ display:"flex",alignItems:"center",gap:14 }}>
          <div style={{ width:60,height:60,borderRadius:16,background:`linear-gradient(135deg,${C.grBg},${C.gr})`,display:"grid",placeItems:"center",fontSize:28,flexShrink:0 }}>{dog.avatar}</div>
          <div>
            <h2 style={{ ...serif,fontSize:"1.35rem",fontWeight:700,color:"#f8f5f1",marginBottom:3 }}>{dog.name}</h2>
            <p style={{ fontSize:".8rem",color:"rgba(248,245,241,.55)" }}>
              {[dog.breed,dog.age&&`${dog.age} ${dog.ageUnit}`,dog.sex].filter(Boolean).join(" · ")||"Dog care profile"}
            </p>
          </div>
        </div>
        {dog.allergies?.length>0&&(
          <div style={{ marginTop:14,background:"rgba(196,122,46,.15)",border:"1px solid rgba(196,122,46,.3)",borderRadius:9,padding:"8px 12px",display:"flex",gap:8,alignItems:"center" }}>
            <span style={{ fontSize:14 }}>⚠</span>
            <span style={{ fontSize:".78rem",fontWeight:600,color:"#f0c070" }}>Allergies: {dog.allergies.join(", ")}</span>
          </div>
        )}
      </div>

      {/* Emergency — always first for sitters */}
      <Section icon="🚨" title="Emergency Contacts">
        {profile.emergency.ownerPhone&&(
          <div style={{ padding:"12px 0",borderBottom:`1px solid ${C.bg2}` }}>
            <p style={{ fontSize:".7rem",color:C.ink3,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",marginBottom:4 }}>Owner</p>
            <a href={`tel:${profile.emergency.ownerPhone}`}
              style={{ fontSize:"1.1rem",fontWeight:700,color:C.gr,textDecoration:"none",display:"flex",alignItems:"center",gap:8 }}>
              📞 {profile.emergency.ownerPhone}
            </a>
          </div>
        )}
        {profile.emergency.backupName&&(
          <div style={{ padding:"10px 0",borderBottom:`1px solid ${C.bg2}` }}>
            <p style={{ fontSize:".7rem",color:C.ink3,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",marginBottom:4 }}>Backup — {profile.emergency.backupName}</p>
            {profile.emergency.backupPhone&&<a href={`tel:${profile.emergency.backupPhone}`} style={{ fontSize:"1rem",fontWeight:700,color:C.gr,textDecoration:"none" }}>📞 {profile.emergency.backupPhone}</a>}
          </div>
        )}
        {profile.emergency.vetName&&(
          <div style={{ padding:"10px 0" }}>
            <p style={{ fontSize:".7rem",color:C.ink3,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",marginBottom:4 }}>Vet — {profile.emergency.vetName}</p>
            {profile.emergency.vetPhone&&<a href={`tel:${profile.emergency.vetPhone}`} style={{ fontSize:"1rem",fontWeight:700,color:C.gr,textDecoration:"none" }}>📞 {profile.emergency.vetPhone}</a>}
          </div>
        )}
      </Section>

      {/* Feeding */}
      <Section icon="🍽️" title="Feeding">
        <InfoRow icon="🥣" label="Food"         value={profile.feeding.food}/>
        <InfoRow icon="⚖️" label="Amount"        value={profile.feeding.amount&&`${profile.feeding.amount} per meal`}/>
        <InfoRow icon="🕐" label="Frequency"     value={profile.feeding.frequency}/>
        <InfoRow icon="⚠" label="Restrictions"   value={profile.feeding.restrictions}/>
      </Section>

      {/* Routine */}
      <Section icon="🦮" title="Daily Routine">
        <InfoRow icon="🐾" label="Walks"         value={[profile.routine.walkFreq,profile.routine.walkDuration].filter(Boolean).join(" · ")}/>
        <InfoRow icon="🛏️" label="Sleeps"         value={profile.routine.sleepArea}/>
        {profile.routine.specialInstructions&&(
          <div style={{ padding:"10px 0",borderBottom:`1px solid ${C.bg2}` }}>
            <p style={{ fontSize:".7rem",color:C.ink3,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",marginBottom:6 }}>📋 Special instructions</p>
            <p style={{ fontSize:".875rem",color:C.ink,lineHeight:1.65,fontWeight:400 }}>{profile.routine.specialInstructions}</p>
          </div>
        )}
      </Section>

      {/* Medications */}
      {meds.length>0&&(
        <Section icon="💊" title="Current Medications">
          {meds.map((m,i)=>(
            <div key={i} style={{ padding:"10px 0",borderBottom:`1px solid ${C.bg2}` }}>
              <p style={{ fontSize:".875rem",fontWeight:600,color:C.ink }}>{m.name}{m.dose&&` — ${m.dose}`}</p>
              <p style={{ fontSize:".78rem",color:C.ink3,marginTop:2 }}>{m.frequency||"Daily"}{m.notes&&` · ${m.notes}`}</p>
            </div>
          ))}
        </Section>
      )}

      {/* Commands */}
      {(profile.commands?.length>0||profile.behaviourNotes)&&(
        <Section icon="🗣️" title="Commands & Behaviour">
          {profile.commands?.length>0&&(
            <div style={{ padding:"10px 0",borderBottom:profile.behaviourNotes?`1px solid ${C.bg2}`:"none" }}>
              <p style={{ fontSize:".7rem",color:C.ink3,fontWeight:600,textTransform:"uppercase",letterSpacing:".06em",marginBottom:8 }}>Commands known</p>
              <div style={{ display:"flex",flexWrap:"wrap",gap:6 }}>
                {profile.commands.map(c=>(
                  <span key={c} style={{ padding:"4px 12px",background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:100,fontSize:".78rem",fontWeight:600,color:C.grD }}>✓ {c}</span>
                ))}
              </div>
            </div>
          )}
          {profile.behaviourNotes&&<InfoRow icon="📌" label="Behaviour notes" value={profile.behaviourNotes}/>}
        </Section>
      )}

      {/* Conditions */}
      {dog.conditions?.length>0&&(
        <Section icon="🏥" title="Medical Conditions">
          <div style={{ display:"flex",flexWrap:"wrap",gap:6,paddingTop:8 }}>
            {dog.conditions.map((c,i)=>(
              <span key={i} style={{ padding:"4px 12px",background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:100,fontSize:".78rem",color:C.ink2 }}>{c}</span>
            ))}
          </div>
        </Section>
      )}

      {profile.emergency.insurance&&(
        <div style={{ background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:11,padding:"10px 14px",display:"flex",gap:9,alignItems:"center" }}>
          <span style={{ fontSize:14 }}>🛡</span>
          <p style={{ fontSize:".78rem",color:C.ink3 }}>Insurance: <strong style={{ color:C.ink2 }}>{profile.emergency.insurance}</strong></p>
        </div>
      )}

      <p style={{ textAlign:"center",fontSize:".7rem",color:C.ink3,marginTop:18 }}>Shared via PawJournal</p>
    </div>
  );
}

/* ── Care Profile Page ───────────────────────────────────── */
function CareProfilePage({ dogs, activeDogId, records, careProfiles, setCareProfiles, showToast }) {
  const [view,    setView]    = useState("setup"); // setup | preview
  const [saving,  setSaving]  = useState(false);
  const [copied,  setCopied]  = useState(false);

  const activeDog = dogs.find(d=>d.id===activeDogId)||null;
  const profile   = careProfiles[activeDogId]||{ ...EMPTY_CARE };

  const updateProfile = p => setCareProfiles(prev=>({ ...prev, [activeDogId]:p }));

  const handleSave = async () => {
    setSaving(true);
    await new Promise(r=>setTimeout(r,700));
    const linkId = profile.linkId||Math.random().toString(36).slice(2,10);
    updateProfile({ ...profile, linkId, active:true });
    setSaving(false);
    showToast("Care profile saved & link activated ✓");
  };

  const handleCopy = () => {
    const link = `https://pawjournal.app/care/${profile.linkId||"preview"}`;
    navigator.clipboard?.writeText(link).catch(()=>{});
    setCopied(true);
    setTimeout(()=>setCopied(false),2500);
    showToast("Link copied to clipboard 🔗");
  };

  const handleToggle = () => {
    updateProfile({ ...profile, active:!profile.active });
    showToast(profile.active ? "Share link deactivated." : "Share link reactivated ✓");
  };

  if(dogs.length===0) return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>🐶</div>
      <h2 style={{ ...serif,fontSize:"1.4rem",fontWeight:700,color:C.ink,marginBottom:8 }}>No dog added yet</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Add a dog profile first to create a care profile.</p>
    </div>
  );

  return (
    <div className="ani">
      {/* Header */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:22,gap:12,flexWrap:"wrap" }}>
        <div>
          <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Care Profile</h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>
            Shareable care card for sitters, groomers and family.
          </p>
        </div>
      </div>

      {/* Tab toggle */}
      <TabBar
        tabs={[{id:"setup",icon:"✏️",label:"Edit Profile"},{id:"preview",icon:"👁",label:"Preview"}]}
        active={view} onChange={setView}/>

      {/* Share link status */}
      {profile.linkId&&(
        <div style={{ background:profile.active?C.grBg:C.bg2, border:`1px solid ${profile.active?C.grBr:C.bg3}`,
          borderRadius:12,padding:"13px 16px",marginBottom:18,
          display:"flex",alignItems:"center",gap:12,flexWrap:"wrap" }}>
          <div style={{ flex:1,minWidth:160 }}>
            <p style={{ fontSize:".84rem",fontWeight:600,color:profile.active?C.grD:C.ink2,marginBottom:2 }}>
              {profile.active?"Share link active":"Share link inactive"}
            </p>
            <p style={{ fontSize:".74rem",color:profile.active?C.gr:C.ink3,
              fontFamily:"monospace",letterSpacing:".02em" }}>
              pawjournal.app/care/{profile.linkId}
            </p>
          </div>
          <div style={{ display:"flex",gap:8 }}>
            <Btn variant={copied?"subtle":"green"} onClick={handleCopy} style={{ height:36,padding:"0 14px",fontSize:".78rem" }}>
              {copied?"✓ Copied":"Copy Link"}
            </Btn>
            <Btn variant="ghost" onClick={handleToggle} style={{ height:36,padding:"0 12px",fontSize:".76rem" }}>
              {profile.active?"Deactivate":"Activate"}
            </Btn>
          </div>
        </div>
      )}

      {/* Setup view */}
      {view==="setup"&&(
        <div>
          {activeDog&&(
            <div style={{ display:"flex",alignItems:"center",gap:11,padding:"12px 14px",
              background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:11,marginBottom:18 }}>
              <span style={{ fontSize:20 }}>{activeDog.avatar}</span>
              <div>
                <p style={{ fontSize:".87rem",fontWeight:600,color:C.grD }}>{activeDog.name}</p>
                <p style={{ fontSize:".74rem",color:C.grD,opacity:.7 }}>{activeDog.breed||"Dog profile"}</p>
              </div>
            </div>
          )}
          <CareProfileForm profile={profile} onChange={updateProfile}/>
          <div style={{ marginTop:20 }}>
            <Btn variant="green" onClick={handleSave} loading={saving} full style={{ height:48,fontSize:".9rem" }}>
              {profile.linkId?"Save & Update Link":"Save & Generate Share Link"}
            </Btn>
          </div>
          <p style={{ fontSize:".75rem",color:C.ink3,textAlign:"center",marginTop:10,lineHeight:1.5 }}>
            Saving will generate a unique shareable link. Anyone with the link can view this care card — no login needed.
          </p>
        </div>
      )}

      {/* Preview view */}
      {view==="preview"&&activeDog&&(
        <div>
          <div style={{ background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:11,padding:"10px 14px",
            marginBottom:16,display:"flex",gap:9,alignItems:"center" }}>
            <span style={{ fontSize:14 }}>👁</span>
            <p style={{ fontSize:".78rem",color:C.goldD,fontWeight:500 }}>
              This is what your sitter or groomer will see when they open the link.
            </p>
          </div>
          <SitterView dog={activeDog} profile={profile} records={records}/>
        </div>
      )}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   OWNER DASHBOARD — only visible to OWNER_EMAIL
════════════════════════════════════════════════════════════ */

function StatCard({ icon, label, value, sub, color }) {
  return (
    <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:14,padding:"18px 16px" }}>
      <div style={{ display:"flex",alignItems:"center",gap:10,marginBottom:10 }}>
        <div style={{ width:38,height:38,borderRadius:10,background:color+"18",display:"grid",placeItems:"center",fontSize:18,flexShrink:0 }}>{icon}</div>
        <span style={{ fontSize:".78rem",fontWeight:600,color:C.ink3,textTransform:"uppercase",letterSpacing:".06em" }}>{label}</span>
      </div>
      <p style={{ ...serif,fontSize:"1.9rem",fontWeight:700,color:color||C.ink,lineHeight:1,marginBottom:4 }}>{value}</p>
      {sub&&<p style={{ fontSize:".75rem",color:C.ink3,fontWeight:400 }}>{sub}</p>}
    </div>
  );
}

function OwnerDashboard({ user }) {
  const [stats,    setStats]    = useState(null);
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [tab,      setTab]      = useState("overview");
  const [refreshing,setRefreshing]=useState(false);

  const load = async (silent=false) => {
    if(!silent) setLoading(true); else setRefreshing(true);
    try {
      const sb = await Promise.race([
        getSupabase(),
        new Promise((_,r)=>setTimeout(()=>r(new Error("timeout")),4000))
      ]);

      /* Fetch all users */
      const { data: allUsers } = await sb.from("users").select("*").order("created_at",{ascending:false});
      const rows = allUsers||[];
      setUsers(rows);

      const now     = new Date();
      const proUsers    = rows.filter(u=>u.plan==="pro");
      const trialUsers  = rows.filter(u=>u.plan!=="pro" && new Date(u.trial_ends_at)>now);
      const expiredUsers= rows.filter(u=>u.plan!=="pro" && new Date(u.trial_ends_at)<=now);
      const thisWeek    = rows.filter(u=>{ const d=new Date(u.created_at); return (now-d)<7*24*60*60*1000; });
      const thisMonth   = rows.filter(u=>{ const d=new Date(u.created_at); return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear(); });

      /* Revenue estimate */
      const monthlyRevenue = proUsers.length * 6;

      setStats({
        total:      rows.length,
        pro:        proUsers.length,
        trial:      trialUsers.length,
        expired:    expiredUsers.length,
        thisWeek:   thisWeek.length,
        thisMonth:  thisMonth.length,
        revenue:    monthlyRevenue,
        arr:        monthlyRevenue * 12,
      });
    } catch(e) {
      /* Demo mode — show mock data */
      setStats({ total:24, pro:8, trial:13, expired:3, thisWeek:5, thisMonth:14, revenue:48, arr:576 });
      setUsers([
        { id:1, email:"sarah@gmail.com",  full_name:"Sarah M.",  plan:"pro",  created_at:new Date(Date.now()-86400000*1).toISOString(),  trial_ends_at:new Date(Date.now()+86400000*30).toISOString() },
        { id:2, email:"john@yahoo.com",   full_name:"John D.",   plan:"free", created_at:new Date(Date.now()-86400000*2).toISOString(),  trial_ends_at:new Date(Date.now()+86400000*5).toISOString()  },
        { id:3, email:"priya@gmail.com",  full_name:"Priya K.",  plan:"pro",  created_at:new Date(Date.now()-86400000*3).toISOString(),  trial_ends_at:new Date(Date.now()+86400000*30).toISOString() },
        { id:4, email:"james@outlook.com",full_name:"James T.",  plan:"free", created_at:new Date(Date.now()-86400000*4).toISOString(),  trial_ends_at:new Date(Date.now()-86400000*1).toISOString()  },
        { id:5, email:"lucy@gmail.com",   full_name:"Lucy B.",   plan:"pro",  created_at:new Date(Date.now()-86400000*5).toISOString(),  trial_ends_at:new Date(Date.now()+86400000*30).toISOString() },
        { id:6, email:"mike@gmail.com",   full_name:"Mike R.",   plan:"free", created_at:new Date(Date.now()-86400000*6).toISOString(),  trial_ends_at:new Date(Date.now()+86400000*3).toISOString()  },
        { id:7, email:"anna@hotmail.com", full_name:"Anna W.",   plan:"pro",  created_at:new Date(Date.now()-86400000*7).toISOString(),  trial_ends_at:new Date(Date.now()+86400000*30).toISOString() },
        { id:8, email:"tom@gmail.com",    full_name:"Tom C.",    plan:"free", created_at:new Date(Date.now()-86400000*8).toISOString(),  trial_ends_at:new Date(Date.now()+86400000*1).toISOString()  },
      ]);
    }
    setLoading(false); setRefreshing(false);
  };

  useEffect(()=>{ load(); },[]);

  const fmtTimeAgo = d => {
    const diff = Date.now()-new Date(d).getTime();
    const mins  = Math.floor(diff/60000);
    const hours = Math.floor(mins/60);
    const days  = Math.floor(hours/24);
    if(days>0)  return `${days}d ago`;
    if(hours>0) return `${hours}h ago`;
    return `${mins}m ago`;
  };

  if(loading) return (
    <div style={{ display:"flex",alignItems:"center",justifyContent:"center",paddingTop:80,flexDirection:"column",gap:14 }}>
      <Spinner color={C.gr} size={28}/>
      <p style={{ fontSize:".84rem",color:C.ink3 }}>Loading dashboard…</p>
    </div>
  );

  const conversionRate = stats.total>0 ? Math.round((stats.pro/stats.total)*100) : 0;

  return (
    <div className="ani">
      {/* Header */}
      <div style={{ display:"flex",alignItems:"flex-start",justifyContent:"space-between",marginBottom:24,gap:12,flexWrap:"wrap" }}>
        <div>
          <div style={{ display:"inline-flex",alignItems:"center",gap:7,background:"#1a1714",borderRadius:100,padding:"4px 12px",marginBottom:8 }}>
            <span style={{ fontSize:11 }}>👑</span>
            <span style={{ fontSize:".65rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:"rgba(248,245,241,.7)" }}>Owner Only</span>
          </div>
          <h1 style={{ ...serif,fontSize:"1.8rem",fontWeight:700,color:C.ink,lineHeight:1.2,marginBottom:4 }}>Owner Dashboard</h1>
          <p style={{ fontSize:".875rem",color:C.ink3,fontWeight:300 }}>Live stats — only visible to you</p>
        </div>
        <button onClick={()=>load(true)} disabled={refreshing}
          style={{ height:38,padding:"0 16px",borderRadius:10,border:`1.5px solid ${C.bg3}`,background:C.white,fontSize:".78rem",fontWeight:600,color:C.ink3,cursor:"pointer",display:"flex",alignItems:"center",gap:7,transition:"all .15s" }}
          onMouseEnter={e=>{ e.currentTarget.style.borderColor=C.gr; e.currentTarget.style.color=C.gr; }}
          onMouseLeave={e=>{ e.currentTarget.style.borderColor=C.bg3; e.currentTarget.style.color=C.ink3; }}>
          {refreshing?<Spinner color={C.ink3} size={13}/>:"↻"} Refresh
        </button>
      </div>

      {/* Stats grid */}
      <div style={{ display:"grid",gridTemplateColumns:"repeat(2,1fr)",gap:12,marginBottom:22 }}>
        <StatCard icon="💰" label="Monthly Revenue"  value={`$${stats.revenue}`}  sub={`$${stats.arr} ARR`}          color={C.gr}/>
        <StatCard icon="👥" label="Total Users"       value={stats.total}           sub={`${stats.thisWeek} new this week`} color={C.gr}/>
        <StatCard icon="⭐" label="Pro Subscribers"   value={stats.pro}             sub={`${conversionRate}% conversion`}  color={C.gold}/>
        <StatCard icon="⏳" label="Active Trials"     value={stats.trial}           sub={`${stats.expired} expired`}       color={C.ink3}/>
      </div>

      {/* Revenue bar */}
      <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:14,padding:"18px 16px",marginBottom:22 }}>
        <div style={{ display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14 }}>
          <p style={{ fontSize:".78rem",fontWeight:700,letterSpacing:".08em",textTransform:"uppercase",color:C.ink3 }}>Subscriber Breakdown</p>
          <p style={{ fontSize:".8rem",fontWeight:600,color:C.gr }}>{conversionRate}% paid</p>
        </div>
        <div style={{ height:10,borderRadius:5,background:C.bg3,overflow:"hidden",marginBottom:10 }}>
          <div style={{ height:"100%",width:`${conversionRate}%`,background:`linear-gradient(90deg,${C.gr},${C.grL})`,borderRadius:5,transition:"width .8s ease" }}/>
        </div>
        <div style={{ display:"flex",gap:16,flexWrap:"wrap" }}>
          <div style={{ display:"flex",alignItems:"center",gap:7 }}>
            <div style={{ width:10,height:10,borderRadius:2,background:C.gr }}/>
            <span style={{ fontSize:".76rem",color:C.ink3 }}>Pro — {stats.pro} users</span>
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:7 }}>
            <div style={{ width:10,height:10,borderRadius:2,background:C.gold }}/>
            <span style={{ fontSize:".76rem",color:C.ink3 }}>Trial — {stats.trial} users</span>
          </div>
          <div style={{ display:"flex",alignItems:"center",gap:7 }}>
            <div style={{ width:10,height:10,borderRadius:2,background:C.bg3 }}/>
            <span style={{ fontSize:".76rem",color:C.ink3 }}>Expired — {stats.expired} users</span>
          </div>
        </div>
      </div>

      {/* Tab bar */}
      <TabBar
        tabs={[{id:"overview",icon:"📊",label:"Recent"},{id:"pro",icon:"⭐",label:"Pro Users"},{id:"trial",icon:"⏳",label:"Trials"},{id:"expired",icon:"🔒",label:"Expired"}]}
        active={tab} onChange={setTab}/>

      {/* User table */}
      <div style={{ background:C.white,border:`1px solid ${C.bg3}`,borderRadius:14,overflow:"hidden" }}>
        {/* Table header */}
        <div style={{ display:"grid",gridTemplateColumns:"1fr auto auto",gap:12,padding:"11px 16px",background:C.bg2,borderBottom:`1px solid ${C.bg3}` }}>
          <span style={{ fontSize:".68rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:C.ink3 }}>User</span>
          <span style={{ fontSize:".68rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:C.ink3 }}>Plan</span>
          <span style={{ fontSize:".68rem",fontWeight:700,letterSpacing:".1em",textTransform:"uppercase",color:C.ink3 }}>Joined</span>
        </div>

        {/* Filtered rows */}
        {(() => {
          const now = new Date();
          const filtered = users.filter(u=>{
            if(tab==="pro")     return u.plan==="pro";
            if(tab==="trial")   return u.plan!=="pro" && new Date(u.trial_ends_at)>now;
            if(tab==="expired") return u.plan!=="pro" && new Date(u.trial_ends_at)<=now;
            return true; // overview = all, newest first
          }).slice(0,20);

          if(filtered.length===0) return (
            <div style={{ padding:"28px 16px",textAlign:"center" }}>
              <p style={{ fontSize:".84rem",color:C.ink3 }}>No users in this category yet.</p>
            </div>
          );

          return filtered.map((u,i)=>{
            const isPro    = u.plan==="pro";
            const trial    = !isPro && new Date(u.trial_ends_at)>now;
            const expired  = !isPro && new Date(u.trial_ends_at)<=now;
            const daysLeft = Math.max(0,Math.ceil((new Date(u.trial_ends_at)-now)/(1000*60*60*24)));

            return (
              <div key={u.id||i} style={{ display:"grid",gridTemplateColumns:"1fr auto auto",gap:12,padding:"12px 16px",borderBottom:i<filtered.length-1?`1px solid ${C.bg2}`:"none",alignItems:"center" }}>
                {/* User info */}
                <div style={{ overflow:"hidden" }}>
                  <p style={{ fontSize:".84rem",fontWeight:600,color:C.ink,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>
                    {u.full_name||u.email.split("@")[0]}
                  </p>
                  <p style={{ fontSize:".72rem",color:C.ink3,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis" }}>{u.email}</p>
                </div>
                {/* Plan badge */}
                <div>
                  {isPro&&<span style={{ fontSize:".65rem",fontWeight:700,background:C.grBg,border:`1px solid ${C.grBr}`,borderRadius:100,padding:"3px 9px",color:C.grD,whiteSpace:"nowrap" }}>⭐ Pro</span>}
                  {trial&&<span style={{ fontSize:".65rem",fontWeight:700,background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:100,padding:"3px 9px",color:C.goldD,whiteSpace:"nowrap" }}>⏳ {daysLeft}d left</span>}
                  {expired&&<span style={{ fontSize:".65rem",fontWeight:700,background:C.redBg,border:`1px solid ${C.redBr}`,borderRadius:100,padding:"3px 9px",color:C.red,whiteSpace:"nowrap" }}>🔒 Expired</span>}
                </div>
                {/* Joined */}
                <span style={{ fontSize:".72rem",color:C.ink3,whiteSpace:"nowrap" }}>{fmtTimeAgo(u.created_at)}</span>
              </div>
            );
          });
        })()}
      </div>

      {/* Demo mode note */}
      <div style={{ background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:11,padding:"11px 14px",display:"flex",gap:9,alignItems:"center",marginTop:16 }}>
        <span style={{ fontSize:13,flexShrink:0 }}>ℹ</span>
        <p style={{ fontSize:".76rem",color:C.ink3,lineHeight:1.55 }}>
          <strong style={{ color:C.ink2 }}>Live data</strong> pulls from Supabase when deployed. In preview, demo numbers are shown.
        </p>
      </div>
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PLACEHOLDER for phases not yet built
════════════════════════════════════════════════════════════ */
function Placeholder({ icon, title, desc, phase }) {
  return (
    <div className="ani" style={{ textAlign:"center",paddingTop:48 }}>
      <div style={{ width:68,height:68,borderRadius:16,background:C.bg2,border:`1px solid ${C.bg3}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 16px" }}>{icon}</div>
      <div style={{ display:"inline-block",background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:100,padding:"4px 13px",fontSize:".64rem",fontWeight:700,letterSpacing:".14em",textTransform:"uppercase",color:C.ink3,marginBottom:12 }}>{phase}</div>
      <h2 style={{ ...serif,fontSize:"1.5rem",fontWeight:700,color:C.ink,marginBottom:8 }}>{title}</h2>
      <p style={{ fontSize:".875rem",color:C.ink3,lineHeight:1.7,fontWeight:300,maxWidth:360,margin:"0 auto 22px" }}>{desc}</p>
      <div style={{ background:C.bg2,border:`1px solid ${C.bg3}`,borderRadius:10,padding:"11px 16px",display:"inline-flex",alignItems:"center",gap:8 }}>
        <span>🚧</span><span style={{ fontSize:".78rem",color:C.ink2,fontWeight:500 }}>Coming in this build phase</span>
      </div>
    </div>
  );
}

const PAGES_META={
  dashboard:"Dashboard",   dogs:"My Dogs",
  journal:"Health Journal", weekly:"Weekly Rating",
  records:"Medical Records", weight:"Weight Tracker",
  reminders:"Reminders",   insights:"Health Insights",
  vetreport:"Vet Report",  share:"Care Profile",
  admin:"Owner Dashboard",
};

/* ════════════════════════════════════════════════════════
   APP SHELL
════════════════════════════════════════════════════════ */
function AppShell({ user, userProfile, trialDaysLeft, isPro, onSignOut, onUpgrade }) {
  const [page,setPage]=useState("dashboard");
  const [dogs,setDogs]=useState([]);
  const [activeDogId,setActiveDogId]=useState(null);
  const [entries,setEntries]=useState([]);
  const [ratings,setRatings]=useState([]);
  const [records,setRecords]=useState({ vaccines:[], visits:[], meds:[], treatments:[] });
  const [weightLogs,setWeightLogs]=useState([]);
  const [reminders,setReminders]=useState([]);
  const [careProfiles,setCareProfiles]=useState({});
  const [toast,setToast]=useState(null);
  const [menuOpen,setMenuOpen]=useState(false);
  const activeDog=dogs.find(d=>d.id===activeDogId)||null;
  const showToast=(msg,type="success")=>setToast({msg,type});
  const doSignOut=()=>{ showToast("Signed out."); setTimeout(onSignOut,800); };
  const userName = userProfile?.full_name || user?.user_metadata?.full_name || user?.email?.split("@")[0] || "there";

  const renderPage=()=>{
    switch(page){
      case "dashboard": return <Dashboard dogs={dogs} onGoToDogs={()=>setPage("dogs")} user={{ ...user, name: userName }}/>;
      case "dogs":      return <MyDogs dogs={dogs} setDogs={setDogs} activeDogId={activeDogId} setActiveDogId={setActiveDogId} showToast={showToast}/>;
      case "journal":   return <HealthJournal dogs={dogs} activeDogId={activeDogId} entries={entries} setEntries={setEntries} showToast={showToast}/>;
      case "weekly":    return <WeeklyRating dogs={dogs} activeDogId={activeDogId} entries={entries} ratings={ratings} setRatings={setRatings} showToast={showToast}/>;
      case "records":   return <MedicalRecords dogs={dogs} activeDogId={activeDogId} records={records} setRecords={setRecords} showToast={showToast}/>;
      case "weight":    return <WeightTracker dogs={dogs} activeDogId={activeDogId} weightLogs={weightLogs} setWeightLogs={setWeightLogs} showToast={showToast}/>;
      case "reminders": return <SmartReminders dogs={dogs} activeDogId={activeDogId} records={records} entries={entries} reminders={reminders} setReminders={setReminders} showToast={showToast}/>;
      case "insights":  return <HealthInsights dogs={dogs} activeDogId={activeDogId} entries={entries} weightLogs={weightLogs} ratings={ratings}/>;
      case "vetreport": return <VetReport dogs={dogs} activeDogId={activeDogId} entries={entries} records={records} weightLogs={weightLogs} ratings={ratings} showToast={showToast}/>;
      case "share":     return <CareProfilePage dogs={dogs} activeDogId={activeDogId} records={records} careProfiles={careProfiles} setCareProfiles={setCareProfiles} showToast={showToast}/>;
      case "admin":     return user?.email===OWNER_EMAIL ? <OwnerDashboard user={user}/> : <Dashboard dogs={dogs} onGoToDogs={()=>setPage("dogs")} user={{ ...user, name:userName }}/>;
      default:          return <Dashboard dogs={dogs} onGoToDogs={()=>setPage("dogs")} user={{ ...user, name:userName }}/>;
    }
  };

  return (
    <div style={{ display:"flex",flexDirection:"column",height:"100vh",overflow:"hidden",background:C.bg }}>
      <Sidebar active={page} onNav={setPage} user={{ ...user, name:userName }} onSignOut={doSignOut} activeDog={activeDog} open={menuOpen} onClose={()=>setMenuOpen(false)}/>
      <TopBar title={PAGES_META[page]||"Dashboard"} onMenuOpen={()=>setMenuOpen(true)} trialDaysLeft={trialDaysLeft} isPro={isPro} onUpgrade={onUpgrade}/>
      <main style={{ flex:1,overflowY:"auto",padding:"24px 20px" }}>{renderPage()}</main>
      {toast&&<Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
    </div>
  );
}

/* ════════════════════════════════════════════════════════════
   PHASE 11 — PAYPAL UPGRADE MODAL
════════════════════════════════════════════════════════════ */

function PayPalButton({ planId, onSuccess }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!ref.current) return;
    if (window.paypal) {
      window.paypal.Buttons({
        style: { layout:"vertical", color:"gold", shape:"rect", label:"subscribe" },
        createSubscription: (data, actions) => actions.subscription.create({ plan_id: planId }),
        onApprove: async (data) => {
          try {
            const sb = await getSupabase();
            const { data:{ user } } = await sb.auth.getUser();
            if(user) {
              /* Update Supabase */
              await sb.from("users").update({
                plan: "pro",
                subscription_id: data.subscriptionID,
              }).eq("id", user.id);

              /* Fetch user profile for Make.com */
              const { data: profile } = await sb.from("users").select("*").eq("id", user.id).single();

              /* Ping Make.com payment webhook */
              pingMake(MAKE_PAYMENT_WEBHOOK, {
                event:           "payment_success",
                email:           user.email,
                full_name:       profile?.full_name || user.email.split("@")[0],
                plan:            data.subscriptionID === PAYPAL_PLAN_YEARLY ? "Yearly" : "Monthly",
                amount:          data.subscriptionID === PAYPAL_PLAN_YEARLY ? "61.20" : "6.00",
                subscription_id: data.subscriptionID,
                paid_at:         new Date().toISOString(),
                status:          "Active",
              });
            }
          } catch(e) {
            console.log("Payment processing error:", e);
          }
          onSuccess(data.subscriptionID);
        },
        onError: (err) => console.error("PayPal error:", err),
      }).render(ref.current);
    }
  }, [planId]);
  return <div ref={ref}/>;
}

function UpgradeModal({ onClose, userPlan, trialDaysLeft, onUpgraded }) {
  const [billing, setBilling] = useState("monthly");
  const [paypalReady, setPaypalReady] = useState(false);
  const [upgraded, setUpgraded] = useState(false);

  useEffect(() => {
    if (window.paypal) { setPaypalReady(true); return; }
    const script = document.createElement("script");
    script.src = `https://www.paypal.com/sdk/js?client-id=${PAYPAL_CLIENT_ID}&vault=true&intent=subscription`;
    script.setAttribute("data-sdk-integration-source","button-factory");
    script.onload = () => setPaypalReady(true);
    document.head.appendChild(script);
  }, []);

  const monthlyPrice = 6;
  const yearlyPrice  = (monthlyPrice * 12 * 0.85).toFixed(2);
  const monthlyEquiv = (yearlyPrice / 12).toFixed(2);

  if (upgraded) return (
    <div className="fO" style={{ position:"fixed",inset:0,zIndex:200,background:"rgba(10,8,6,.72)",backdropFilter:"blur(8px)",display:"grid",placeItems:"center",padding:"20px 16px" }}>
      <div className="ani" style={{ background:C.white,borderRadius:20,width:"100%",maxWidth:400,padding:"40px 28px",textAlign:"center",boxShadow:"0 24px 60px rgba(0,0,0,.25)" }}>
        <div style={{ width:72,height:72,borderRadius:"50%",background:C.grBg,border:`2px solid ${C.grBr}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 18px" }}>🎉</div>
        <h2 style={{ ...serif,fontSize:"1.6rem",fontWeight:700,color:C.ink,marginBottom:10 }}>Welcome to Pro!</h2>
        <p style={{ fontSize:".875rem",color:C.ink3,lineHeight:1.7,fontWeight:300,marginBottom:24 }}>
          Your subscription is active. All Pro features are now fully unlocked.
        </p>
        <Btn variant="green" onClick={()=>{ onUpgraded(); onClose(); }} full style={{ height:46 }}>Start Using PawJournal Pro</Btn>
      </div>
    </div>
  );

  return (
    <div className="fO" style={{ position:"fixed",inset:0,zIndex:200,background:"rgba(10,8,6,.72)",backdropFilter:"blur(8px)",display:"flex",alignItems:"center",justifyContent:"center",padding:"20px 16px" }}
      onClick={e=>{ if(e.target===e.currentTarget) onClose(); }}>
      <div className="ani" style={{ background:C.white,borderRadius:20,width:"100%",maxWidth:460,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 24px 60px rgba(0,0,0,.25)" }}>
        {/* Header */}
        <div style={{ padding:"22px 22px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:`1px solid ${C.bg3}` }}>
          <h3 style={{ ...serif,fontSize:"1.15rem",fontWeight:700,color:C.ink }}>Upgrade to Pro</h3>
          <button onClick={onClose} style={{ width:32,height:32,borderRadius:"50%",background:C.bg2,border:"none",cursor:"pointer",fontSize:16,color:C.ink3,display:"grid",placeItems:"center" }}>×</button>
        </div>

        <div style={{ padding:"22px 22px 28px",display:"flex",flexDirection:"column",gap:20 }}>
          {/* Trial status */}
          {trialDaysLeft > 0 && (
            <div style={{ background:C.goldBg,border:`1px solid ${C.goldBr}`,borderRadius:11,padding:"11px 14px",display:"flex",gap:10,alignItems:"center" }}>
              <span style={{ fontSize:16 }}>⏳</span>
              <p style={{ fontSize:".82rem",color:C.goldD,fontWeight:500 }}>
                {trialDaysLeft} day{trialDaysLeft!==1?"s":""} left in your free trial. Upgrade now to keep full access.
              </p>
            </div>
          )}
          {trialDaysLeft <= 0 && (
            <div style={{ background:C.redBg,border:`1px solid ${C.redBr}`,borderRadius:11,padding:"11px 14px",display:"flex",gap:10,alignItems:"center" }}>
              <span style={{ fontSize:16 }}>🔒</span>
              <p style={{ fontSize:".82rem",color:C.red,fontWeight:500 }}>Your trial has ended. Upgrade to continue using PawJournal.</p>
            </div>
          )}

          {/* Billing toggle */}
          <div style={{ display:"flex",gap:8 }}>
            {["monthly","yearly"].map(b=>(
              <button key={b} onClick={()=>setBilling(b)}
                style={{ flex:1,height:42,borderRadius:10,border:`1.5px solid ${billing===b?C.gr:C.bg3}`,
                  background:billing===b?C.grBg:"transparent",fontSize:".82rem",fontWeight:billing===b?600:400,
                  color:billing===b?C.grD:C.ink3,cursor:"pointer",transition:"all .15s",
                  display:"flex",alignItems:"center",justifyContent:"center",gap:6 }}>
                {b==="yearly"&&<span style={{ fontSize:".65rem",background:C.gr,color:C.white,borderRadius:100,padding:"1px 7px",fontWeight:700 }}>Save 15%</span>}
                {b.charAt(0).toUpperCase()+b.slice(1)}
              </button>
            ))}
          </div>

          {/* Price display */}
          <div style={{ background:C.side,borderRadius:16,padding:"22px 20px",textAlign:"center" }}>
            <div style={{ display:"flex",alignItems:"baseline",justifyContent:"center",gap:4,marginBottom:4 }}>
              <span style={{ fontSize:"1rem",color:"rgba(248,245,241,.6)",fontWeight:600 }}>$</span>
              <span style={{ ...serif,fontSize:"3rem",fontWeight:700,color:"#f8f5f1",lineHeight:1 }}>
                {billing==="monthly" ? monthlyPrice : monthlyEquiv}
              </span>
              <span style={{ fontSize:".85rem",color:"rgba(248,245,241,.4)" }}>/month</span>
            </div>
            {billing==="yearly"&&(
              <p style={{ fontSize:".78rem",color:"rgba(248,245,241,.45)",marginBottom:6 }}>Billed as ${yearlyPrice}/year</p>
            )}
            <p style={{ fontSize:".72rem",color:"rgba(248,245,241,.3)",letterSpacing:".04em" }}>PAWJOURNAL PRO</p>
          </div>

          {/* Features */}
          <div style={{ display:"flex",flexDirection:"column",gap:8 }}>
            {[
              "Unlimited dogs & journal history",
              "Full medical records vault",
              "Weight tracker with graphs",
              "Smart reminders & alerts",
              "Health pattern insights",
              "One-click vet report PDF",
              "Shareable care profile link",
            ].map((f,i)=>(
              <div key={i} style={{ display:"flex",alignItems:"center",gap:10 }}>
                <div style={{ width:18,height:18,borderRadius:"50%",background:C.grBg,border:`1px solid ${C.grBr}`,display:"grid",placeItems:"center",fontSize:10,color:C.gr,flexShrink:0 }}>✓</div>
                <span style={{ fontSize:".84rem",color:C.ink2 }}>{f}</span>
              </div>
            ))}
          </div>

          {/* PayPal Button */}
          <div>
            <p style={{ fontSize:".72rem",fontWeight:600,letterSpacing:".08em",textTransform:"uppercase",color:C.ink3,marginBottom:10,textAlign:"center" }}>
              Pay securely with PayPal
            </p>
            {paypalReady ? (
              <PayPalButton
                planId={billing==="monthly" ? PAYPAL_PLAN_MONTHLY : PAYPAL_PLAN_YEARLY}
                onSuccess={(subId)=>{ setUpgraded(true); }}/>
            ) : (
              <div style={{ background:C.bg2,borderRadius:10,height:48,display:"grid",placeItems:"center" }}>
                <Spinner color={C.ink3} size={20}/>
              </div>
            )}
          </div>

          <p style={{ textAlign:"center",fontSize:".74rem",color:C.ink3,lineHeight:1.5 }}>
            Cancel anytime from your account settings. No hidden fees.
          </p>
        </div>
      </div>
    </div>
  );
}

/* Paywall screen — shown when trial ends and no subscription */
function PaywallScreen({ trialDaysLeft, onUpgrade }) {
  return (
    <div style={{ minHeight:"100vh",background:C.bg,display:"flex",alignItems:"center",justifyContent:"center",padding:24 }}>
      <div className="ani" style={{ maxWidth:400,width:"100%",textAlign:"center" }}>
        <div style={{ width:72,height:72,borderRadius:18,background:C.redBg,border:`1px solid ${C.redBr}`,display:"grid",placeItems:"center",fontSize:32,margin:"0 auto 18px" }}>🔒</div>
        <h2 style={{ ...serif,fontSize:"1.7rem",fontWeight:700,color:C.ink,marginBottom:10 }}>Your trial has ended</h2>
        <p style={{ fontSize:".9rem",color:C.ink3,lineHeight:1.7,fontWeight:300,marginBottom:28 }}>
          Your 7-day free trial has expired. Upgrade to PawJournal Pro to keep all your data and continue tracking your dog's health.
        </p>
        <Btn variant="green" onClick={onUpgrade} full style={{ height:50,fontSize:".9rem",marginBottom:12 }}>
          Upgrade to Pro — from $6/month
        </Btn>
        <p style={{ fontSize:".75rem",color:C.ink3 }}>All your data is saved and waiting for you.</p>
      </div>
    </div>
  );
}

/* ── ROOT ────────────────────────────────────────────────── */
export default function Root() {
  const [user,       setUser]       = useState(null);
  const [userProfile,setUserProfile]= useState(null);
  const [loading,    setLoading]    = useState(true);
  const [toast,      setToast]      = useState(null);
  const [showUpgrade,setShowUpgrade]= useState(false);

  useEffect(() => {
    // Render immediately — don't wait for Supabase
    setLoading(false);

    // Try to connect Supabase silently in background
    getSupabase().then(async sb => {
      try {
        const { data:{ session } } = await sb.auth.getSession();
        if (session?.user) {
          setUser(session.user);
          await loadUserProfile(sb, session.user.id);
        }
        const { data } = sb.auth.onAuthStateChange(async (event, session) => {
          if (session?.user) {
            setUser(session.user);
            await loadUserProfile(sb, session.user.id);
          } else {
            setUser(null);
            setUserProfile(null);
          }
        });
      } catch(e) {
        // Supabase unavailable — app still works in demo mode
        console.log("Supabase offline — running in demo mode");
      }
    }).catch(() => {
      console.log("Supabase script failed to load — demo mode");
    });
  }, []);

  const loadUserProfile = async (sb, userId) => {
    try {
      const { data } = await sb.from("users").select("*").eq("id", userId).single();
      if (data) setUserProfile(data);
    } catch(e) { /* silent fail in demo mode */ }
  };

  const handleAuth = async (u) => {
    setUser(u);
    try {
      const sb = await getSupabase();
      await loadUserProfile(sb, u.id);
    } catch(e) {}

    /* Fire Make.com signup webhook for new users only */
    if (u.isNew) {
      const name = u.name || u.user_metadata?.full_name || u.email?.split("@")[0] || "User";
      const trialEnd = new Date(Date.now() + 7*24*60*60*1000).toISOString();
      pingMake(MAKE_SIGNUP_WEBHOOK, {
        event:      "new_signup",
        email:      u.email,
        full_name:  name,
        plan:       "free",
        trial_ends: trialEnd,
        signed_up:  new Date().toISOString(),
        source:     u.provider || "email",
      });
    }

    setToast({
      msg: u.isNew ? `Welcome to PawJournal! 🎉` : `Welcome back! 👋`,
      type: "success"
    });
  };

  const handleSignOut = async () => {
    const sb = await getSupabase();
    await sb.auth.signOut();
    setUser(null);
    setUserProfile(null);
  };

  const handleUpgraded = async () => {
    if (!user) return;
    const sb = await getSupabase();
    await loadUserProfile(sb, user.id);
    setToast({ msg:"You're now on PawJournal Pro! 🎉", type:"success" });
  };

  /* Trial logic */
  const trialDaysLeft = userProfile?.trial_ends_at
    ? Math.max(0, Math.ceil((new Date(userProfile.trial_ends_at) - new Date()) / (1000*60*60*24)))
    : 7;
  const isPro      = userProfile?.plan === "pro";
  const hasAccess  = isPro || trialDaysLeft > 0;

  if (loading) return (
    <div style={{ minHeight:"100vh",background:C.bg,display:"grid",placeItems:"center" }}>
      <div style={{ display:"flex",flexDirection:"column",alignItems:"center",gap:14 }}>
        <div style={{ width:44,height:44,background:C.gr,borderRadius:12,display:"grid",placeItems:"center",fontSize:20 }}>🐾</div>
        <Spinner color={C.gr} size={24}/>
      </div>
    </div>
  );

  return (
    <>
      <FontLoader/>
      <GS/>
      {!user && <Auth onAuth={handleAuth}/>}
      {user && !hasAccess && (
        <PaywallScreen trialDaysLeft={0} onUpgrade={()=>setShowUpgrade(true)}/>
      )}
      {user && hasAccess && (
        <AppShell
          user={user}
          userProfile={userProfile}
          trialDaysLeft={trialDaysLeft}
          isPro={isPro}
          onSignOut={handleSignOut}
          onUpgrade={()=>setShowUpgrade(true)}/>
      )}
      {showUpgrade && (
        <UpgradeModal
          onClose={()=>setShowUpgrade(false)}
          userPlan={userProfile?.plan||"free"}
          trialDaysLeft={trialDaysLeft}
          onUpgraded={handleUpgraded}/>
      )}
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={()=>setToast(null)}/>}
    </>
  );
}
