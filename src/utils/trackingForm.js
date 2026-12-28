import {fromKg,toKg} from './units.js'
export const numericOrNull=value=>value===''?null:Number(value)
// Reuse a key for an uncertain retry of the exact request; clear after acknowledgement
// so deliberately recording the same food again creates a separate entry.
export function createRequestKeyState(generate=()=>crypto.randomUUID()){
  let pending=null
  return {
    get(body){
      const serialized=JSON.stringify(body)
      if(pending?.serialized!==serialized)pending={serialized,id:generate()}
      return pending.id
    },
    clear(){pending=null},
  }
}
export function canonicalWeight(row,displayValue,units){
  return row&&String(fromKg(row.weightKg,units))===String(displayValue)?row.weightKg:toKg(displayValue,units)
}
