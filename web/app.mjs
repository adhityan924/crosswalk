import {routes} from './routes.mjs'
import {chart} from './chart.mjs'
import {parse,suggest,validate,csv} from './contract.mjs'
const $=id=>document.getElementById(id)
const text=(id,value)=>$(id).textContent=value
const fmt=n=>n.toLocaleString('en-US')
let markRoutes,selected,data,report,page=0,issues=false,mapping=[],loadId=0
function error(message){
  $('error').hidden=!message
  text('error',message)
}
function inspect(){
  const list=report?.items.filter(r=>!issues||r.errors.length)||[]
  const first=page*8
  $('rows').replaceChildren(...list.slice(first,first+8).map(row=>{
    const tr=document.createElement('tr')
    for(const v of [row.index,...row.values,row.errors.join(' · ')||'Accepted']){
      const td=document.createElement('td')
      td.textContent=v
      tr.append(td)
    }
    tr.classList.toggle('issue',!!row.errors.length)
    if(row.index===selected)tr.classList.add('selected')
    return tr
  }))
  text('range',list.length?`${fmt(first+1)} to ${fmt(Math.min(first+8,list.length))} of ${fmt(list.length)} records`:report?'No records need review.':'Resolve the mapping to inspect records.')
  $('prev').disabled=!page
  $('next').disabled=first+8>=list.length
  $('issues').setAttribute('aria-pressed',String(issues))
}
function refresh(){
  page=0
  issues=false
  error('')
  selected=null
  report=null
  try{report=validate(data,mapping)}catch(e){error(e.message)}
  const good=report?report.items.length-report.rejected:0
  const ratio=good/data.rows.length
  text('accepted',report?fmt(good):'—')
  text('rejects',report?fmt(report.rejected):'—')
  text('state',!report?'Mapping incomplete':(ratio===1?'100':Math.floor(ratio*1000)/10)+'% passed')
  $('state').className=ratio===1?'ok':'attention'
  markRoutes(report?.items.some(r=>r.errors.includes('Counts do not balance')))
  chart(report,index=>{
    selected=index
    issues=false
    page=Math.floor((index-1)/8)
    inspect()
    $('preview').focus({preventScroll:true})
    $('rows').querySelector('.selected').scrollIntoView({block:'center',inline:'nearest'})
  })
  $('export').disabled=!good
  $('report').disabled=$('issues').disabled=!report?.rejected
  text('mapped',!report?'Check column choices':report.rejected?fmt(report.rejected)+' for review':'4 / 4 linked')
  $('mapped').classList.toggle('attention',!report||!!report.rejected)
  inspect()
}
function draw(){
  markRoutes=routes(data,mapping,(i,value)=>{
    mapping[i]=value
    refresh()
  })
  refresh()
}
async function load(file){
  const ticket=++loadId
  try{
    if(file&&file.size>2000000)throw Error('The selected file exceeds 2 MB.')
    const raw=file?await file.text():await fetch('day.csv').then(r=>{
      if(!r.ok)throw Error('Example unavailable.')
      return r.text()
    })
    if(ticket!==loadId)return
    const incoming=parse(raw)
    data=incoming
    text('name',file?file.name:'day.csv')
    text('size',`${fmt(data.rows.length)} rows · ${data.headers.length} columns`)
    $('drift').hidden=!!file
    mapping=suggest(data.headers)
    draw()
  }catch(e){if(ticket===loadId)error(e.message+(data?' Still showing the previous file.':''))}
}
function download(rejected){
  if(!report)return
  const link=document.createElement('a')
  link.href=URL.createObjectURL(new Blob([csv(report.items,rejected)],{type:'text/csv;charset=utf-8'}))
  link.download=rejected?'review.csv':'ridership.csv'
  link.click()
  setTimeout(()=>URL.revokeObjectURL(link.href),1000)
}
$('match').onclick=()=>{if(data){mapping=suggest(data.headers);draw()}}
$('drift').onclick=()=>{if(data){mapping=suggest(data.headers);mapping[3]=0;draw()}}
$('sample').onclick=()=>load()
$('open').onclick=()=>$('file').click()
$('file').onchange=e=>{if(e.target.files[0])load(e.target.files[0]);e.target.value=''}
$('export').onclick=()=>download(false)
$('report').onclick=()=>download(true)
$('issues').onclick=()=>{issues=!issues;page=0;inspect()}
$('prev').onclick=()=>{page--;inspect()}
$('next').onclick=()=>{page++;inspect()}
$('guide').onclick=()=>document.querySelector('dialog').showModal()
$('close').onclick=()=>document.querySelector('dialog').close()
for(const id of ['prev','next','export','report','issues'])$(id).disabled=true
load()
