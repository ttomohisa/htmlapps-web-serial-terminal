'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../src/index.template.html'),'utf8');
const inner=(name)=>html.match(new RegExp('<'+name+'\\b[^>]*>([\\s\\S]*?)<\\/'+name+'>'))[1];
const help=html.match(/<dialog[^>]*id="helpDialog"[^>]*>([\s\S]*?)<\/dialog>/)[1];

test('the application title is the header heading, without a version or separate hero',()=>{
 assert.match(inner('header'),/<h1\b[^>]*class="[^"]*brand-name/);
 assert.doesNotMatch(inner('header'),/id="(?:versionBadge|aboutVersion|footerVersion|buildMeta)"|>v\d+\.\d+/);
 assert.equal((html.match(/<h1\b/g)||[]).length,1);
 assert.doesNotMatch(inner('main'),/data-i18n="introBody"/);
 assert.match(inner('main'),/class="privacy-note"/);
});

test('Help carries unique version, license and build UTC; footer is informational',()=>{
 for(const id of ['aboutVersion','buildMeta']){
   assert.equal(html.split('id="'+id+'"').length-1,1);
   assert.ok(help.includes('id="'+id+'"'));
   assert.doesNotMatch(inner('main'),new RegExp('id="'+id+'"'));
 }
 assert.match(help,/\bMIT\b/);
 assert.match(inner('footer'),/id="footerVersion"/);
 for(const id of ['statusText','connectionDuration','ioStats','logStatus','saveTxtButton','saveJsonlButton','clearSessionLogButton']){
   assert.ok(inner('main').includes('id="'+id+'"'));
   assert.ok(!inner('footer').includes('id="'+id+'"'));
 }
});
