export function returnPath(value){
  if(typeof value!=='string'||!value.startsWith('/')||value.startsWith('//')||value.includes('\\')||[...value].some(c=>c.charCodeAt(0)<32))return '/dashboard'
  try{
    const parsed=new URL(value,'https://yesgym.invalid')
    if(parsed.origin!=='https://yesgym.invalid'||!/^\/(dashboard|workout|nutrition|bodyweight|settings|onboarding)(?:\/|$)/.test(parsed.pathname))return '/dashboard'
    if([...parsed.searchParams.keys()].some(k=>/token|password|credential/i.test(k)))return '/dashboard'
    return parsed.pathname+parsed.search
  }catch{return '/dashboard'}
}
