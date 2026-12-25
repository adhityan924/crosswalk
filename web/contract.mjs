export const fields=[
  ['Service date','date','dteday','service_date','day','trip_date'],
  ['Casual riders','casual','casual_riders','guest','unregistered'],
  ['Members','registered','members','member_riders','subscribers'],
  ['Total rides','total','cnt','total_rides','rides','trips']
]

export function parse(text){
  if(text.length>2000000)throw Error('Use a file smaller than 2 MB.')
  text=text.replace(/^\uFEFF/,'')
  const records=[]
  let row=[],cell='',quoted=false,closed=false
  for(let i=0;i<=text.length;i++){
    const c=text[i]
    if(quoted){
      if(c==='"'){
        if(text[i+1]==='"'){cell+='"';i++}
        else{quoted=false;closed=true}
      }else if(c===undefined)throw Error('Unclosed quote in record '+(records.length+1))
      else cell+=c
    }else if(c===','||c==='\n'||c==='\r'||c===undefined){
      row.push(cell.trim())
      cell=''
      closed=false
      if(row.length>100)throw Error('Use at most 100 columns.')
      if(c!==','){
        if(c==='\r'&&text[i+1]==='\n')i++
        if(row.length>1||row[0]!=='')records.push(row)
        row=[]
        if(records.length>20001)throw Error('Use at most 20,000 records.')
      }
    }else if(closed)throw Error('Unexpected text after a closing quote.')
    else if(c==='"'){
      if(cell)throw Error('Unexpected quote inside an unquoted field.')
      quoted=true
    }else cell+=c
  }
  if(records.length<2)throw Error('Include one header row and at least one record.')
  const [headers,...rows]=records
  if(headers.some(s=>!s||s.length>120)||new Set(headers).size!==headers.length)throw Error('Column names must be unique, nonempty and at most 120 characters.')
  return {headers,rows}
}

export function suggest(headers){
  return fields.map(([, ...aliases])=>{
    const matches=headers.map((h,i)=>aliases.includes(h.toLowerCase().replace(/[ -]+/g,'_'))?i:-1).filter(i=>i>=0)
    return matches.length===1?matches[0]:-1
  })
}
function validDate(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s))return false
  const d=new Date(s+'T00:00:00Z')
  return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s
}
const integer=s=>/^(0|[1-9]\d*)$/.test(s)&&Number.isSafeInteger(Number(s))
export function validate({headers,rows},mapping){
  if(mapping.length!==4||mapping.some(i=>!Number.isInteger(i)||i<0||i>=headers.length))throw Error('Map all four fields before validating.')
  if(new Set(mapping).size!==4)throw Error('Use a different source column for each destination.')
  const dates=new Map()
  for(const row of rows)if(row.length===headers.length){
    const d=row[mapping[0]]
    dates.set(d,(dates.get(d)||0)+1)
  }
  let rides=0n
  const items=rows.map((raw,i)=>{
    const values=mapping.map(j=>raw[j]??'')
    const [date,casual,members,total]=values
    const errors=[]
    if(raw.length!==headers.length)errors.push('Wrong column count')
    else{
      if(!validDate(date))errors.push('Invalid date')
      else if(dates.get(date)>1)errors.push('Duplicate day')
      values.slice(1).forEach((v,k)=>{if(!integer(v))errors.push('Invalid '+fields[k+1][0].toLowerCase())})
      if(values.slice(1).every(integer)&&Number(casual)+Number(members)!==Number(total))errors.push('Counts do not balance')
    }
    if(!errors.length)rides+=BigInt(total)
    return {index:i+1,values,errors}
  })
  return {items,rides,rejected:items.filter(r=>r.errors.length).length}
}
export function csv(items,rejected){
  const header=['date','casual','registered','total']
  if(rejected)header.push('source_record','issues')
  const rows=items.filter(r=>Boolean(r.errors.length)===rejected).map(r=>rejected?[...r.values,r.index,r.errors.join(' | ')]:r.values)
  function quote(s){
    s=String(s)
    if(/^[=+@-]/.test(s))s="'"+s
    return '"'+s.replaceAll('"','""')+'"'
  }
  return [header,...rows].map(row=>row.map(quote).join(',')).join('\r\n')+'\r\n'
}
