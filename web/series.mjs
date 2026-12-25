const day=86400000
export function series(items){
  const valid=items.filter(r=>!r.errors.length).map(r=>({
    time:Date.parse(r.values[0]+'T00:00:00Z'),value:Number(r.values[3]),index:r.index
  })).sort((a,b)=>a.time-b.time)
  let sum=0
  valid.forEach((r,i)=>{
    sum+=r.value
    if(i>=7)sum-=valid[i-7].value
    if(i>=6&&r.time-valid[i-6].time===6*day)r.avg=sum/7
  })
  return valid
}
