import {useEffect,useState} from 'react'
let installPrompt=null
window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();installPrompt=event})
window.addEventListener('appinstalled',()=>{installPrompt=null})
export function InstallApp(){
  const [prompt,setPrompt]=useState(()=>installPrompt),[installed,setInstalled]=useState(()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true)
  useEffect(()=>{
    function ready(event){event.preventDefault();setPrompt(event)}
    function done(){setInstalled(true);setPrompt(null)}
    window.addEventListener('beforeinstallprompt',ready);window.addEventListener('appinstalled',done)
    return()=>{window.removeEventListener('beforeinstallprompt',ready);window.removeEventListener('appinstalled',done)}
  },[])
  if(installed)return <section className="card"><h2>Installed app</h2><p>Yes Gym needs an internet connection for your private records.</p></section>
  return <section className="card form-stack"><h2>Install Yes Gym</h2><p>Open the app from your home screen when your browser supports installation. Private records require an internet connection.</p>
    {prompt?<button type="button" className="button button-primary" onClick={async()=>{const current=prompt;installPrompt=null;setPrompt(null);try{await current.prompt();await current.userChoice}catch{/* browser controls availability */}}}>Install app</button>:<p className="muted">On iPhone, open in Safari, tap Share and choose Add to Home Screen if available. On desktop or another browser, look for an install option in its menu.</p>}
  </section>
}
