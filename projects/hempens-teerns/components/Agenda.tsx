'use client'
import {useState} from 'react'
import {CalendarDays,ChevronLeft,ChevronRight,List} from 'lucide-react'
import {displayDate,site} from '@/lib/site'
import type {Item} from '@/lib/types'
import {Cards} from './Cards'

export function Month({start,date,dates,choose,booking=false}:{start:string;date:string;dates:string[];choose:(s:string)=>void;booking?:boolean}){
 const [month,set]=useState((date||dates[0]||start).slice(0,7))
 const first=month+'-01',base=new Date(first+'T00:00Z')
 const offset=(base.getUTCDay()+6)%7
 function move(n:number){base.setUTCMonth(base.getUTCMonth()+n);set(base.toISOString().slice(0,7));choose('')}
 const count=new Date(Date.UTC(base.getUTCFullYear(),base.getUTCMonth()+1,0)).getUTCDate()
 return <div className="calendar"><div className="row">
 <button disabled={month<=start.slice(0,7)} aria-label="Vorige maand" onClick={()=>move(-1)}><ChevronLeft/></button>
 <strong aria-live="polite">{displayDate(first,{month:'long',year:'numeric'})}</strong>
 <button aria-label="Volgende maand" onClick={()=>move(1)}><ChevronRight/></button></div>
 <div className="days" key={month}>{['ma','di','wo','do','vr','za','zo'].map(d=><span key={d}>{d}</span>)}
 {Array.from({length:count},(_,i)=>{
 const iso=month+'-'+String(i+1).padStart(2,'0'),amount=dates.filter(d=>d===iso).length
 return <button key={iso} style={!i?{gridColumn:offset+1}:undefined} disabled={iso<start||(!booking&&!amount)} aria-pressed={date===iso} aria-label={displayDate(iso)+(amount?', '+amount+(booking?' bezette uren':' activiteiten'):'')} onClick={()=>choose(iso)}>{i+1}{amount>0&&<b aria-hidden/>}</button>})}</div>
 <small>{booking?'Een stip geeft aan dat er uren bezet zijn. Kies een dag voor de tijden.':'Kies een dag met een stip voor de activiteiten.'}</small></div>
}

export function Categories({items,select,value}:{items:Item[];select:(s:string)=>void;value:string}){
 return <label>Categorie<select value={value} onChange={e=>select(e.target.value)}><option value="">Alle categorieën</option>{[...new Set(items.map(x=>x.category).filter(Boolean))].map(x=><option key={x}>{x}</option>)}</select></label>
}
export function Agenda({items,start}:{items:Item[];start:string}){
 const [cat,filter]=useState(''),[date,choose]=useState(''),[calendar,toggle]=useState(false)
 const matches=items.filter(x=>!cat||x.category===cat),visible=matches.filter(x=>!date||x.date===date)
 return <><div className="filters"><Categories items={items} select={s=>{filter(s);choose('')}} value={cat}/>
 {!calendar&&<label>Datum<input type="date" min={start} value={date} onChange={e=>choose(e.target.value)}/></label>}
 <div className="tabs">{['Lijst','Kalender'].map((name,i)=><button key={name} onClick={()=>toggle(!!i)} aria-pressed={calendar===!!i}>{i?<CalendarDays/>:<List/>}{name}</button>)}</div></div>
 {calendar&&<Month key={cat} start={start} date={date} dates={matches.map(x=>x.date)} choose={choose}/>}
 <div className="row result"><strong aria-live="polite">{visible.length===1?'1 activiteit':visible.length+' activiteiten'} {date&&'op '+displayDate(date)}</strong>
 {(date||cat)&&<button className="textlink" onClick={()=>{choose('');filter('')}}>Wis filters</button>}</div>
 {visible.length?<Cards items={visible}/>:<p>Geen activiteiten gevonden. Probeer een andere dag of categorie.</p>}
 {site.modules.submissions&&<div className="call"><a className="btn" href="/contact?type=activiteit">Activiteit aanmelden</a></div>}</>
}
