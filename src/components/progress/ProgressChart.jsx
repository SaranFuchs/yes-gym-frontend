import {useEffect,useRef,useState} from 'react'
import {calendarX,seriesPath} from './chartMath'
import styles from './ProgressChart.module.css'
const rangeOptions=[['7d','Last 7 days'],['30d','Last 30 days'],['90d','Last 90 days'],['1y','Last year'],['all','All time']]
export function RangeSelect({value,onChange}){return <label>Date range<select value={value} onChange={e=>onChange(e.target.value)}>{rangeOptions.map(([v,l])=><option key={v} value={v}>{l}</option>)}</select></label>}
export function ProgressChart({points,start,end,series,unit,label,selected,onSelect,format=v=>String(Math.round(v*10)/10)}){
  const ref=useRef(null),[width,setWidth]=useState(340)
  useEffect(()=>{
    const node=ref.current
    if(!node)return
    const observer=new ResizeObserver(([entry])=>setWidth(Math.max(220,Math.floor(entry.contentRect.width))))
    observer.observe(node);return()=>observer.disconnect()
  },[])
  const height=248,left=55,right=16,top=14,bottom=35
  let min=Infinity,max=-Infinity
  for(const p of points)for(const s of series){const value=s.value(p);if(value!=null&&Number.isFinite(value)){min=Math.min(min,value);max=Math.max(max,value)}}
  const empty=min===Infinity
  const margin=Math.max((max-min)*.1,Math.abs(max)*.02,.2)
  if(!empty){min=Math.max(0,min-margin);max+=margin;if(max===min)max=min+1}
  const date=p=>p.date??p.completionDate
  const x=p=>left+calendarX(date(p),start,end)*(width-left-right)
  const y=v=>top+(max-v)/(max-min)*(height-top-bottom)
  const index=points.indexOf(selected)
  return <div ref={ref} className={styles.chart}>
    <ul className={styles.legend}>{series.map(s=><li key={s.name}><span aria-hidden="true" className={styles.swatch} style={{'--swatch-color':s.color}} data-dashed={Boolean(s.dashed)} data-markers-only={Boolean(s.markersOnly)} data-markers={s.markers!==false||Boolean(s.step)} data-hollow={Boolean(s.hollow)}/>{s.name}</li>)}</ul>
    {empty?<div className={styles.empty}>No recorded values in this range.</div>:<svg width="100%" height={height} viewBox={'0 0 '+width+' '+height} role="img" aria-label={label+' in '+unit+'. Use the point selector or data table below to inspect individual values.'}>
      {Array.from({length:5},(_,i)=>{const v=min+(max-min)*i/4,py=y(v);return <g key={i}><line x1={left} x2={width-right} y1={py} y2={py} stroke="#ddd"/><text x={left-6} y={py+4} textAnchor="end">{format(v)}</text></g>})}
      <text x={left} y={height-8} textAnchor="start">{start}</text>
      {end!==start&&<text x={width-right} y={height-8} textAnchor="end">{end}</text>}
      {index>=0&&<line x1={x(selected)} x2={x(selected)} y1={top} y2={height-bottom} stroke="#888" strokeDasharray="3 3"/>}
      {series.map(s=><g key={s.name}>
        {!s.markersOnly&&<path d={seriesPath(points,s.value,x,y,{step:s.step,breakGaps:s.breakGaps,date})} fill="none" stroke={s.color} strokeWidth="2.2" strokeDasharray={s.dashed?'6 4':undefined}/>}
        {(s.markers!==false||s.step)&&points.map((p,i)=>{const v=s.value(p);return v==null||(s.markers===false&&s.step&&i>0&&s.value(points[i-1])===v)?null:<circle key={i} cx={x(p)} cy={y(v)} r={selected===p?5:3} fill={s.hollow?'white':s.color} stroke={s.color} strokeWidth="1.8"/>})}
      </g>)}
      {onSelect&&<rect x={left} y={top} width={width-left-right} height={height-top-bottom} fill="transparent" onClick={event=>{
        const box=event.currentTarget.ownerSVGElement.getBoundingClientRect(),px=(event.clientX-box.left)*width/box.width
        let closest=null,distance=Infinity
        for(const p of points){if(!series.some(s=>s.value(p)!=null))continue;const d=Math.abs(x(p)-px);if(d<distance){closest=p;distance=d}}
        if(closest)onSelect(closest)
      }}/>}
    </svg>}
    <p className="muted">{unit} · {start} to {end}</p>
  </div>
}
export function PointSelect({points,value,onChange,label,describe,keyOf=p=>p.date??p.sessionId}){
  if(!points.length)return null
  return <label>{label}<select value={value?keyOf(value):''} onChange={e=>onChange(points.find(p=>keyOf(p)===e.target.value)??null)}><option value="">Choose a point</option>{points.map(p=><option key={keyOf(p)} value={keyOf(p)}>{describe(p)}</option>)}</select></label>
}
export function DataTable({columns,rows}){
  const [page,setPage]=useState(0),size=20,last=Math.max(0,Math.ceil(rows.length/size)-1),current=Math.min(last,page)
  return <details className={styles.details}><summary>View data table ({rows.length})</summary>
    <div className={styles.tableWrap}><table><thead><tr>{columns.map(c=><th scope="col" key={c.name}>{c.name}</th>)}</tr></thead><tbody>{rows.slice(current*size,current*size+size).map((r,i)=><tr key={i}>{columns.map(c=><td key={c.name}>{c.value(r)}</td>)}</tr>)}</tbody></table></div>
    {!rows.length&&<p>No data.</p>}
    {last>0&&<div className="profile-actions"><button type="button" className="button button-secondary" disabled={!current} onClick={()=>setPage(current-1)}>Previous</button><span>Page {current+1} of {last+1}</span><button type="button" className="button button-secondary" disabled={current===last} onClick={()=>setPage(current+1)}>Next</button></div>}
  </details>
}
