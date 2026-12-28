export const toKg=(value,units)=>units==='imperial'?Math.round(Number(value)*.45359237*1000)/1000:Number(value)
export const fromKg=(value,units)=>value===null||value===undefined?'':units==='imperial'?Math.round(value/.45359237*1000)/1000:value
export const toCm=(value,units)=>units==='imperial'?Math.round(Number(value)*2.54*100)/100:Number(value)
export const fromCm=(value,units)=>value===null||value===undefined?'':units==='imperial'?Math.round(value/2.54*100)/100:value
export const loadUnit=units=>units==='imperial'?'lb':'kg'
