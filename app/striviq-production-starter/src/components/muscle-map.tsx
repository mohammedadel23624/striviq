"use client";
import { useEffect, useMemo, useState } from "react";
export type MuscleMapGender = "male" | "female";
type View = "front" | "back";
const regions: Record<View, { id: string; label: string; d: string }[]> = {
 front: [
  {id:"Anterior Delts",label:"Front delts",d:"M91 91 Q104 78 118 91 L116 113 Q103 122 91 111 Z"},
  {id:"Chest",label:"Chest",d:"M88 115 Q103 105 119 115 L116 143 Q103 151 90 143 Z"},
  {id:"Biceps",label:"Biceps",d:"M72 120 Q82 113 87 126 L82 160 Q72 165 67 153 Z M121 126 Q127 113 137 120 L142 153 Q137 165 127 160 Z"},
  {id:"Forearms",label:"Forearms",d:"M65 164 Q75 159 82 166 L78 207 Q68 211 62 201 Z M127 166 Q134 159 144 164 L147 201 Q141 211 131 207 Z"},
  {id:"Abs",label:"Abs",d:"M94 147 Q103 151 112 147 L111 198 Q103 204 95 198 Z"},
  {id:"Obliques",label:"Obliques",d:"M84 150 L93 148 L94 194 L84 187 Z M113 148 L122 150 L122 187 L112 194 Z"},
  {id:"Quadriceps",label:"Quads",d:"M86 213 Q102 207 119 213 L117 276 Q103 285 88 276 Z"},
  {id:"Adductors",label:"Adductors",d:"M98 214 L106 214 L110 266 L103 278 L96 266 Z"},
  {id:"Calves",label:"Calves",d:"M88 285 Q96 280 101 287 L99 345 Q91 351 86 342 Z M106 287 Q113 280 120 285 L122 342 Q117 351 109 345 Z"},
  {id:"Hip Flexors",label:"Hip flexors",d:"M91 199 Q103 194 115 199 L116 214 L88 214 Z"}
 ],
 back: [
  {id:"Traps",label:"Traps",d:"M91 91 Q103 83 118 91 L115 119 L103 128 L92 119 Z"},
  {id:"Rear Delts",label:"Rear delts",d:"M78 105 Q86 94 96 104 L92 128 L80 130 Z M110 104 Q120 94 130 105 L128 130 L116 128 Z"},
  {id:"Triceps",label:"Triceps",d:"M72 126 Q82 117 88 131 L82 162 Q72 166 67 154 Z M119 131 Q126 117 137 126 L142 154 Q137 166 127 162 Z"},
  {id:"Forearms",label:"Forearms",d:"M65 164 Q75 159 82 166 L78 207 Q68 211 62 201 Z M127 166 Q134 159 144 164 L147 201 Q141 211 131 207 Z"},
  {id:"Lats",label:"Lats",d:"M88 125 Q103 132 118 125 L122 174 Q112 188 103 187 Q94 188 84 174 Z"},
  {id:"Erectors",label:"Spinal erectors",d:"M99 128 L107 128 L108 195 L103 202 L98 195 Z"},
  {id:"Glutes",label:"Glutes",d:"M86 198 Q103 190 120 198 L119 224 Q103 235 87 224 Z"},
  {id:"Hamstrings",label:"Hamstrings",d:"M87 229 Q102 235 119 229 L117 279 Q103 287 89 279 Z"},
  {id:"Calves",label:"Calves",d:"M88 285 Q96 280 101 287 L99 345 Q91 351 86 342 Z M106 287 Q113 280 120 285 L122 342 Q117 351 109 345 Z"}
 ]
};
export function MuscleMap({gender="male",selected=[],onChange,readOnly=false}:{gender?:MuscleMapGender;selected?:string[];onChange?:(muscles:string[])=>void;readOnly?:boolean}) {
 const [view,setView]=useState<View>("front");
 const [localGender,setLocalGender]=useState<MuscleMapGender>(gender);
 useEffect(()=>setLocalGender(gender),[gender]);
 const active=useMemo(()=>new Set(selected),[selected]);
 const toggle=(id:string)=>{if(readOnly||!onChange)return;onChange(active.has(id)?selected.filter(x=>x!==id):[...selected,id]);};
 const body=localGender==="female"?"M103 26 C91 26 86 36 88 48 L89 67 C81 74 78 85 79 99 L75 121 L65 155 L72 211 L84 218 L86 278 L88 347 L99 347 L103 291 L107 347 L119 347 L121 278 L123 218 L135 211 L141 155 L131 121 L127 99 C128 85 125 74 117 67 L118 48 C120 36 115 26 103 26 Z":"M103 26 C90 26 85 36 87 49 L88 68 C78 74 75 87 76 102 L65 122 L62 156 L68 211 L82 217 L85 278 L87 347 L99 347 L103 291 L107 347 L119 347 L121 278 L124 217 L138 211 L144 156 L141 122 L130 102 C131 87 128 74 118 68 L119 49 C121 36 116 26 103 26 Z";
 const all=regions.front.concat(regions.back).filter((r,i,a)=>a.findIndex(x=>x.id===r.id)===i);
 return <section className="rounded-2xl border p-4" style={{borderColor:"#343a40",background:"#171a1f",color:"#f3f4f6"}}>
  <div className="mb-3 flex flex-wrap items-center justify-between gap-2"><div><p className="text-sm font-semibold">Muscle map</p><p className="text-xs muted">Select the muscles trained in this session</p></div>
   <div className="flex gap-1 rounded-lg p-1" style={{background:"var(--surface-2)"}}>{(["male","female"] as const).map(g=><button key={g} type="button" onClick={()=>setLocalGender(g)} className="rounded-md px-2.5 py-1.5 text-xs capitalize" style={{background:localGender===g?"var(--accent)":"transparent",color:localGender===g?"#111":"var(--foreground)"}}>{g}</button>)}</div>
  </div>
  <div className="mb-3 flex gap-2">{(["front","back"] as View[]).map(v=><button key={v} type="button" onClick={()=>setView(v)} className="rounded-lg border px-3 py-1.5 text-xs capitalize" style={{borderColor:view===v?"var(--accent)":"var(--border)",color:view===v?"var(--accent)":"var(--foreground)"}}>{v} view</button>)}</div>
  <div className="grid items-center gap-3 sm:grid-cols-[190px_1fr]">
   <div className="mx-auto w-full max-w-[300px] rounded-xl p-2" style={{background:"#20252b"}}>
    <svg viewBox="0 0 206 365" role="img" aria-label={localGender+" "+view+" muscle map"} className="w-full">
     <path d={body} fill="#aeb5bd" opacity=".96" stroke="#e5e7eb" strokeWidth="2.4" strokeLinejoin="round"/><ellipse cx="103" cy="17" rx={localGender==="female"?11:12} ry="14" fill="#aeb5bd" opacity=".96" stroke="#e5e7eb" strokeWidth="1.8"/>
     <g pointerEvents="none" fill="none" stroke="#59616b" strokeWidth="1.15" strokeLinecap="round" strokeLinejoin="round" opacity=".95">
      {view==="front" ? <>
       <path d="M91 91 Q82 96 78 111 M115 91 Q124 96 128 111 M88 115 Q103 124 118 115 M90 143 Q103 149 116 143"/>
       <path d="M103 119 L103 146 M94 151 Q103 154 112 151 M94 163 Q103 166 112 163 M94 176 Q103 179 112 176 M95 189 Q103 192 111 189"/>
       <path d="M91 149 Q86 163 88 181 M115 149 Q120 163 118 181 M88 199 Q103 205 118 199"/>
       <path d="M88 215 Q95 225 95 246 Q94 263 89 277 M118 215 Q111 225 111 246 Q112 263 117 277"/>
       <path d="M99 218 Q96 239 100 260 M107 218 Q110 239 106 260 M92 283 Q97 292 97 316 M114 283 Q109 292 109 316"/>
       <path d="M77 126 Q82 137 78 151 M129 126 Q124 137 128 151 M68 165 Q73 180 70 197 M138 165 Q133 180 136 197"/>
      </> : <>
       <path d="M91 92 Q103 104 115 92 M91 103 Q83 116 86 132 M115 103 Q123 116 120 132"/>
       <path d="M88 126 Q103 138 118 126 M86 139 Q94 151 94 171 M120 139 Q112 151 112 171"/>
       <path d="M99 128 L99 194 M107 128 L107 194 M91 179 Q103 188 115 179"/>
       <path d="M87 187 Q82 201 89 214 Q103 223 117 214 Q124 201 119 187"/>
       <path d="M90 220 Q84 237 89 260 M116 220 Q122 237 117 260 M93 263 Q103 270 113 263"/>
       <path d="M96 276 Q91 294 95 317 M110 276 Q115 294 111 317 M88 286 Q84 304 89 324 M118 286 Q122 304 117 324"/>
       <path d="M76 128 Q81 140 78 154 M130 128 Q125 140 128 154 M68 166 Q73 181 70 198 M138 166 Q133 181 136 198"/>
      </>}
     </g>
     <path d="M88 68 Q103 77 118 68 M86 212 Q103 220 120 212" fill="none" stroke="#4b5563" strokeWidth="1.6" opacity=".9"/>
     {regions[view].map(r=><path key={r.id} d={r.d} onClick={()=>toggle(r.id)} role="button" aria-label={"Toggle "+r.label} tabIndex={readOnly?-1:0} onKeyDown={e=>{if(e.key==="Enter"||e.key===" ")toggle(r.id);}} fill={active.has(r.id)?"#22c55e":"#d1d5db"} fillOpacity={active.has(r.id)?1:.98} stroke={active.has(r.id)?"#bbf7d0":"#4b5563"} strokeWidth="1.6" className={readOnly?"":"cursor-pointer transition-opacity hover:opacity-90"}/>)}
    </svg>
   </div>
   <div className="min-w-0"><p className="mb-2 text-xs muted">{readOnly?"Muscles targeted":"Tap a muscle on the diagram or choose it below."}</p><div className="flex flex-wrap gap-2">
    {all.map(r=><button key={r.id} type="button" disabled={readOnly} onClick={()=>toggle(r.id)} className="rounded-full border px-2.5 py-1.5 text-xs" style={{borderColor:active.has(r.id)?"#22c55e":"#4b5563",background:active.has(r.id)?"rgba(34,197,94,.16)":"#20252b",color:active.has(r.id)?"#86efac":"#d1d5db"}}>{r.label}</button>)}
   </div><p className="mt-3 text-xs muted">{selected.length+" muscle groups selected"}</p></div>
  </div>
 </section>;
}
