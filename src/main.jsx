import {StrictMode} from 'react'
import {createRoot} from 'react-dom/client'
import App from './App'
import './styles/global.css'
createRoot(document.getElementById('root')).render(<StrictMode><App/></StrictMode>)

// Build only: local development never installs a stale service worker.
if(import.meta.env.PROD&&'serviceWorker' in navigator&&window.isSecureContext){
  window.addEventListener('load',()=>{navigator.serviceWorker.register('/sw.js',{scope:'/',updateViaCache:'none'}).catch(()=>{})},{once:true})
}
