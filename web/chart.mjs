import {series} from './series.mjs'
const $=id=>document.getElementById(id)
const fmt=n=>n.toLocaleString('en-US')
const day=86400000
const label=(r,short=false)=>new Date(r.time).toLocaleDateString('en-US',{month:'short',day:'numeric',year:short?undefined:'numeric',timeZone:'UTC'})
const tick=n=>n>=1e6?n.toExponential(1):n>=1000?+(n/1000).toFixed(1)+'k':n
const range=$('scrub')
let readings=[],span=0,focusRow

export function chart(report,go){
  focusRow=go
  readings=series(report?.items||[])
  const empty=!readings.length
  document.querySelector('.city').hidden=empty
  for(const id of ['period','legend','graph'])$(id).hidden=empty
  $('empty').hidden=!empty
  if(empty){
    $('rides').textContent=report?'0':'Unavailable'
    $('empty').querySelector('h2').textContent=report?'No days passed validation':'Finish the mapping'
    $('empty').querySelector('p').textContent=report?'Review the flagged rows below. Check that casual rides plus members equal the total.':'Choose a distinct column for each reporting field to see the trend.'
    return
  }
  draw()
}

function draw(){
  const end=readings.at(-1).time
  const rows=span?readings.filter(r=>r.time>end-span*day):readings
  $('rides').textContent=fmt(rows.reduce((s,r)=>s+BigInt(r.value),0n))
  for(const b of $('period').children)b.setAttribute('aria-pressed',Number(b.dataset.n)===span)
  const max=Math.max(...rows.map(r=>Math.max(r.value,r.avg||0)),1)
  const unit=10**Math.floor(Math.log10(max))
  const ceiling=Math.ceil(max/unit*2)*unit/2
  const width=end-rows[0].time
  const x=r=>width?1100*(r.time-rows[0].time)/width:550
  const y=v=>200-190*v/ceiling
  let line='',fill='',mean='',dots=''
  const coord=(r,v)=>x(r).toFixed(2)+' '+y(v).toFixed(2)
  rows.forEach((r,i)=>{
    const start=!i||r.time-rows[i-1].time!==day
    const last=!rows[i+1]||rows[i+1].time-r.time!==day
    line+=(start?'M':'L')+coord(r,r.value)
    fill+=(start?'M'+coord(r,0):'')+'L'+coord(r,r.value)+(last?'L'+coord(r,0)+'Z':'')
    if(start&&last)dots+='M'+coord(r,r.value)+'h.1'
    if(r.avg!=null)mean+=(rows[i-1]?.avg==null||start?'M':'L')+coord(r,r.avg)
  })
  $('legend').lastChild.hidden=!mean.includes('L')
  $('trend').innerHTML=`<defs><linearGradient id="wash" x1="0" y1="0" x2="0" y2="1">
    <stop stop-color="#4370ff" stop-opacity=".65"/><stop offset="1" stop-color="#8bb5ff" stop-opacity=".09"/></linearGradient></defs>
    <path d="M0 10H1100M0 105H1100M0 200H1100" stroke="#bdc9df" stroke-dasharray="3 4"/>
    <path fill="url(#wash)" d="${fill}"/>
    <g stroke-linejoin="round" fill="none" stroke-linecap="round">
      <path d="${line}" stroke="#6b94f9" stroke-width="1.4" vector-effect="non-scaling-stroke"/>
      <path d="${mean}" stroke="#1948e9" stroke-width="2.8" vector-effect="non-scaling-stroke"/>
      <path d="${dots}" stroke="#1948e9" stroke-width="6" vector-effect="non-scaling-stroke"/>
    </g>`
  $('axis').innerHTML=[ceiling,ceiling/2,0].map(n=>`<span>${tick(n)}</span>`).join('')
  const steps=Math.min(6,Math.round(width/day))
  $('dates').replaceChildren(...Array.from({length:steps+1},(_,i)=>{
    const time=steps?rows[0].time+Math.round(i*width/day/steps)*day:end
    const el=document.createElement('span')
    el.textContent=label({time},span>0&&i!==0&&i!==steps)
    el.style.left=(steps?i*100/steps:50)+'%'
    if(i===0||i===steps||i===steps/2)el.className='major'
    return el
  }))
  range.max=rows.length-1
  function pick(i){
    const r=rows[i]
    range.value=i
    const pos=x(r)/11,height=y(r.value)/2
    document.querySelector('.city').style.setProperty('--x',15+.7*pos+'%')
    $('hair').style.left=pos+'%'
    $('hair').firstChild.style.top=height+'%'
    const note=$('point')
    note.style.left=`clamp(76px, ${pos}%, 100% - 76px)`
    note.style.top=height>52?'10%':'60%'
    note.innerHTML=`<span>${label(r)}</span> <b>${fmt(r.value)} rides</b>`
    range.setAttribute('aria-valuetext',label(r)+', '+fmt(r.value)+' rides')
    note.onclick=()=>focusRow(r.index)
  }
  function pointer(e){
    const rect=range.getBoundingClientRect()
    const date=rows[0].time+width*(e.clientX-rect.left)/rect.width
    let lo=0,hi=rows.length-1
    while(lo<hi){
      const mid=(lo+hi)>>1
      if(rows[mid].time<date)lo=mid+1
      else hi=mid
    }
    pick(lo&&date-rows[lo-1].time<rows[lo].time-date?lo-1:lo)
  }
  range.onpointerdown=e=>{
    e.preventDefault()
    range.focus({preventScroll:true})
    range.setPointerCapture(e.pointerId)
    pointer(e)
  }
  range.onpointermove=e=>{if(e.buttons===1)pointer(e)}
  range.oninput=()=>pick(+range.value)
  range.onkeydown=e=>{if(e.key==='Enter')$('point').click()}
  pick(rows.reduce((best,r,i)=>r.value>rows[best].value?i:best,0))
}
for(const b of $('period').children)b.onclick=()=>{span=Number(b.dataset.n);draw()}
