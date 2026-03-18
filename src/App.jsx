import { useState, useRef, useEffect } from "react";

const RACE_DATE = new Date("2026-06-06");

const weeks = [
  { label:"W1",  dates:"18–24 Mar",     phase:"BASE",  cycle:"BUILD",    monKm:5,  thuKm:7,  satKm:10 },
  { label:"W2",  dates:"25–31 Mar",     phase:"BASE",  cycle:"BUILD",    monKm:5,  thuKm:8,  satKm:13 },
  { label:"W3",  dates:"1–7 Apr",       phase:"BASE",  cycle:"BUILD",    monKm:6,  thuKm:9,  satKm:16 },
  { label:"W4",  dates:"8–14 Apr",      phase:"BASE",  cycle:"RECOVERY", monKm:5,  thuKm:6,  satKm:10 },
  { label:"W5",  dates:"15–21 Apr",     phase:"BASE",  cycle:"BUILD",    monKm:6,  thuKm:9,  satKm:17 },
  { label:"W6",  dates:"22–28 Apr",     phase:"BASE",  cycle:"BUILD",    monKm:6,  thuKm:10, satKm:19 },
  { label:"W7",  dates:"29 Apr–5 May",  phase:"BASE",  cycle:"BUILD",    monKm:7,  thuKm:10, satKm:21 },
  { label:"W8",  dates:"6–12 May",      phase:"BASE",  cycle:"RECOVERY", monKm:5,  thuKm:7,  satKm:12 },
  { label:"W9",  dates:"13–19 May",     phase:"TEMPO", cycle:"BUILD",    monKm:6,  thuKm:10, satKm:18 },
  { label:"W10", dates:"20–26 May",     phase:"TEMPO", cycle:"BUILD",    monKm:6,  thuKm:11, satKm:20 },
  { label:"W11", dates:"27 May–2 Jun",  phase:"TEMPO", cycle:"TAPER",   monKm:5,  thuKm:7,  satKm:12 },
  { label:"W12", dates:"3–6 Jun",       phase:"RACE",  cycle:"RACE",    monKm:4,  thuKm:4,  satKm:25 },
];

const runDetails = {
  BASE: {
    mon: (km) => ({ title:`Zone 2 Run — ${km} km`, items:["Easy conversational pace (Zone 2)","Heart rate 60–70% max — build your aerobic engine","If you can't hold a conversation, slow down","Flat route preferred"] }),
    thu: (km) => ({ title:`Zone 2 Run — ${km} km`, items:["Steady easy pace, no surges","Nasal breathing test: if you can't breathe through your nose, slow down",km>=9?"Bring water":"Hydrate well before & after","Grundbasistraining — consistency beats intensity here"] }),
    sat: (km) => ({ title:`Long Run — ${km} km`, items:["Zone 2, very easy pace — you should be able to sing","Alternative: 1h cycling (same aerobic benefit, less impact)",km>=14?"Bring water + energy gel at halfway":"Hydrate well",`Rough target: ${Math.round(km*6.5)}–${Math.round(km*7)} min total`,"Time on feet matters more than pace"] }),
  },
  TEMPO: {
    mon: (km) => ({ title:`Tempo Run — ${km} km`, items:["1 km easy warm-up",`${km-2} km at comfortably hard pace (Zone 3–4)`,"1 km easy cool-down","\"Comfortably hard\" — you can speak 3–4 words max","Breathing labored but controlled"] }),
    thu: (km) => ({ title:`Interval Session — ${km} km total`, items:["2 km easy warm-up","6 × 800m at Zone 4–5 effort, 90s easy jog between","2 km easy cool-down","800m effort = 5K race pace — uncomfortable but doable","Walk or very easy jog in the 90s rest"] }),
    sat: (km) => ({ title:`Long Run — ${km} km`, items:["Back to Zone 2 for the long run","Easy pace — this is recovery from interval work","Alternative: 1h cycling",km>=16?"Nutrition: gel every 45 min":"Hydrate well","Race-simulation effort — stay controlled"] }),
  },
};

const defaultGym = {
  mon_eve: {
    title:"Leg Day",
    blocks:[{
      label:"Legs", color:"strength",
      exercises:[
        {id:"m1",name:"Barbell Squat",sets:"4",reps:"8"},
        {id:"m2",name:"Romanian Deadlift",sets:"3",reps:"10"},
        {id:"m3",name:"Leg Press",sets:"3",reps:"12"},
        {id:"m4",name:"Leg Curl",sets:"3",reps:"12"},
        {id:"m5",name:"Leg Extension",sets:"3",reps:"12"},
        {id:"m6",name:"Calf Raises",sets:"4",reps:"15"},
      ]
    }]
  },
  tue: {
    title:"Chest & Leg Stretching",
    blocks:[
      { label:"Chest", color:"strength", exercises:[
        {id:"t1",name:"Bench Press",sets:"4",reps:"8–10"},
        {id:"t2",name:"Incline Dumbbell Press",sets:"3",reps:"10"},
        {id:"t3",name:"Cable Flies",sets:"3",reps:"12"},
        {id:"t4",name:"Push-ups",sets:"3",reps:"15"},
      ]},
      { label:"Leg Stretching", color:"stretch", exercises:[
        {id:"t5",name:"Hip Flexor Stretch",sets:"2",reps:"45s"},
        {id:"t6",name:"Quad Stretch",sets:"2",reps:"45s"},
        {id:"t7",name:"Hamstring Stretch",sets:"2",reps:"45s"},
        {id:"t8",name:"Calf Stretch",sets:"2",reps:"45s"},
      ]},
    ]
  },
  wed: {
    title:"Back & Chest Stretching",
    blocks:[
      { label:"Back", color:"strength", exercises:[
        {id:"w1",name:"Deadlift",sets:"4",reps:"5"},
        {id:"w2",name:"Pull-ups / Lat Pulldown",sets:"4",reps:"8"},
        {id:"w3",name:"Bent-over Row",sets:"4",reps:"8"},
        {id:"w4",name:"Cable Row",sets:"3",reps:"12"},
        {id:"w5",name:"Face Pulls",sets:"3",reps:"15"},
      ]},
      { label:"Chest Stretching", color:"stretch", exercises:[
        {id:"w6",name:"Doorway Pec Stretch",sets:"3",reps:"45s"},
        {id:"w7",name:"Thoracic Extension (foam roller)",sets:"1",reps:"2 min"},
        {id:"w8",name:"Cross-body Shoulder Stretch",sets:"2",reps:"30s"},
      ]},
    ]
  },
  fri: {
    title:"Arms & Shoulders",
    blocks:[
      { label:"Shoulders", color:"strength", exercises:[
        {id:"f1",name:"Overhead Press",sets:"4",reps:"8"},
        {id:"f2",name:"Lateral Raises",sets:"3",reps:"12–15"},
        {id:"f3",name:"Front Raises",sets:"3",reps:"12"},
        {id:"f4",name:"Arnold Press",sets:"3",reps:"10"},
      ]},
      { label:"Arms", color:"strength", exercises:[
        {id:"f5",name:"Barbell Curl",sets:"3",reps:"10"},
        {id:"f6",name:"Hammer Curl",sets:"3",reps:"12"},
        {id:"f7",name:"Tricep Pushdown",sets:"3",reps:"12"},
        {id:"f8",name:"Skull Crushers",sets:"3",reps:"10"},
      ]},
    ]
  },
};

const blockColors = {
  strength:{border:"#4361EE",bg:"rgba(67,97,238,0.08)"},
  stretch: {border:"#2EC4B6",bg:"rgba(46,196,182,0.08)"},
  run:     {border:"#FF6B35",bg:"rgba(255,107,53,0.08)"},
  race:    {border:"#FFD700",bg:"rgba(255,215,0,0.10)"},
  rest:    {border:"#2EC4B6",bg:"rgba(46,196,182,0.08)"},
};

const typeColor = {
  "run+strength":"#FF6B35", strength:"#4361EE", run:"#FF6B35", race:"#FFD700", rest:"#2EC4B6",
};
const typeLabel = {
  "run+strength":"RUN + GYM", strength:"GYM", run:"RUN", race:"RACE", rest:"REST",
};
const cycleColor = { BUILD:"#FF6B35", RECOVERY:"#2EC4B6", TAPER:"#4361EE", RACE:"#FFD700" };

// ─── EDITABLE EXERCISE ROW ───────────────────────────────────────────────────
function ExRow({ ex, onChange, onDelete }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState({name:ex.name,sets:ex.sets,reps:ex.reps});
  const ref = useRef();
  useEffect(() => { if (editing && ref.current) ref.current.focus(); }, [editing]);
  const save = () => { onChange(draft); setEditing(false); };
  const inStyle = (w) => ({ background:"#1a1d25", border:"1px solid #2a2d38", borderRadius:6, padding:"4px 8px", color:"#E8E8E8", fontSize:13, outline:"none", width:w });

  if (editing) return (
    <div style={{ display:"flex", gap:6, alignItems:"center", padding:"4px 0", flexWrap:"wrap" }}>
      <input ref={ref} value={draft.name} onChange={e=>setDraft(d=>({...d,name:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&save()} style={{...inStyle("auto"), flex:1, minWidth:120, borderColor:"#4361EE"}} placeholder="Exercise name" />
      <input value={draft.sets} onChange={e=>setDraft(d=>({...d,sets:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&save()} style={{...inStyle(40), textAlign:"center"}} placeholder="sets" />
      <span style={{color:"#444",fontSize:12}}>×</span>
      <input value={draft.reps} onChange={e=>setDraft(d=>({...d,reps:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&save()} style={{...inStyle(52), textAlign:"center"}} placeholder="reps" />
      <button onClick={save} style={{background:"#4361EE",color:"#fff",border:"none",borderRadius:6,padding:"4px 10px",fontSize:12,cursor:"pointer",fontWeight:700}}>✓</button>
      <button onClick={()=>setEditing(false)} style={{background:"transparent",color:"#555",border:"none",cursor:"pointer",fontSize:14,padding:"0 4px"}}>✕</button>
    </div>
  );

  return (
    <div style={{ display:"flex", alignItems:"center", gap:8, padding:"3px 0" }}>
      <span style={{color:"#444",fontSize:13,flexShrink:0}}>—</span>
      <span style={{flex:1,fontSize:13,color:"#aaa",lineHeight:1.5}}>{ex.name}</span>
      <span style={{fontSize:11,color:"#555",flexShrink:0}}>{ex.sets}×{ex.reps}</span>
      <button onClick={()=>setEditing(true)} title="Edit"
        style={{background:"none",border:"none",color:"#333",cursor:"pointer",fontSize:12,padding:"0 4px",flexShrink:0}}
        onMouseEnter={e=>e.target.style.color="#4361EE"} onMouseLeave={e=>e.target.style.color="#333"}>✏️</button>
      <button onClick={onDelete} title="Delete"
        style={{background:"none",border:"none",color:"#2a2020",cursor:"pointer",fontSize:11,padding:"0 4px",flexShrink:0}}
        onMouseEnter={e=>e.target.style.color="#ff4444"} onMouseLeave={e=>e.target.style.color="#2a2020"}>✕</button>
    </div>
  );
}

function GymBlock({ block, blockIdx, dayKey, gymData, setGymData }) {
  const [adding, setAdding] = useState(false);
  const [newEx, setNewEx] = useState({name:"",sets:"3",reps:"10"});
  const bc = blockColors[block.color];

  const updateEx = (ei, upd) => setGymData(prev => {
    const n = JSON.parse(JSON.stringify(prev));
    n[dayKey].blocks[blockIdx].exercises[ei] = {...n[dayKey].blocks[blockIdx].exercises[ei],...upd};
    return n;
  });
  const deleteEx = (ei) => setGymData(prev => {
    const n = JSON.parse(JSON.stringify(prev));
    n[dayKey].blocks[blockIdx].exercises.splice(ei,1);
    return n;
  });
  const addEx = () => {
    if (!newEx.name.trim()) return;
    setGymData(prev => {
      const n = JSON.parse(JSON.stringify(prev));
      n[dayKey].blocks[blockIdx].exercises.push({id:Date.now().toString(),...newEx,name:newEx.name.trim()});
      return n;
    });
    setNewEx({name:"",sets:"3",reps:"10"});
    setAdding(false);
  };

  const inStyle = (w) => ({ background:"#1a1d25", border:"1px solid #2a2d38", borderRadius:6, padding:"4px 8px", color:"#E8E8E8", fontSize:13, outline:"none", width:w });

  return (
    <div style={{borderLeft:`3px solid ${bc.border}`,background:bc.bg,borderRadius:"0 8px 8px 0",padding:"10px 14px",marginBottom:10}}>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
        <div style={{fontSize:11,fontWeight:700,color:bc.border,textTransform:"uppercase",letterSpacing:1}}>{block.label}</div>
        <button onClick={()=>setAdding(a=>!a)}
          style={{background:"none",border:`1px solid ${bc.border}44`,borderRadius:5,color:bc.border,cursor:"pointer",fontSize:11,padding:"2px 8px",fontWeight:700}}>+ Add</button>
      </div>
      {block.exercises.map((ex,ei) => <ExRow key={ex.id} ex={ex} onChange={u=>updateEx(ei,u)} onDelete={()=>deleteEx(ei)} />)}
      {adding && (
        <div style={{display:"flex",gap:6,alignItems:"center",marginTop:8,flexWrap:"wrap"}}>
          <input autoFocus value={newEx.name} onChange={e=>setNewEx(d=>({...d,name:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&addEx()}
            style={{...inStyle("auto"),flex:1,minWidth:120,borderColor:"#4361EE"}} placeholder="Exercise name" />
          <input value={newEx.sets} onChange={e=>setNewEx(d=>({...d,sets:e.target.value}))} style={{...inStyle(40),textAlign:"center"}} placeholder="sets" />
          <span style={{color:"#444",fontSize:12}}>×</span>
          <input value={newEx.reps} onChange={e=>setNewEx(d=>({...d,reps:e.target.value}))} style={{...inStyle(52),textAlign:"center"}} placeholder="reps" />
          <button onClick={addEx} style={{background:"#4361EE",color:"#fff",border:"none",borderRadius:6,padding:"4px 10px",fontSize:12,cursor:"pointer",fontWeight:700}}>✓</button>
          <button onClick={()=>setAdding(false)} style={{background:"transparent",color:"#555",border:"none",cursor:"pointer",fontSize:14,padding:"0 4px"}}>✕</button>
        </div>
      )}
    </div>
  );
}

// ─── MAIN ────────────────────────────────────────────────────────────────────
export default function DodoPlan() {
  const [weekIdx, setWeekIdx] = useState(0);
  const [openDay, setOpenDay] = useState(null);
  const [gymData, setGymData] = useState(defaultGym);
  const [hint, setHint] = useState(true);

  const week = weeks[weekIdx];
  const isRace = week.cycle === "RACE";
  const isTaper = week.cycle === "TAPER";
  const rd = runDetails[week.phase === "RACE" || week.phase === "BASE" ? "BASE" : "TEMPO"];
  const rdTempo = runDetails["TEMPO"];

  const today = new Date();
  const daysToRace = Math.ceil((RACE_DATE - today) / (1000*60*60*24));
  const weeklyKm = week.monKm + week.thuKm + week.satKm;
  const progress = Math.round(((weekIdx+1)/12)*100);

  const days = [
    {
      day:"MON", name:`Run + Leg Day`, type:"run+strength",
      content:"run+gym", gymKey:"mon_eve",
      runBlock: isRace
        ? {title:`Easy Shake-out — ${week.monKm} km`,items:["Very easy pace, loosen the legs","No effort — race is coming","Stay fresh"]}
        : week.phase==="TEMPO" ? rdTempo.mon(week.monKm) : rd.mon(week.monKm),
    },
    { day:"TUE", name:gymData.tue.title, type:"strength", content:"gym", gymKey:"tue" },
    { day:"WED", name:gymData.wed.title, type:"strength", content:"gym", gymKey:"wed" },
    {
      day:"THU",
      name: isRace ? `Shake-out — ${week.thuKm} km` : isTaper ? `Easy Run — ${week.thuKm} km` : week.phase==="TEMPO" ? `Intervals — ${week.thuKm} km` : `Zone 2 Run — ${week.thuKm} km`,
      type:"run",
      content:"run",
      runBlock: isRace
        ? {title:`Shake-out — ${week.thuKm} km`,items:["Super easy, just move the legs","10–15 min if preferred","Rest, sleep, eat — race day is close"]}
        : isTaper ? {title:`Easy Run — ${week.thuKm} km`,items:["Back to Zone 2","No tempo, no intervals","Legs fresh for race day"]}
        : week.phase==="TEMPO" ? rdTempo.thu(week.thuKm) : rd.thu(week.thuKm),
    },
    { day:"FRI", name:gymData.fri.title, type:"strength", content:"gym", gymKey:"fri" },
    {
      day:"SAT",
      name: isRace ? "🏆 RACE DAY — 25 km" : `Long Run — ${week.satKm} km`,
      type: isRace ? "race" : "run",
      content:"run",
      runBlock: isRace
        ? {title:"RACE DAY — 25 km",items:["Wake up 2–3h before, eat your usual breakfast","Warm-up 10–15 min easy jog","Don't go out too fast — stick to your pace","Hydrate at every station","You've done every session. Trust it. 🎉"]}
        : week.phase==="TEMPO" ? rdTempo.sat(week.satKm) : rd.sat(week.satKm),
    },
    {
      day:"SUN", name:"Active Rest Day", type:"rest", content:"rest",
      runBlock:{title:"Recovery",items:["Light walk 30–45 min","Yoga or mobility flow 15–20 min","Foam rolling — legs, back, glutes","Hydration focus","Sleep target: 8h"]},
    },
  ];

  return (
    <div style={{fontFamily:"'DM Sans',sans-serif",background:"#0D0F14",minHeight:"100vh",color:"#E8E8E8"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0;}
        ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:#0D0F14;}::-webkit-scrollbar-thumb{background:#2a2d38;border-radius:2px;}
        .wbtn{background:none;border:none;cursor:pointer;padding:5px 9px;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:600;color:#555;border-radius:6px;transition:all .15s;white-space:nowrap;}
        .wbtn:hover{color:#E8E8E8;background:#1c1f27;}.wbtn.active{color:#0D0F14;background:#FF6B35;}
        .dc{background:#13151c;border:1px solid #1e2028;border-radius:12px;overflow:hidden;cursor:pointer;transition:all .2s;}
        .dc:hover{border-color:#2a2d38;transform:translateY(-2px);}
        .nb{background:#1c1f27;border:1px solid #2a2d38;color:#E8E8E8;padding:8px 16px;border-radius:8px;cursor:pointer;font-family:'DM Sans',sans-serif;font-size:13px;font-weight:600;transition:all .2s;}
        .nb:hover{background:#252832;}.nb:disabled{opacity:.3;cursor:not-allowed;}
      `}</style>

      {/* Header */}
      <div style={{padding:"28px 20px 20px",borderBottom:"1px solid #1e2028"}}>
        <div style={{maxWidth:720,margin:"0 auto"}}>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:12}}>
            <div>
              <div style={{fontFamily:"'Bebas Neue'",fontSize:38,letterSpacing:2,color:"#FF6B35",lineHeight:1}}>DODO PLAN</div>
              <div style={{fontSize:12,color:"#555",marginTop:4,letterSpacing:1,textTransform:"uppercase"}}>12 Weeks · Base → Tempo → Race · Jun 6, 2026</div>
            </div>
            <div style={{textAlign:"right"}}>
              <div style={{fontFamily:"'Bebas Neue'",fontSize:36,color:daysToRace<=14?"#FFD700":"#E8E8E8",lineHeight:1}}>{daysToRace}</div>
              <div style={{fontSize:11,color:"#555",textTransform:"uppercase",letterSpacing:1}}>Days to Race</div>
            </div>
          </div>
          <div style={{marginTop:18}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:5}}>
              <span style={{fontSize:11,color:"#555",textTransform:"uppercase",letterSpacing:1}}>Plan progress</span>
              <span style={{fontSize:11,color:"#FF6B35",fontWeight:600}}>{progress}%</span>
            </div>
            <div style={{height:4,background:"#1c1f27",borderRadius:2}}>
              <div style={{height:"100%",borderRadius:2,background:"#FF6B35",width:`${progress}%`,transition:"width .5s"}} />
            </div>
          </div>
          {/* Phase legend */}
          <div style={{display:"flex",gap:16,marginTop:14,flexWrap:"wrap"}}>
            {[["BASE","Zone 2 · Mar–Apr","#2EC4B6"],["TEMPO","Intervals · May","#FF6B35"],["RACE","Race Week","#FFD700"]].map(([p,desc,c])=>(
              <div key={p} style={{display:"flex",alignItems:"center",gap:6}}>
                <div style={{width:8,height:8,borderRadius:"50%",background:c}}/>
                <span style={{fontSize:11,color:week.phase===p?"#E8E8E8":"#444",fontWeight:week.phase===p?700:400}}>{p} <span style={{color:"#333"}}>·</span> <span style={{color:"#444",fontWeight:400}}>{desc}</span></span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div style={{maxWidth:720,margin:"0 auto",padding:"0 20px"}}>
        {/* Week tabs */}
        <div style={{marginTop:18,overflowX:"auto",paddingBottom:4}}>
          <div style={{display:"flex",gap:3,minWidth:"max-content"}}>
            {weeks.map((w,i)=>(
              <button key={i} className={`wbtn${weekIdx===i?" active":""}`}
                onClick={()=>{setWeekIdx(i);setOpenDay(null);}}>
                {w.label}
              </button>
            ))}
          </div>
        </div>

        {/* Week info */}
        <div style={{marginTop:18,display:"flex",alignItems:"flex-start",justifyContent:"space-between",gap:12,flexWrap:"wrap"}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:8,flexWrap:"wrap"}}>
              <span style={{fontFamily:"'Bebas Neue'",fontSize:26,letterSpacing:2}}>{week.label} — {week.dates}</span>
              <span style={{fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",padding:"2px 8px",borderRadius:4,background:`${cycleColor[week.cycle]}22`,color:cycleColor[week.cycle],border:`1px solid ${cycleColor[week.cycle]}44`}}>{week.cycle}</span>
              <span style={{fontSize:10,fontWeight:700,letterSpacing:1,textTransform:"uppercase",padding:"2px 8px",borderRadius:4,background:"#1c1f27",color:"#555"}}>{week.phase}</span>
            </div>
            <div style={{fontSize:13,color:"#555",marginTop:3}}>
              {isRace?"🏆 Race week — trust the training.": `Weekly running volume: ${weeklyKm} km`}
            </div>
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{fontFamily:"'Bebas Neue'",fontSize:24,color:"#FF6B35",letterSpacing:1}}>{week.monKm}+{week.thuKm}+{week.satKm}</div>
            <div style={{fontSize:10,color:"#444",textTransform:"uppercase",letterSpacing:1}}>km · mon·thu·sat</div>
          </div>
        </div>

        {/* Long run progress */}
        {!isRace && (
          <div style={{marginTop:12,padding:"10px 14px",background:"#13151c",borderRadius:10,border:"1px solid #1e2028",display:"flex",gap:10,alignItems:"center"}}>
            <span style={{fontSize:11,color:"#555",textTransform:"uppercase",letterSpacing:1,flexShrink:0}}>Long run</span>
            <div style={{flex:1,height:5,background:"#1c1f27",borderRadius:3}}>
              <div style={{height:"100%",borderRadius:3,background:"linear-gradient(90deg,#FF6B35,#FFD700)",width:`${Math.min((week.satKm/25)*100,100)}%`,transition:"width .5s"}}/>
            </div>
            <span style={{fontSize:12,fontWeight:700,color:"#FF6B35",flexShrink:0}}>{week.satKm} / 25 km</span>
          </div>
        )}

        {/* Edit hint */}
        {hint && (
          <div style={{marginTop:12,padding:"10px 14px",background:"rgba(67,97,238,0.08)",borderRadius:10,border:"1px solid rgba(67,97,238,0.2)",display:"flex",justifyContent:"space-between",alignItems:"center",gap:10}}>
            <span style={{fontSize:12,color:"#6a7ee8"}}>✏️ <strong>Gym is yours to edit.</strong> Tap ✏️ to rename any exercise, change sets/reps, delete it, or add a new one.</span>
            <button onClick={()=>setHint(false)} style={{background:"none",border:"none",color:"#4361EE",cursor:"pointer",fontSize:16,flexShrink:0}}>✕</button>
          </div>
        )}

        {/* Day cards */}
        <div style={{marginTop:14,display:"flex",flexDirection:"column",gap:8,paddingBottom:40}}>
          {days.map((d,i) => {
            const isOpen = openDay === i;
            const tc = typeColor[d.type];
            const tl = typeLabel[d.type];
            return (
              <div key={i} className="dc" onClick={()=>setOpenDay(isOpen?null:i)}>
                <div style={{padding:"13px 16px",display:"flex",alignItems:"center",gap:12}}>
                  <div style={{width:44,height:44,borderRadius:8,flexShrink:0,background:`${tc}14`,border:`1.5px solid ${tc}33`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center"}}>
                    <span style={{fontFamily:"'Bebas Neue'",fontSize:15,color:tc,letterSpacing:1}}>{d.day}</span>
                  </div>
                  <div style={{flex:1}}>
                    <div style={{fontWeight:600,fontSize:14,color:"#E8E8E8"}}>{d.name}</div>
                    <span style={{color:tc,fontWeight:700,fontSize:10,letterSpacing:1,textTransform:"uppercase"}}>{tl}</span>
                  </div>
                  <div style={{color:"#333",fontSize:16,transition:"transform .2s",transform:isOpen?"rotate(180deg)":"none"}}>▾</div>
                </div>

                {isOpen && (
                  <div style={{padding:"0 16px 16px"}} onClick={e=>e.stopPropagation()}>
                    {/* Run/rest block */}
                    {d.runBlock && (() => {
                      const bc = blockColors[d.type==="race"?"race":d.type==="rest"?"rest":"run"];
                      return (
                        <div style={{borderLeft:`3px solid ${bc.border}`,background:bc.bg,borderRadius:"0 8px 8px 0",padding:"10px 14px",marginBottom:10}}>
                          <div style={{fontSize:11,fontWeight:700,color:bc.border,textTransform:"uppercase",letterSpacing:1,marginBottom:8}}>{d.runBlock.title}</div>
                          {d.runBlock.items.map((item,ii)=>(
                            <div key={ii} style={{display:"flex",alignItems:"flex-start",gap:6,padding:"3px 0"}}>
                              <span style={{color:"#444",fontSize:13,flexShrink:0}}>—</span>
                              <span style={{fontSize:13,color:"#aaa",lineHeight:1.5}}>{item}</span>
                            </div>
                          ))}
                        </div>
                      );
                    })()}
                    {/* Gym blocks */}
                    {d.gymKey && gymData[d.gymKey].blocks.map((block,bi)=>(
                      <GymBlock key={bi} block={block} blockIdx={bi} dayKey={d.gymKey} gymData={gymData} setGymData={setGymData} />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Nav */}
        <div style={{display:"flex",justifyContent:"space-between",paddingBottom:40,marginTop:-24}}>
          <button className="nb" onClick={()=>{setWeekIdx(w=>w-1);setOpenDay(null);}} disabled={weekIdx===0}>← Prev</button>
          <button className="nb" onClick={()=>{setWeekIdx(w=>w+1);setOpenDay(null);}} disabled={weekIdx===11}>Next →</button>
        </div>
      </div>
    </div>
  );
}
