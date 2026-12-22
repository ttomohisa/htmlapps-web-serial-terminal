'use strict';
// Extend the end-to-end serial suite without using hardware or the native device picker.
const assert=require('node:assert/strict');

async function verifyLifecycle(browser,url,unsupported=false) {
  const context=await browser.newContext({locale:'en-US',viewport:{width:320,height:640},offline:true});
  const page=await context.newPage(),errors=[],external=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
  page.on('request',r=>{if(/^https?:/.test(r.url()))external.push(r.url());});
  await page.addInitScript(unavailable=>{
    if(unavailable){
      Object.defineProperty(navigator,'serial',{value:undefined,configurable:true});
      return;
    }
    const mock=window.testPort={cancel:true,failOpen:false,opens:[],writes:[],closed:0};
    const port={
      getInfo:()=>({usbVendorId:1,usbProductId:2}),
      async open(options){
        mock.opens.push(options);
        if(mock.failOpen)throw new DOMException('Busy','NetworkError');
        this.readable=new ReadableStream({start(c){mock.feed=bytes=>c.enqueue(Uint8Array.from(bytes));}});
        this.writable=new WritableStream({write(bytes){mock.writes.push(Array.from(bytes));}});
      },
      async close(){mock.closed++;},
      async getSignals(){return{};}, async setSignals(){}
    };
    Object.defineProperty(navigator,'serial',{configurable:true,value:{
      async getPorts(){return [];},
      async requestPort(){
        if(mock.cancel)throw new DOMException('Picker cancelled','NotFoundError');
        return port;
      }, addEventListener(){}
    }});
  },unsupported);
  try {
    await page.goto(url);
    const step=v=>page.waitForFunction(expected=>document.querySelector('.workspace')?.dataset.connectionStep===expected,v);
    const loc=s=>page.locator(s);
    await step(unsupported?'unavailable':'choose');
    if(unsupported){
      assert.ok(await loc('#chooseButton').isDisabled());
      assert.ok(await loc('#connectButton').isDisabled());
      assert.ok(await loc('#supportNotice').isVisible());
      await loc('#helpButton').click();
      assert.ok(await loc('#helpDialog').isVisible());
      await page.keyboard.press('Escape');
    } else {
      // Real storage fixture matching previous releases; no port permission or logs are persisted.
      await page.evaluate(()=>{
        localStorage.setItem('web-serial-terminal:command-macros',JSON.stringify([
          {id:'before-update',name:'Read status',payload:'STATUS',mode:'text',lineEnding:'crlf'},
          {id:'broken',mode:'hex',name:'invalid',payload:'G'}
        ]));
        localStorage.setItem('web-serial-terminal:serial-settings',JSON.stringify({baudRate:9600,dataBits:7,parity:'even',lineEnding:'cr'}));
      });
      await page.reload();await step('choose');
      assert.equal(await loc('#macroSummary').textContent(),'1 / 12');
      assert.equal(await loc('#baudPreset').inputValue(),'9600');
      await loc('#chooseButton').click();await step('choose');
      assert.ok(await loc('#connectButton').isDisabled());
      assert.ok(!(await loc('#errorNotice').isVisible()),'cancel is not a connection error');

      await page.evaluate(()=>{window.testPort.cancel=false;});
      await loc('#chooseButton').click();await step('ready');
      await page.evaluate(()=>{window.testPort.failOpen=true;});
      await loc('#connectButton').click();
      await loc('#errorNotice').waitFor();
      assert.ok(await loc('#connectButton').isEnabled(),'opening can be retried');
      const englishError=await loc('#errorNoticeTitle').textContent();
      await loc('#languageButton').click();
      assert.notEqual(await loc('#errorNoticeTitle').textContent(),englishError,'active connection error is translated');
      assert.match(await loc('#errorNoticeBody').textContent(),/NetworkError/,'technical context is preserved');
      await loc('#languageButton').click();
      assert.equal(await loc('#errorNoticeTitle').textContent(),englishError);
      assert.equal(await page.evaluate(()=>window.testPort.opens.length),1,'translation never retries I/O');
      await page.evaluate(()=>{window.testPort.failOpen=false;});
      await loc('#connectButton').click();await step('connected');
      assert.ok(await loc('#connectButton').isDisabled());
      const options=await page.evaluate(()=>window.testPort.opens.at(-1));
      assert.equal(options.baudRate,9600);assert.equal(options.parity,'even');assert.equal(options.dataBits,7);
      await loc('#macroPanel > summary').click();
      await loc('[data-macro-run]').click();
      await page.waitForFunction(()=>window.testPort.writes.length===1);
      assert.deepEqual(await page.evaluate(()=>window.testPort.writes[0]),[83,84,65,84,85,83,13,10]);

      await page.evaluate(()=>{window.testPort.feed([0xe3,0x81]);window.testPort.feed([0x82,0x0a]);});
      await page.waitForFunction(()=>document.querySelector('#terminal').textContent.includes('あ'));
      await loc('#disconnectButton').click();await step('ready');
      assert.ok(await loc('#sendButton').isDisabled());
      assert.ok(await loc('#saveJsonlButton').isEnabled(),'explicit disconnect retains session log');
      // The busy phase must synchronously suppress a second activation.
      await loc('#connectButton').evaluate(b=>{b.click();b.click();});
      await step('connected');
      assert.equal(await page.evaluate(()=>window.testPort.opens.length),3);
      await loc('#disconnectButton').click();await step('ready');
      await page.reload();await step('choose');
      assert.ok(await loc('#saveJsonlButton').isDisabled(),'traffic is session-only');
      assert.equal(await loc('#macroSummary').textContent(),'1 / 12');
      // Broken old storage should not prevent launching or overwrite valid defaults.
      await page.evaluate(()=>{
        localStorage.setItem('web-serial-terminal:serial-settings','{');
        localStorage.setItem('web-serial-terminal:command-macros','{');
      });
      await page.reload();await step('choose');
      assert.equal(await loc('#baudPreset').inputValue(),'115200');
      assert.equal(await loc('#macroSummary').textContent(),'0 / 12');
    }
    assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
    console.log('PASS '+(unsupported?'unsupported browser controls':'picker cancel, busy/retry, reconnect, legacy macro/settings, reload, invalid storage'));
  } finally {await context.close();}
}
module.exports=verifyLifecycle;
