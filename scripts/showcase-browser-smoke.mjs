import assert from 'node:assert/strict';
import {chromium} from '@playwright/test';
const base=process.argv[2];
assert.ok(base);
const browser=await chromium.launch({headless:true});
try{
  for(const width of [390,1440]){
    const page=await browser.newPage({viewport:{width,height:900}});
    const errors=[];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base+'/explore/showcase?id=gold-01-saas-landing',{waitUntil:'networkidle'});
    const frame=page.locator('iframe[title="장부 앱 랜딩 미리보기"]');
    await frame.waitFor({state:'visible'});
    await page.getByRole('button',{name:/모바일/}).click();
    await page.waitForFunction(()=>new URL(location.href).searchParams.get('device')==='mobile');
    await frame.waitFor({state:'visible'});
    assert.equal(await frame.getAttribute('src'),'/explore/showcase/gold-01-saas-landing/render');
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'horizontal overflow at '+width);
    await page.getByRole('link',{name:/탁상 조명 상품 상세/}).click();
    await page.locator('iframe[title="탁상 조명 상품 상세 미리보기"]').waitFor({state:'visible'});
    assert.equal(errors.length,0,errors.join('\n'));
    await page.close();
    console.log('PASS browser',width);
  }
}finally{await browser.close();}
