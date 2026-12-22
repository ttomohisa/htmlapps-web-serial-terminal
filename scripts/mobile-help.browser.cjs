'use strict';
// All three standalone artifacts, with no device access and no network.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {pathToFileURL} = require('node:url');
const {chromium} = require('playwright');
const root = path.resolve(__dirname,'..');
const results = path.join(root,'test-results/mobile-help');
const config = JSON.parse(fs.readFileSync(path.join(root,'app.config.json'),'utf8'));
const manifest = JSON.parse(fs.readFileSync(path.join(root,'dist/dependency-manifest.json'),'utf8'));
const viewports = [[1360,900],[761,568],[760,568],[360,640],[320,568],[393,252]];

async function inside(locator,width,height,vertical=true) {
  const r=await locator.boundingBox();
  assert.ok(r && r.x>=0 && r.x+r.width<=width+1 && (!vertical || (r.y>=0 && r.y+r.height<=height+1)),locator+' '+JSON.stringify(r));
}

async function disconnectedMacro(page) {
  await page.locator('#macroPanel > summary').click();
  await page.locator('#addMacroButton').click();
  await page.locator('#saveMacroButton').focus();
  await page.keyboard.press('Enter');
  assert.ok(await page.locator('#macroDialog').isVisible(),'keyboard validation is not a backdrop click');
  assert.ok((await page.locator('#macroFormError').textContent()).trim());
  await page.locator('#macroNameInput').fill('Synthetic command');
  await page.locator('#macroPayloadInput').fill('status');
  await page.locator('#saveMacroButton').click();
  assert.equal(await page.locator('#macroList .macro-name').textContent(),'Synthetic command');
  assert.ok(await page.locator('[data-macro-run]').isDisabled());
  await page.reload();
  await page.waitForFunction(()=>document.querySelector('#macroSummary')?.textContent==='1 / 12');
  await page.locator('#macroPanel > summary').click();
  assert.equal(await page.locator('#macroList .macro-name').textContent(),'Synthetic command');
  for(const sel of ['[data-macro-run]','#saveTxtButton','#saveJsonlButton'])
    assert.ok(await page.locator(sel).isDisabled(),sel);
}

async function verify(browser,file,language,width,height) {
  const context=await browser.newContext({viewport:{width,height},locale:language,reducedMotion:'reduce',offline:true});
  const page=await context.newPage(),errors=[],external=[];
  const label=file+' '+language+' '+width+'x'+height;
  const loc=s=>page.locator(s);
  const help=loc('#helpDialog'),body=help.locator('.dialog-body'),close=loc('#closeHelpButton');
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
  try {
    await page.goto(pathToFileURL(path.join(root,file)).href);
    await page.waitForFunction(v=>document.querySelector('#aboutVersion')?.textContent.trim()===v,config.version);
    if(await loc('html').getAttribute('lang')!==language)await loc('#languageButton').click();
    const title=loc('header h1');
    const titleMetrics=()=>title.evaluate(el=>{
      const s=getComputedStyle(el),r=document.createRange();
      r.selectNodeContents(el);
      const b=r.getBoundingClientRect(),p=el.getBoundingClientRect();
      return {font:[s.fontFamily,s.fontSize,s.fontWeight],fits:b.left>=p.left-1 && b.right<=p.right+1 && b.bottom<=p.bottom+1 && p.right<=innerWidth};
    });
    const original=await titleMetrics();
    assert.ok(original.fits,'title is not clipped');
    await loc('#languageButton').click();
    assert.deepEqual(await titleMetrics(),original,'header type is unchanged across locales');
    await loc('#languageButton').click();
    assert.equal(await loc('html').getAttribute('lang'),language);
    assert.equal(await loc('header #aboutVersion,header #footerVersion,header #versionBadge').count(),0);
    for(const id of ['helpButton','languageButton','chooseButton'])
      await inside(loc('#'+id),width,height,false);
    assert.equal(await loc('.privacy-note').isVisible(),width>760);
    assert.equal((await loc('[data-i18n="privacyBadge"]').textContent()).trim(),language==='ja'?'完全ローカル処理':'Fully local processing');
    if(width>760)await inside(loc('.privacy-note'),width,height,false);
    assert.equal(await loc('body > footer').isVisible(),width>760);
    await loc('#settingsPanel > summary').click();
    const settingsBounds=await loc('#settingsPanel').evaluate(panel=>{
      const p=panel.getBoundingClientRect();
      return Array.from(panel.querySelectorAll('select,input')).filter(el=>el.getClientRects().length)
        .every(el=>{const r=el.getBoundingClientRect();return r.left>=p.left-1 && r.right<=p.right+1;});
    });
    assert.ok(settingsBounds,'all expanded settings, including Flow control, fit the pane');
    await loc('#settingsPanel > summary').click();
    assert.equal(await loc('.mobile-shortcuts').isVisible(),width<=760);
    if(width<=760){
      await loc('.mobile-shortcuts').scrollIntoViewIfNeeded();
      await inside(loc('.mobile-shortcuts'),width,height);
    }
    assert.equal((await loc('#footerVersion').textContent()).trim(),'v'+config.version);
    for(const id of ['ioStats','logStatus','saveTxtButton','saveJsonlButton','clearSessionLogButton'])
      assert.equal(await loc('.status-line #'+id).count(),1);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page scrolls horizontally');

    await page.evaluate(()=>scrollTo(0,0));
    await loc('#helpButton').focus();await page.keyboard.press('Enter');
    await help.waitFor();
    const about=body.locator('.build-details'), license=about.locator('.license-details');
    const meta=loc('#buildMeta');
    assert.ok(await body.evaluate(el=>el.lastElementChild.contains(document.querySelector('#buildMeta'))),'About is the final Help section');
    assert.equal(await about.getAttribute('open'),null,'About is initially collapsed');
    assert.equal(await meta.isVisible(),false);
    await about.locator('> summary').focus();
    await page.keyboard.press('Enter');
    assert.ok(await meta.isVisible(),'About opens by keyboard');
    assert.match(await about.textContent(),/MIT/);
    assert.equal(await license.getAttribute('open'),null);
    assert.equal(await meta.getAttribute('datetime'),manifest.generatedAtUtc);
    assert.match(await meta.textContent(),/ UTC$/);
    await meta.scrollIntoViewIfNeeded();
    const end=await meta.evaluate(el=>{
      const range=document.createRange();range.selectNodeContents(el);
      const rects=Array.from(range.getClientRects());const r=rects[rects.length-1];
      return {left:r.left,right:r.right,top:r.top,bottom:r.bottom};
    });
    const b=await body.boundingBox(),d=await help.boundingBox();
    assert.ok(end.left>=0 && end.right<=width+1 && end.top>=b.y-1 && end.bottom<=Math.min(height,b.y+b.height)+1,'last Help item reachable: '+JSON.stringify(end));
    assert.ok(await body.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'Help scrolls horizontally');
    await inside(help.locator('.dialog-head'),width,height);
    await inside(close,width,height);
    if(file===config.build.output && [1360,320].includes(width))
      await page.screenshot({path:path.join(results,'help-'+language+'-'+width+'.png')});
    await license.locator('> summary').focus();await page.keyboard.press('Enter');
    assert.equal(await license.getAttribute('open'),'','nested license is operable by keyboard');
    assert.ok(await help.isVisible(),'license activation is not a backdrop click');
    assert.ok(d.y>1,'backdrop exists');
    const before=await page.evaluate(()=>scrollY);
    await page.mouse.move(2,1);await page.mouse.wheel(0,400);await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>scrollY),before,'background locked');
    for(const dismiss of ['Escape','close','backdrop']){
      if(dismiss==='Escape')await page.keyboard.press('Escape');
      else if(dismiss==='close')await close.click();
      else await page.mouse.click(2,1);
      assert.ok(!(await help.isVisible()),dismiss);
      assert.ok(await loc('#helpButton').evaluate(el=>document.activeElement===el),'focus returns to Help');
      if(dismiss!=='backdrop')await loc('#helpButton').click();
    }
    if(file!==config.slug+'.html' && language==='ja' && width===360)await disconnectedMacro(page);
    assert.deepEqual(errors,[],'runtime errors');assert.deepEqual(external,[],'external requests');
    console.log('PASS '+label);
  } catch(error) {
    await page.screenshot({path:path.join(results,'failure-'+file.replace(/[^a-z0-9]/gi,'-')+'-'+language+'-'+width+'.png')}).catch(()=>{});
    console.error(label,{errors,external});throw error;
  } finally {await context.close();}
}

(async()=>{
  fs.mkdirSync(results,{recursive:true});
  const browser=await chromium.launch();
  try {
    for(const file of [config.build.output,config.build.selfExtract.output,config.slug+'.html'])
      for(const language of ['ja','en'])
        for(const [width,height] of viewports)await verify(browser,file,language,width,height);
  } finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
