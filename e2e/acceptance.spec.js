import {test,expect} from '@playwright/test'
test('isolated normal login, three gyms, graphs, ZIP, viewport and private-cache boundary',async({page,context},info)=>{
  const email=process.env.YESGYM_E2E_EMAIL,password=process.env.YESGYM_E2E_PASSWORD
  if(!/^e2e-[a-f0-9-]+@example\.test$/.test(email??'')||!password)throw new Error('Run the backend test:e2e fixture wrapper.')
  const initialLoad=performance.now()
  await page.goto('/login')
  await expect(page.getByRole('button',{name:'Log in',exact:true})).toBeVisible()
  await expect(page.getByLabel('Email',{exact:true})).toBeEditable()
  console.log(info.project.name+': local fresh-context login page usable in '+Math.round(performance.now()-initialLoad)+' ms (not deployed latency).')
  await page.getByLabel('Email',{exact:true}).fill(email)
  await page.getByLabel('Password',{exact:true}).fill(password)
  await page.getByRole('button',{name:'Log in',exact:true}).click()
  await expect(page).toHaveURL(/\/dashboard$/)
  await expect(page.getByRole('heading',{name:"Today's recorded intake"})).toBeVisible()
  await page.goto('/workout')
  for(const [name,count] of [['Gym 1',3],['Gym 2',4],['Gym 3',2]]){
    const card=page.locator('article').filter({has:page.getByRole('heading',{name,exact:true})})
    await expect(card).toContainText(count+' day split')
    await card.getByRole('button',{name:'Choose gym'}).click()
    await expect(page.getByRole('heading',{name,exact:true})).toBeVisible()
    await expect(page.getByRole('button',{name:'Start workout'})).toHaveCount(count)
    await page.getByRole('link',{name:'Change gym'}).click()
  }
  await page.goto('/bodyweight')
  await expect(page.getByRole('heading',{name:'Measurement and intake history'})).toBeVisible()
  await expect(page.getByRole('heading',{name:'Recorded intake (kcal/day)'})).toBeVisible()
  if(info.project.name==='Chromium'){
    for(const [width,height] of [[320,640],[375,812],[390,844],[430,932],[768,1024],[1024,768],[1440,900],[844,390]]){
      await page.setViewportSize({width,height})
      const overflow=await page.evaluate(()=>document.documentElement.scrollWidth-window.innerWidth)
      expect(overflow).toBeLessThanOrEqual(1)
      await expect(page.getByRole('button',{name:'Log out',exact:true})).toBeInViewport({ratio:1})
      await expect(page.getByRole('navigation',{name:width<768?'Mobile navigation':'Main navigation',exact:true})).toBeInViewport({ratio:1})
      await page.screenshot({path:info.outputPath('bodyweight-'+width+'x'+height+'.png'),fullPage:true})
    }
  }
  await page.goto('/settings')
  const downloaded=page.waitForEvent('download')
  await page.getByRole('button',{name:'Download CSV ZIP'}).click()
  const download=await downloaded
  expect(download.suggestedFilename()).toMatch(/^yes-gym-data-.*\.zip$/)
  await download.delete()
  if(info.project.name==='Chromium'){
    await page.evaluate(()=>navigator.serviceWorker.ready)
    await expect.poll(()=>page.evaluate(()=>!!navigator.serviceWorker.controller)).toBe(true)
    const paths=await page.evaluate(async()=>{const names=await caches.keys(),urls=[];for(const n of names)for(const request of await (await caches.open(n)).keys())urls.push(new URL(request.url).pathname);return urls})
    expect(paths).toContain('/offline.html')
    expect(paths.every(p=>/^\/assets\/|^\/(offline\.html|manifest\.webmanifest|favicon\.svg|icon-192\.png|icon-512\.png|apple-touch-icon\.png)$/.test(p))).toBe(true)
    await context.setOffline(true)
    await page.goto('/dashboard')
    await expect(page.getByRole('heading',{name:"You're offline"})).toBeVisible()
    await context.setOffline(false)
    await page.goto('/dashboard')
  }
  await page.getByRole('button',{name:'Log out',exact:true}).click()
  await expect(page).toHaveURL(/\/login$/)
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login$/)
})
