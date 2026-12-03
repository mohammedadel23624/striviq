"use client";

import { useEffect, useMemo, useState } from "react";
import { createBrowserClient } from "@supabase/ssr";
import { Plus, Dumbbell, CalendarDays, Trash2, ChevronRight, Layers3, ClipboardList } from "lucide-react";
import { CoachShell } from "@/components/coach-shell";
import { MuscleMap } from "@/components/muscle-map";

const db = createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
type Client = { id: string; full_name: string; gender?: string | null };
type Program = { id: string; name: string; goal: string | null; description: string | null; duration_weeks: number; client_id: string | null; is_active: boolean; created_at: string };
type Day = { id: string; program_id: string; day_number: number; title: string; notes: string | null; targeted_muscles?: string[] };
type Exercise = { id: string; program_day_id: string; exercise_id: string | null; exercise_name: string; sets: number; reps: string; load: string | null; rest_seconds: number | null; tempo: string | null; notes: string | null; sort_order: number; targeted_muscles?: string[]; load_zone?: string; load_min_pct?: number | null; load_max_pct?: number | null };
type LibraryExercise = { id: string; name: string; muscle_group: string | null; equipment: string | null; muscle_groups?: string[] | null };

export default function Programs() {
  const [uid, setUid] = useState("");
  const [clients, setClients] = useState<Client[]>([]);
  const [programs, setPrograms] = useState<Program[]>([]);
  const [library, setLibrary] = useState<LibraryExercise[]>([]);
  const [days, setDays] = useState<Day[]>([]);
  const [items, setItems] = useState<Exercise[]>([]);
  const [selected, setSelected] = useState("");
  const [selectedDay, setSelectedDay] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [programForm, setProgramForm] = useState({ name: "", goal: "Hypertrophy", weeks: "4", clientId: "", description: "" });
  const [dayTitle, setDayTitle] = useState("Day 1 — Full Body");
  const [dayNotes, setDayNotes] = useState("");
  const [exerciseForm, setExerciseForm] = useState({ name: "", sets: "3", reps: "8–12", load: "", rest: "90", tempo: "", notes: "", zone: "moderate", minPct: "65", maxPct: "80" });

  const activeProgram = useMemo(() => programs.find(p => p.id === selected) || null, [programs, selected]);
  const activeDay = useMemo(() => days.find(d => d.id === selectedDay) || null, [days, selectedDay]);
  const dayExercises = useMemo(() => items.filter(e => e.program_day_id === selectedDay).sort((a,b) => a.sort_order - b.sort_order), [items, selectedDay]);

  async function loadPrograms(preferred?: string) {
    const { data: { user } } = await db.auth.getUser();
    if (!user) { window.location.href = "/login"; return; }
    setUid(user.id);
    const [c, p, ex] = await Promise.all([
      db.from("clients").select("id,full_name,gender").eq("coach_id", user.id).order("full_name"),
      db.from("programs").select("id,name,goal,description,duration_weeks,client_id,is_active,created_at").eq("coach_id", user.id).order("created_at", { ascending: false }),
      db.from("exercises").select("id,name,muscle_group,equipment,muscle_groups").or("coach_id.eq."+user.id+",is_public.eq.true").order("name")
    ]);
    if (c.error || p.error) setError(c.error?.message || p.error?.message || "Could not load programs.");
    setClients(c.data || []);
    setPrograms(p.data || []);
    setLibrary(ex.data || []);
    const next = preferred || selected || p.data?.[0]?.id || "";
    setSelected(next);
    if (next) await loadDays(next); else { setDays([]); setItems([]); setSelectedDay(""); }
    setLoading(false);
  }

  async function loadDays(programId: string) {
    const { data, error: e } = await db.from("program_days").select("id,program_id,day_number,title,notes,targeted_muscles").eq("program_id", programId).order("day_number");
    if (e) { setError(e.message); return; }
    const nextDays = data || [];
    setDays(nextDays);
    const ids = nextDays.map(d => d.id);
    if (!ids.length) { setItems([]); setSelectedDay(""); return; }
    const { data: ex, error: ee } = await db.from("program_exercises").select("id,program_day_id,exercise_id,exercise_name,sets,reps,load,rest_seconds,tempo,notes,sort_order,targeted_muscles,load_zone,load_min_pct,load_max_pct").in("program_day_id", ids).order("sort_order");
    if (ee) setError(ee.message);
    setItems(ex || []);
    setSelectedDay(current => ids.includes(current) ? current : ids[0]);
  }

  async function saveDayMuscles(muscles: string[]) {
    if (!activeDay) return;
    const { error: e } = await db.from("program_days").update({ targeted_muscles: muscles }).eq("id", activeDay.id);
    if (e) { setError(e.message); return; }
    setDays(prev => prev.map(d => d.id === activeDay.id ? { ...d, targeted_muscles: muscles } : d));
    setNotice("Training day muscle focus updated.");
  }

  useEffect(() => { void loadPrograms(); }, []);

  async function createProgram(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setError(""); setNotice("");
    const { data, error: e1 } = await db.from("programs").insert({
      coach_id: uid, client_id: programForm.clientId || null, name: programForm.name.trim(),
      goal: programForm.goal, description: programForm.description.trim() || null,
      duration_weeks: Number(programForm.weeks), is_active: true
    }).select("id").single();
    setBusy(false);
    if (e1) { setError(e1.message); return; }
    setProgramForm({ name: "", goal: "Hypertrophy", weeks: "4", clientId: "", description: "" });
    setNotice("Program created. Add training days and exercises below.");
    await loadPrograms(data.id);
  }

  async function createDay(e: React.FormEvent) {
    e.preventDefault(); if (!activeProgram) return;
    setBusy(true); setError(""); setNotice("");
    const { data, error: e1 } = await db.from("program_days").insert({
      program_id: activeProgram.id, day_number: days.length + 1, title: dayTitle.trim(), notes: dayNotes.trim() || null
    }).select("id").single();
    setBusy(false);
    if (e1) { setError(e1.message); return; }
    setDayTitle(`Day ${days.length + 2} — Training`); setDayNotes("");
    await loadDays(activeProgram.id); if (data?.id) setSelectedDay(data.id);
    setNotice("Training day added.");
  }

  async function addExercise(e: React.FormEvent) {
    e.preventDefault(); if (!activeDay) return;
    setBusy(true); setError(""); setNotice("");
    const name = exerciseForm.name.trim();
    let match = library.find(x => x.name.toLowerCase() === name.toLowerCase());
    if (!match) {
      const { data: created, error: ce } = await db.from("exercises").insert({ coach_id: uid, name }).select("id,name,muscle_group,equipment,muscle_groups").single();
      if (ce) { setBusy(false); setError(ce.message); return; }
      match = created as LibraryExercise;
      setLibrary(prev => [...prev, match!].sort((a,b) => a.name.localeCompare(b.name)));
    }
    const { error: e1 } = await db.from("program_exercises").insert({
      program_day_id: activeDay.id, exercise_id: match?.id || null, exercise_name: name,
      sets: Number(exerciseForm.sets), reps: exerciseForm.reps.trim(), load: exerciseForm.load.trim() || null,
      rest_seconds: exerciseForm.rest ? Number(exerciseForm.rest) : null,
      tempo: exerciseForm.tempo.trim() || null, notes: exerciseForm.notes.trim() || null,
      targeted_muscles: match?.muscle_groups || [], load_zone: exerciseForm.zone,
      load_min_pct: Number(exerciseForm.minPct), load_max_pct: Number(exerciseForm.maxPct),
      sort_order: dayExercises.length
    });
    setBusy(false);
    if (e1) { setError(e1.message); return; }
    setExerciseForm({ name: "", sets: "3", reps: "8–12", load: "", rest: "90", tempo: "", notes: "", zone: "moderate", minPct: "65", maxPct: "80" });
    await loadDays(activeDay.program_id); setNotice("Exercise saved to this training day.");
  }

  async function removeExercise(id: string) {
    if (!activeProgram || !window.confirm("Remove this exercise from the training day?")) return;
    const { error: e } = await db.from("program_exercises").delete().eq("id", id);
    if (e) { setError(e.message); return; }
    await loadDays(activeProgram.id); setNotice("Exercise removed.");
  }

  async function removeDay(id: string) {
    if (!activeProgram || !window.confirm("Delete this training day and its exercises?")) return;
    const { error: e } = await db.from("program_days").delete().eq("id", id);
    if (e) { setError(e.message); return; }
    await loadDays(activeProgram.id); setNotice("Training day deleted.");
  }

  async function updateExercise(id: string, patch: Partial<Exercise>) {
    const { error: e } = await db.from("program_exercises").update(patch).eq("id", id);
    if (e) { setError(e.message); return; }
    setItems(prev => prev.map(x => x.id === id ? { ...x, ...patch } : x));
    setNotice("Exercise prescription updated.");
  }

  return (
    <CoachShell title="Workout Builder" description="Build structured training programs, organize training days, and prescribe each exercise.">
      <div className="grid gap-6 xl:grid-cols-[minmax(280px,0.8fr)_minmax(0,1.6fr)]">
        <section className="space-y-5">
          <form onSubmit={createProgram} className="panel space-y-4 p-5">
            <div className="flex items-center gap-2"><Layers3 size={18} style={{color:"var(--accent)"}}/><h2 className="font-semibold">Create program</h2></div>
            <label className="field-label">Program name<input className="field" required value={programForm.name} onChange={e=>setProgramForm({...programForm,name:e.target.value})} placeholder="e.g. 8-week strength base"/></label>
            <label className="field-label">Assign to client<select className="field" value={programForm.clientId} onChange={e=>setProgramForm({...programForm,clientId:e.target.value})}><option value="">General template</option>{clients.map(c=><option key={c.id} value={c.id}>{c.full_name}</option>)}</select></label>
            <div className="grid grid-cols-2 gap-3">
              <label className="field-label">Primary goal<select className="field" value={programForm.goal} onChange={e=>setProgramForm({...programForm,goal:e.target.value})}>{["Hypertrophy","Strength","Fat loss","General fitness","Athletic performance","Endurance","Rehabilitation"].map(x=><option key={x}>{x}</option>)}</select></label>
              <label className="field-label">Duration (weeks)<input className="field" type="number" min="1" max="52" value={programForm.weeks} onChange={e=>setProgramForm({...programForm,weeks:e.target.value})}/></label>
            </div>
            <label className="field-label">Description<textarea className="field min-h-20" value={programForm.description} onChange={e=>setProgramForm({...programForm,description:e.target.value})} placeholder="Training focus, split, progression approach…"/></label>
            <button className="btn-primary flex w-full items-center justify-center gap-2" disabled={busy||!uid}><Plus size={16}/> Create program</button>
          </form>

          <div className="panel p-5">
            <div className="mb-4 flex items-center justify-between"><h2 className="font-semibold">Your programs</h2><span className="text-xs muted">{programs.length} total</span></div>
            {loading ? <p className="muted text-sm">Loading programs…</p> : programs.length===0 ? <p className="muted text-sm">No programs yet. Create your first one above.</p> : <div className="space-y-2">
              {programs.map(p=><button key={p.id} type="button" onClick={()=>{setSelected(p.id);void loadDays(p.id);}} className="w-full rounded-xl border p-3 text-left transition" style={{borderColor:selected===p.id?"var(--accent)":"var(--border)",background:selected===p.id?"rgba(190,255,0,.07)":"transparent"}}>
                <div className="flex items-center justify-between gap-2"><span className="font-medium">{p.name}</span><ChevronRight size={16} className="muted"/></div>
                <div className="mt-1 flex flex-wrap gap-2 text-xs muted"><span>{p.goal||"General training"}</span><span>·</span><span>{p.duration_weeks} weeks</span><span>·</span><span>{p.client_id?clients.find(c=>c.id===p.client_id)?.full_name||"Assigned":"Template"}</span></div>
              </button>)}
            </div>}
          </div>
        </section>

        <section className="space-y-5">
          {activeProgram ? <>
            <div className="panel p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div><div className="mb-1 flex items-center gap-2 text-xs muted"><Dumbbell size={14}/> PROGRAM WORKSPACE</div><h2 className="text-xl font-semibold">{activeProgram.name}</h2><p className="mt-1 text-sm muted">{activeProgram.goal||"General training"} · {activeProgram.duration_weeks} weeks</p></div>
                <span className="rounded-full px-3 py-1 text-xs" style={{background:"rgba(190,255,0,.12)",color:"var(--accent)"}}>{activeProgram.client_id?clients.find(c=>c.id===activeProgram.client_id)?.full_name||"Assigned client":"General template"}</span>
              </div>
              {activeProgram.description&&<p className="mt-3 text-sm muted">{activeProgram.description}</p>}
              <div className="mt-5 grid grid-cols-3 gap-2">
                <div className="rounded-xl p-3" style={{background:"var(--surface-2)"}}><p className="text-xs muted">Training days</p><p className="mt-1 text-xl font-semibold">{days.length}</p></div>
                <div className="rounded-xl p-3" style={{background:"var(--surface-2)"}}><p className="text-xs muted">Exercises</p><p className="mt-1 text-xl font-semibold">{items.length}</p></div>
                <div className="rounded-xl p-3" style={{background:"var(--surface-2)"}}><p className="text-xs muted">Duration</p><p className="mt-1 text-xl font-semibold">{activeProgram.duration_weeks}w</p></div>
              </div>
            </div>
            <div className="panel p-5">
            <div className="mt-5 border-t pt-5" style={{borderColor:"var(--border)"}}>
              <div className="mb-3 flex items-center gap-2"><CalendarDays size={17} style={{color:"var(--accent)"}}/><h3 className="font-semibold">Training days</h3></div>
              <form onSubmit={createDay} className="mb-4 grid gap-2 sm:grid-cols-[1fr_auto]">
                <div className="grid gap-2 sm:grid-cols-2">
                  <input className="field" required value={dayTitle} onChange={e=>setDayTitle(e.target.value)} placeholder="Day title"/>
                  <input className="field" value={dayNotes} onChange={e=>setDayNotes(e.target.value)} placeholder="Focus / notes (optional)"/>
                </div>
                <button className="btn-primary flex items-center justify-center gap-2" disabled={busy}><Plus size={15}/> Add day</button>
              </form>
              {days.length===0 ? <div className="rounded-xl border border-dashed p-5 text-center text-sm muted" style={{borderColor:"var(--border)"}}>No training days yet. Add the first day to start building the workout.</div> :
                <div className="flex flex-wrap gap-2">{days.map(d=><div key={d.id} className="flex items-center gap-1">
                  <button type="button" onClick={()=>setSelectedDay(d.id)} className="rounded-lg border px-3 py-2 text-sm" style={{borderColor:selectedDay===d.id?"var(--accent)":"var(--border)",background:selectedDay===d.id?"rgba(190,255,0,.08)":"transparent"}}>{d.title}</button>
                  <button type="button" title="Delete day" onClick={()=>void removeDay(d.id)} className="rounded-lg p-2 muted hover:text-red-400"><Trash2 size={14}/></button>
                </div>)}</div>}
            </div>
          </div>

          {activeDay && <div className="panel p-5">
            <div className="mb-4 flex items-center justify-between gap-3"><div><p className="text-xs muted">CURRENT TRAINING DAY</p><h3 className="mt-1 text-lg font-semibold">{activeDay.title}</h3>{activeDay.notes&&<p className="mt-1 text-sm muted">{activeDay.notes}</p>}</div><span className="text-xs muted">{dayExercises.length} exercises</span></div>
            <div className="mb-4">
              <MuscleMap gender={(clients.find(c=>c.id===activeProgram?.client_id)?.gender||"male").toLowerCase().startsWith("f")?"female":"male"} selected={activeDay.targeted_muscles||[]} onChange={saveDayMuscles}/>
            </div>
            <form onSubmit={addExercise} className="space-y-3 rounded-xl p-4" style={{background:"var(--surface-2)"}}>
              <div className="flex items-center gap-2"><Plus size={16} style={{color:"var(--accent)"}}/><h4 className="font-semibold">Add exercise</h4></div>
              <label className="field-label">Exercise name<input className="field" required list="exercise-library" value={exerciseForm.name} onChange={e=>setExerciseForm({...exerciseForm,name:e.target.value})} placeholder="Search or type an exercise"/></label>
              <datalist id="exercise-library">{library.map(x=><option key={x.id} value={x.name}/>)}</datalist>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <label className="field-label">Sets<input className="field" type="number" min="1" max="20" value={exerciseForm.sets} onChange={e=>setExerciseForm({...exerciseForm,sets:e.target.value})}/></label>
                <label className="field-label">Reps<input className="field" value={exerciseForm.reps} onChange={e=>setExerciseForm({...exerciseForm,reps:e.target.value})} placeholder="8–12"/></label>
                <label className="field-label">Load<input className="field" value={exerciseForm.load} onChange={e=>setExerciseForm({...exerciseForm,load:e.target.value})} placeholder="e.g. 60 kg"/></label>
                <label className="field-label">Rest (sec)<input className="field" type="number" min="0" value={exerciseForm.rest} onChange={e=>setExerciseForm({...exerciseForm,rest:e.target.value})}/></label>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
              <div className="grid gap-2 sm:grid-cols-3">
                <label className="field-label">Intensity zone<select className="field" value={exerciseForm.zone} onChange={e=>{const z=e.target.value;const ranges:Record<string,[string,string]>={low:["50","65"],moderate:["65","80"],high:["80","90"],custom:[exerciseForm.minPct,exerciseForm.maxPct]};setExerciseForm({...exerciseForm,zone:z,minPct:ranges[z][0],maxPct:ranges[z][1]});}}><option value="low">Low</option><option value="moderate">Moderate</option><option value="high">High</option><option value="custom">Custom</option></select></label>
                <label className="field-label">From % 1RM<input className="field" type="number" min="1" max="100" value={exerciseForm.minPct} onChange={e=>setExerciseForm({...exerciseForm,zone:"custom",minPct:e.target.value})}/></label>
                <label className="field-label">To % 1RM<input className="field" type="number" min="1" max="100" value={exerciseForm.maxPct} onChange={e=>setExerciseForm({...exerciseForm,zone:"custom",maxPct:e.target.value})}/></label>
              </div>
                <label className="field-label">Tempo<input className="field" value={exerciseForm.tempo} onChange={e=>setExerciseForm({...exerciseForm,tempo:e.target.value})} placeholder="e.g. 3-1-1"/></label>
                <label className="field-label">Coaching notes<input className="field" value={exerciseForm.notes} onChange={e=>setExerciseForm({...exerciseForm,notes:e.target.value})} placeholder="Technique cues / RIR / intensity"/></label>
              </div>
              <button className="btn-primary flex w-full items-center justify-center gap-2" disabled={busy}><Plus size={16}/> Add exercise to day</button>
            </form>

            <div className="mt-5 space-y-3">
              {dayExercises.length===0 ? <div className="py-6 text-center text-sm muted">No exercises in this day yet.</div> : dayExercises.map((x,i)=><div key={x.id} className="rounded-xl border p-4" style={{borderColor:"var(--border)"}}>
                <div className="mb-3 flex items-center justify-between gap-2"><div className="flex min-w-0 items-center gap-3"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-semibold" style={{background:"rgba(190,255,0,.12)",color:"var(--accent)"}}>{i+1}</span><div className="min-w-0"><p className="truncate font-semibold">{x.exercise_name}</p><p className="text-xs muted">Exercise prescription · {(x.load_zone||"custom").toUpperCase()} {x.load_min_pct!=null&&x.load_max_pct!=null?"· "+x.load_min_pct+"–"+x.load_max_pct+"% 1RM":""}</p></div></div><button type="button" onClick={()=>void removeExercise(x.id)} className="rounded-lg p-2 muted hover:text-red-400" title="Remove exercise"><Trash2 size={16}/></button></div>
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <label className="field-label">Sets<input className="field" type="number" min="1" value={x.sets} onChange={e=>setItems(prev=>prev.map(y=>y.id===x.id?{...y,sets:Number(e.target.value)}:y))} onBlur={e=>void updateExercise(x.id,{sets:Number(e.target.value)})}/></label>
                  <label className="field-label">Reps<input className="field" value={x.reps} onChange={e=>setItems(prev=>prev.map(y=>y.id===x.id?{...y,reps:e.target.value}:y))} onBlur={e=>void updateExercise(x.id,{reps:e.target.value})}/></label>
                  <label className="field-label">Load<input className="field" value={x.load||""} onChange={e=>setItems(prev=>prev.map(y=>y.id===x.id?{...y,load:e.target.value}:y))} onBlur={e=>void updateExercise(x.id,{load:e.target.value||null})}/></label>
                  <label className="field-label">Rest (sec)<input className="field" type="number" min="0" value={x.rest_seconds??""} onChange={e=>setItems(prev=>prev.map(y=>y.id===x.id?{...y,rest_seconds:e.target.value?Number(e.target.value):null}:y))} onBlur={e=>void updateExercise(x.id,{rest_seconds:e.target.value?Number(e.target.value):null})}/></label>
                </div>
                <div className="mt-2 grid gap-2 sm:grid-cols-2"><label className="field-label">Tempo<input className="field" value={x.tempo||""} onChange={e=>setItems(prev=>prev.map(y=>y.id===x.id?{...y,tempo:e.target.value}:y))} onBlur={e=>void updateExercise(x.id,{tempo:e.target.value||null})}/></label><label className="field-label">Notes<input className="field" value={x.notes||""} onChange={e=>setItems(prev=>prev.map(y=>y.id===x.id?{...y,notes:e.target.value}:y))} onBlur={e=>void updateExercise(x.id,{notes:e.target.value||null})}/></label></div>
              </div>)}
            </div>
          </div>}
          </> : null}
        </section>
      </div>
      {(error || notice) && <div className="mt-5 rounded-xl border p-3 text-sm" style={{borderColor:error?"#ef4444":"var(--accent)",color:error?"#fca5a5":"var(--accent)"}}>{error || notice}</div>}
      {!activeProgram && !loading && <div className="panel mt-6 p-8 text-center"><ClipboardList className="mx-auto mb-3 muted" size={30}/><h2 className="font-semibold">Your training workspace is ready</h2><p className="mt-1 text-sm muted">Create a program to start adding training days and exercises.</p></div>}
      <p className="mt-4 text-xs muted">Changes are saved to your STRIVIQ workspace as you create or update each item.</p>
    </CoachShell>
  );
}
