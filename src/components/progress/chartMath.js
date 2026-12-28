export const calendarX=(date,start,end)=>{
  const span=Date.parse(end)-Date.parse(start)
  return span?Math.max(0,Math.min(1,(Date.parse(date)-Date.parse(start))/span)):.5
}
export function seriesPath(points,value,x,y,{step=false,breakGaps=false,date=p=>p.date??p.completionDate}={}){
  let path='',previous=null
  for(const point of points){
    const v=value(point)
    if(v==null||!Number.isFinite(v)){if(step&&previous)path+=' H'+x(point);previous=null;continue}
    const px=x(point),py=y(v)
    const gap=breakGaps&&previous&&Date.parse(date(point))-Date.parse(date(previous.point))>86400000
    if(!previous||gap)path+=' M'+px+' '+py
    else path+=step?' H'+px+' V'+py:' L'+px+' '+py
    previous={point}
  }
  return path.trim()
}
