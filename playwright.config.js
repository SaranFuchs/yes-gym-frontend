import {defineConfig} from '@playwright/test'
export default defineConfig({
  testDir:'./e2e',workers:1,retries:0,timeout:90000,
  reporter:'list',
  use:{baseURL:'http://localhost:5173',trace:'off',video:'off',screenshot:'off',acceptDownloads:true},
  projects:[
    {name:'Chromium',use:{browserName:'chromium',viewport:{width:1440,height:900}}},
    {name:'Firefox',use:{browserName:'firefox',viewport:{width:1024,height:768}}},
    {name:'WebKit',use:{browserName:'webkit',viewport:{width:1440,height:900}}},
    {name:'WebKit-mobile-emulation',use:{browserName:'webkit',viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3}},
  ],
  webServer:[
    {command:'npm run test:dev',cwd:'../yes-gym-backend',url:'http://localhost:3000/api/v1/health',reuseExistingServer:false,timeout:90000,env:{YESGYM_E2E_EMAIL:'',YESGYM_E2E_PASSWORD:''}},
    {command:'npm run preview -- --host localhost --port 5173 --strictPort',url:'http://localhost:5173',reuseExistingServer:false,timeout:60000,env:{YESGYM_E2E_EMAIL:'',YESGYM_E2E_PASSWORD:''}},
  ],
})
