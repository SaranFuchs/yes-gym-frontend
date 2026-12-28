import {writeFileSync} from 'node:fs'
import {parseArgs} from 'node:util'
const {values}=parseArgs({options:{backend:{type:'string'},environment:{type:'string'}},strict:true})
const backend=new URL(values.backend??'')
if(backend.protocol!=='https:'||backend.origin!==values.backend||backend.username||backend.password||!['test','production'].includes(values.environment))throw new Error('Supply the exact HTTPS backend origin and test or production environment.')
const config={
  framework:'vite',installCommand:'npm ci',buildCommand:'node scripts/vercel-build.js',outputDirectory:'dist',
  rewrites:[
    {source:'/api/v1/:path*',destination:backend.origin+'/api/v1/:path*'},
    {source:'/(.*)',destination:'/index.html'}
  ],
  headers:[
    {source:'/(.*)',headers:[{key:'X-Content-Type-Options',value:'nosniff'},{key:'Referrer-Policy',value:'no-referrer'},{key:'X-Frame-Options',value:'DENY'},{key:'Content-Security-Policy',value:"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; connect-src 'self'; worker-src 'self'; manifest-src 'self'; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'"}]},
    {source:'/sw.js',headers:[{key:'Cache-Control',value:'no-cache'}]},
    {source:'/manifest.webmanifest',headers:[{key:'Cache-Control',value:'no-cache'},{key:'Content-Type',value:'application/manifest+json'}]},
  ]
}
writeFileSync('vercel.json',JSON.stringify(config,null,2)+'\n',{flag:'wx'})
console.log('Generated vercel.json for the selected '+values.environment+' backend. Review and deploy only to the matching frontend project.')
