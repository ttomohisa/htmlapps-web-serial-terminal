'use strict';
// Saved sessions and local plotting use real Chromium interactions and no real port.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const os=require('node:os');
const path=require('node:path');
const {expect}=require('playwright/test');
const timestamp='2026-12-14T01:02:03.456Z';
const row=(direction,text,bytes='')=>JSON.stringify({time:timestamp,direction,text,bytes});
const file=(name,value)=>({name,mimeType:'application/x-ndjson',buffer:Buffer.from(value)});
const viewerFixtures={
  mixed:file('inspection.jsonl','\ufeff'+[
    row('rx','Reopen <em>locally</em> <img src="https://example.invalid/not-a-request">','E381820A'),
    '<invalid>',
    row('marker','Phase 2'),
    row('tx','Write 02','02'),
    JSON.stringify({time:'2026-12-14T25:00:00Z',direction:'rx',text:'bad time',bytes:'00'}),
    row('invalid','bad direction','00'),
    row('rx','bad hex','G3'),
    row('rx','incomplete byte','A'),
    '{}',
    row('rx','second row','AAFF')
  ].join('\r\n')+'\r\n'),
  paginated:file('paged.jsonl',Array.from({length:201},(_,i)=>row('rx','record '+String(i+1).padStart(3,'0'),'FF')).join('\n')),
  invalid:file('invalid.jsonl','oops\n'+row('rx','no','ZZ')),
  overlong:file('overlong.jsonl',row('rx','Boundary '+'.'.repeat(4150),'00')+'\n'+row('rx','Oversize '+'.'.repeat(1024*1024),'00')+'\n'+row('rx','Survivor','AA'))
};

function mockSerial(enabled) {
  if(!enabled){
    Object.defineProperty(navigator,'serial',{configurable:true,value:undefined});
    return;
  }
  const test=window.inspection={writes:[],opens:0};
  const serial={
    getInfo:()=>({usbVendorId:1234,usbProductId:5678}),
    async open(){
      test.opens++;
      this.readable=new ReadableStream({start(c){
        test.feed=(chunks)=>chunks.forEach(chunk=>c.enqueue(new TextEncoder().encode(chunk)));
      }});
      this.writable=new WritableStream({write(bytes){test.writes.push(Array.from(bytes));}});
    },
    async close(){},
    async getSignals(){return{};}, async setSignals(){}
  };
  Object.defineProperty(navigator,'serial',{configurable:true,value:{
    getPorts:async()=>[serial],requestPort:async()=>serial,addEventListener(){}
  }});
}

async function setup(browser,url,opts) {
  const {serial,width,height,lang}=opts;
  const context=await browser.newContext({locale:lang==='ja'?'ja-JP':'en-US',viewport:{width,height},offline:url.startsWith('file:'),acceptDownloads:true,reducedMotion:'reduce'});
  const page=await context.newPage(),errors=[],outbound=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()) && r.resourceType()!=='document')outbound.push(r.url());});
  await page.addInitScript(mockSerial,serial);
  await page.goto(url);
  await expect(page.locator('.workspace')).toHaveAttribute('data-connection-step',serial?'ready':'unavailable');
  if(await page.locator('html').getAttribute('lang')!==lang)await page.locator('#languageButton').click();
  return {page,context,errors,outbound};
}

async function within(locator,width,height) {
  const b=await locator.boundingBox();
  assert.ok(b && b.x>=0 && b.y>=0 && b.x+b.width<=width+1 && b.y+b.height<=height+1,locator+' '+JSON.stringify(b));
}

async function verifySavedViewer(browser,url,opts) {
  const {page,context,errors,outbound}=await setup(browser,url,{...opts,serial:false});
  const $=sel=>page.locator(sel), opener=$('#openLogViewerButton'), dialog=$('#logViewerDialog');
  const input=$('#logViewerFile'), records=$('#logViewerRecords'), mode=$('#logViewerMode');
  const next=$('#logViewerNext'), prev=$('#logViewerPrev'), status=$('#logViewerStatus');
  const temp=fs.mkdtempSync(path.join(os.tmpdir(),'kitty-saved-log-test-'));
  try {
    assert.ok(await $('#connectButton').isDisabled(),'no Web Serial needed for saved files');
    await opener.focus();await page.keyboard.press('Enter');
    await expect(dialog).toBeVisible();
    await expect(input).toBeVisible();
    await within(dialog,opts.width,opts.height);
    const picked=page.waitForEvent('filechooser');
    await input.click();
    await (await picked).setFiles(viewerFixtures.mixed);
    await expect(records).toContainText('Phase 2');
    await expect(records).toContainText('Write 02');
    await expect(records).toContainText('<em>locally</em>');
    await expect(records).toContainText('second row');
    await expect(records.locator('li')).toHaveCount(4);
    await expect(status).toContainText(opts.lang==='ja'?/6件スキップ/:/6 invalid/);
    await expect(records).not.toContainText('bad hex');
    await expect(records).not.toContainText('bad time');
    await expect(records.locator('img,em')).toHaveCount(0);
    await expect(records).toContainText(/01:02:03/);
    await mode.selectOption('hex');
    await expect(records).toContainText(/E3\s*81\s*82\s*0A/i);
    await expect(records,'marker text survives HEX mode').toContainText('Phase 2');
    await mode.selectOption('text');
    assert.ok(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+1),'dialog does not overflow horizontally');
    await input.dispatchEvent('cancel');
    await expect(records,'cancelling selection preserves displayed session').toContainText('Phase 2');

    await input.setInputFiles(viewerFixtures.paginated);
    await expect(records).toContainText('record 100');
    await expect(records).not.toContainText('record 101');
    assert.ok(await prev.isDisabled());
    await next.click();
    await expect($('#logViewerBody')).toBeFocused();
    await expect(records).toContainText('record 101');
    await expect(records).not.toContainText('record 100');
    await next.click();
    await expect(records).toContainText('record 201');
    assert.ok(await next.isDisabled());
    await prev.click();
    await expect(records).toContainText('record 101');

    await input.setInputFiles(viewerFixtures.overlong);
    await expect(records).toContainText('Survivor');
    await expect(records).toContainText('Boundary');
    await expect(records).not.toContainText('Oversize');
    assert.ok((await records.textContent()).length<5000,'record preview is bounded');
    await expect(status).toContainText(opts.lang==='ja'?/1件スキップ/:/1 invalid/);
    await input.setInputFiles(file('wrong-kind.txt',row('rx','should not render','E2')));
    await expect(dialog.getByRole('alert')).toContainText('.jsonl');
    await expect(records.locator('li')).toHaveCount(0);
    await input.setInputFiles(file('bad-encoding.jsonl',Buffer.from([0xC3,0x28])));
    await expect(dialog.getByRole('alert')).toContainText('UTF-8');
    await expect(records.locator('li')).toHaveCount(0);
    await input.setInputFiles(viewerFixtures.invalid);
    await expect(records).not.toContainText('Survivor');
    await expect(status).toContainText(opts.lang==='ja'?/2件スキップ/:/2 invalid/);
    await expect(records.locator('li')).toHaveCount(0);
    const tooLarge=path.join(temp,'over-limit.jsonl');
    fs.writeFileSync(tooLarge,'');
    fs.truncateSync(tooLarge,64*1024*1024+1);
    await input.setInputFiles(tooLarge);
    await expect(dialog.getByRole('alert')).toContainText(/64/);
    await expect(records).not.toContainText('Survivor');
    // Independently bound row count as well as bytes. The 165,001st row is not kept.
    const cappedRows=path.join(temp,'record-limit.jsonl');
    fs.writeFileSync(cappedRows,(row('rx','small','AA')+'\n').repeat(165000)+row('rx','cap sentinel','AA'));
    await input.setInputFiles(cappedRows);
    await expect(status).toContainText(opts.lang==='ja'?/先頭165,000/:/first 165,000/, {timeout:20000});
    await expect(records.locator('li')).toHaveCount(100);
    await expect(records).not.toContainText('cap sentinel');
    await input.setInputFiles(viewerFixtures.mixed);
    await expect(records,'a failed import can be retried').toContainText('Phase 2');
    await input.setInputFiles(viewerFixtures.mixed);
    await expect(records,'same local file can be reopened').toContainText('Phase 2');

    // Delay one stream read, choose a second file, then deliver the obsolete bytes.
    await page.evaluate(()=>{
      const stream=File.prototype.stream;
      File.prototype.stream=function(){
        if(!this.name.startsWith('delayed-'))return stream.call(this);
        return {getReader(){return {
          read(){return new Promise(resolve=>{window.finishOldRead=()=>{
            resolve({value:new TextEncoder().encode('obsolete OLD RECORD'),done:false});
          };});},
          async cancel(){window.oldReadCancellations=(window.oldReadCancellations||0)+1;},
          releaseLock(){}
        };}};
      };
    });
    await input.setInputFiles(file('delayed-first.jsonl','obsolete'));
    await page.waitForFunction(()=>typeof window.finishOldRead==='function');
    await input.setInputFiles(viewerFixtures.mixed);
    await expect(records).toContainText('Phase 2');
    await page.evaluate(()=>window.finishOldRead());
    await expect(records).toContainText('Phase 2');
    assert.ok(await page.evaluate(()=>window.oldReadCancellations>0),'superseded stream is cancelled');
    await expect(records).not.toContainText('OLD RECORD');

    await page.keyboard.press('Escape');
    await expect(dialog).not.toBeVisible();
    await expect(opener).toBeFocused();
    await opener.click();
    await $('#closeLogViewerButton').click();
    await expect(dialog).not.toBeVisible();
    await expect(opener).toBeFocused();
    await opener.click();
    await page.mouse.click(1,1);
    await expect(dialog).not.toBeVisible();
    await expect(opener).toBeFocused();

    await page.reload();
    await opener.click();
    await expect(records,'opened logs are not saved in browser storage').not.toContainText('Phase 2');
    await expect($('#saveJsonlButton')).toBeDisabled();
    assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
    console.log('PASS saved JSONL viewer '+opts.lang+' '+opts.width+'x'+opts.height+' '+new URL(url).pathname.split('/').at(-1));
  } finally {await context.close();fs.rmSync(temp,{recursive:true,force:true});}
}

async function captureDownload(page) {
  const promise=page.waitForEvent('download');
  await page.locator('#saveJsonlButton').click();
  const download=await promise;
  return {name:download.suggestedFilename(),mimeType:'application/x-ndjson',buffer:fs.readFileSync(await download.path())};
}

async function verifyLiveChart(browser,url,opts) {
  const {page,context,errors,outbound}=await setup(browser,url,{...opts,serial:true});
  const $=sel=>page.locator(sel), panel=$('#serialChartPanel'), plot=$('#chartPlot'), stats=$('#chartStats');
  const command=$('#commandInput'), terminal=$('#terminal'), feed=(...chunks)=>page.evaluate(chunks=>window.inspection.feed(chunks),chunks);
  const sampleCount=n=>expect(stats).toHaveAttribute('data-count',String(n));
  const sampleValue=n=>expect(stats).toHaveAttribute('data-latest',String(n));
  const openChart=()=>$('#toggleChartButton').click();
  const applyKey=async(key)=>{await $('#chartKey').fill(key);await $('#chartKey').press('Enter');};
  try {
    await openChart();
    await expect(panel).toBeVisible();
    await sampleCount(0);
    await $('#connectButton').click();
    await expect($('.workspace')).toHaveAttribute('data-connection-step','connected');
    await feed('temp=123\n');
    await expect(terminal).toContainText('temp=123');
    await sampleCount(0);
    await applyKey('[.*]');
    await sampleCount(0);
    await expect($('#chartKey')).toHaveAttribute('aria-invalid','true');
    await applyKey('temp');
    await sampleCount(0);
    await feed('unrelated=42\ntemp=','-3.5e+1\r','\n temp : +.250\n','TEMP=1\nnot_temp=9\ntemp=2.3.4\ntemp=nan\ntemp=3e100\n');
    await feed('temp='+'0'.repeat(260)+'7\n','temp=1e12\n');
    await sampleCount(3);await sampleValue(1e12);
    if(opts.width>=1040){
      await $('#filterTerminalButton').click();
      await $('#searchTerminalButton').click();
      const frame=await panel.boundingBox();
      const live=await $('.terminal-wrap').boundingBox();
      const compose=await $('.composer').boundingBox();
      assert.ok(frame.x>=live.x+live.width-1 && Math.abs(frame.y-live.y)<=1,'plot remains beside live terminal on a wide screen');
      assert.ok(compose.x<=live.x && compose.x+compose.width>=frame.x+frame.width-1,'send form stays full width');
      await $('#closeSearchButton').click();await $('#closeFilterButton').click();
    }
    assert.ok(await plot.evaluate(el=>{
      const marks=Array.from(el.querySelectorAll('path,polyline,circle'));
      return marks.length>0 && !/(?:NaN|Infinity)/.test(el.innerHTML);
    }),'plotted geometry remains finite across a large signed range');
    await feed('temp=7');
    await expect(terminal).toContainText('temp=7');
    await sampleCount(3);
    await feed('\n');
    await sampleCount(4);await sampleValue(7);
    await command.fill('temp=9876543');
    await $('#sendButton').click();
    await page.waitForFunction(()=>window.inspection.writes.length===1);
    await sampleCount(4);
    const originalWrites=await page.evaluate(()=>window.inspection.writes);
    const exported=await captureDownload(page);
    const exportedRows=exported.buffer.toString('utf8').trim().split(/\r?\n/).map(line=>JSON.parse(line));
    assert.ok(exportedRows.some(x=>x.direction==='tx'&&x.text.startsWith('temp=9876543')));
    assert.ok(exportedRows.some(x=>x.direction==='rx'&&x.text.includes('temp=')));

    await $('#openLogViewerButton').click();
    await $('#logViewerFile').setInputFiles(exported);
    await expect($('#logViewerRecords'),'own exported legacy format reopens').toContainText('temp=9876543');
    await $('#logViewerFile').setInputFiles(file('isolation.jsonl',row('rx','temp=999999\n','00')));
    await expect($('#logViewerRecords')).toContainText('temp=999999');
    await page.keyboard.press('Escape');
    await sampleCount(4);await sampleValue(7);
    assert.deepEqual(await page.evaluate(()=>window.inspection.writes),originalWrites,'viewing never transmits');
    await expect(terminal,'viewing does not inject live traffic').not.toContainText('temp=999999');
    assert.ok((await captureDownload(page)).buffer.equals(exported.buffer),'viewing never rewrites live export');

    await $('#clearChartButton').click();
    await sampleCount(0);
    await feed('temp='+' '.repeat(250)+'1\n','temp='+' '.repeat(251)+'2\n');
    await sampleCount(1);await sampleValue(1);
    await $('#clearChartButton').click();
    await sampleCount(0);
    const burst=Array.from({length:140},(_,i)=>'temp='+i+'\n').join('');
    await feed(burst);
    await sampleCount(120);await sampleValue(139);
    await expect(stats).toHaveAttribute('data-min','20');
    await expect(stats).toHaveAttribute('data-max','139');
    const points=(await $('#chartLine').getAttribute('points')).split(' ').map(pair=>pair.split(',').map(Number));
    assert.equal(points.length,120);
    assert.ok(points.every(([x,y],i)=>Number.isFinite(x)&&Number.isFinite(y)&&(!i||x>points[i-1][0])),'only retained samples, in arrival order, are plotted');
    await feed('temp=');
    await expect(terminal).toContainText('temp=139\ntemp=');
    await $('#disconnectButton').click();
    await expect($('.workspace')).toHaveAttribute('data-connection-step','ready');
    await $('#connectButton').click();
    await expect($('.workspace')).toHaveAttribute('data-connection-step','connected');
    await sampleCount(0);
    await feed('23\n');
    await expect(terminal).toContainText('23');
    await sampleCount(0);
    await feed('temp=17\n');
    await sampleCount(1);await sampleValue(17);
    await applyKey('pressure');await sampleCount(0);
    await feed('temp=9\npressure=-4E1\n');
    await sampleCount(1);await sampleValue(-40);
    await openChart();
    await expect(panel).not.toBeVisible();
    await feed('pressure=777\n');
    await expect(terminal).toContainText('pressure=777');
    await openChart();
    await sampleCount(0);
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'chart does not overflow the viewport');
    assert.deepEqual(errors,[]);assert.deepEqual(outbound,[]);
    console.log('PASS live RX chart '+opts.lang+' '+opts.width+'x'+opts.height+' '+new URL(url).pathname.split('/').at(-1));
  } finally {await context.close();}
}

module.exports={verifySavedViewer,verifyLiveChart,setup,captureDownload,viewerFixtures,row,file};
