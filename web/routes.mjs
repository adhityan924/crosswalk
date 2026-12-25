import {fields} from './contract.mjs'
const $=id=>document.getElementById(id)
const order=[0,3,2,1]

export function routes(data,mapping,change){
  const sources=fields.map(([label],i)=>{
    const select=document.createElement('select')
    select.setAttribute('aria-label','Map '+label)
    select.add(new Option('Choose column','-1'))
    data.headers.forEach((h,j)=>select.add(new Option(h,j)))
    select.value=String(mapping[i])
    select.onchange=()=>change(i,Number(select.value))
    select.onfocus=select.onpointerenter=()=>highlight(i)
    select.onblur=select.onpointerleave=()=>highlight(-1)
    return select
  })
  const targets=order.map(i=>{
    const label=document.createElement('div')
    label.innerHTML=`<span>${i?'123':'YMD'}</span>${fields[i][0]}`
    label.onpointerenter=()=>highlight(i)
    label.onpointerleave=()=>highlight(-1)
    return label
  })
  $('sources').replaceChildren(...sources)
  $('targets').replaceChildren(...targets)
  const wires=$('wires')
  wires.innerHTML=sources.map((_,i)=>{
    const start=30+i*60,end=30+order.indexOf(i)*60
    const d=`M0 ${start} C70 ${start} 55 ${70+20*i} 100 ${70+20*i} S140 ${end} 200 ${end}`
    return `<g><path d="${d}" class="back"/><path d="${d}" class="band"/><path d="${d}" class="stream"/>
      <circle cx="0" cy="${start}" r="5"/><circle cx="200" cy="${end}" r="5"/></g>`
  }).join('')
  function highlight(index){
    sources.forEach((el,i)=>{
      const muted=index!==-1&&index!==i
      for(const item of [el,wires.children[i],targets[order.indexOf(i)]])item.classList.toggle('muted',muted)
    })
  }
  return rejected=>{
    mapping.forEach((v,i)=>{
      const issue=v<0||mapping.indexOf(v)!==mapping.lastIndexOf(v)||rejected&&i===3
      for(const item of [sources[i],wires.children[i],targets[order.indexOf(i)]])item.classList.toggle('invalid',!!issue)
    })
  }
}
