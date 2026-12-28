import {spawnSync} from 'node:child_process'
if(process.env.VERCEL_ENV==='preview'){
  console.error('Preview deployments are blocked. Use a separately configured test frontend project and isolated test backend.')
  process.exitCode=1
}else{
  const result=spawnSync('npm',['run','build'],{stdio:'inherit'})
  process.exitCode=result.status??1
}
