import test from 'node:test';
import vm from 'node:vm';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {join,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const root=join(dirname(fileURLToPath(import.meta.url)),'..');
const file=p=>readFileSync(join(root,p));
const string=p=>file(p).toString('utf8');
const config=JSON.parse(string('app.config.json'));
test('metadata, HTML, and icon',()=>{
 const html=string('src/index.template.html');
 const icon=string('assets/favicon.svg');
 assert.match(config.version,/^\d+\.\d+\.\d+$/);
 assert.equal(config.build.blockRuntimeNetwork,true);
 assert.match(html,/id="aboutVersion"/);
 assert.match(html,/connect-src\s+'none'/);
 assert.match(icon,/viewBox="0 0 64 64"/);
 assert.match(icon,/rx="16"/);
 assert.match(icon,/#16624f/i);
 assert.equal([...html.matchAll(/__APP_ICON_DATA_URI__/g)].length,2);
 assert.match(html,/\.composer \.send-mode \{ grid-column: 1; grid-row: 2; \}/);
 assert.ok(string('APP_SPEC.md').includes('v'+config.version));
 const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)].map(match => match[1]);
 const inline = scripts.join('\n');
 assert.ok(scripts.length >= 2, 'app and app information scripts');
 for (const [i, source] of scripts.entries()) {
   assert.ok(source.trim(), 'nonempty inline script');
   assert.doesNotThrow(() => new vm.Script(source, { filename: 'index.template.inline-' + i + '.js' }));
 }
 const keys=[...new Set([
  ...[...html.matchAll(/data-i18n(?:-(?:title|aria-label|placeholder))?="([^"]+)"/g)].map(m=>m[1]),
  ...[...inline.matchAll(/\bt\('([^']+)'\)/g)].map(m=>m[1])
 ])];
 const ja=inline.slice(inline.indexOf('ja: {'),inline.indexOf('en: {'));
 const en=inline.slice(inline.indexOf('en: {'),inline.indexOf('\n        }\n      };',inline.indexOf('en: {'))+12);
 assert.ok(keys.length>=145);
 for(const [lang,source] of [['JA',ja],['EN',en]]){
  const absent=keys.filter(k=>!source.includes(k+':'));
  assert.deepEqual(absent,[],lang+' translation coverage');
 }
});
test('release files agree with the build metadata and readable payload',()=>{
 const manifest=JSON.parse(string('dist/dependency-manifest.json'));
 const encoded=JSON.parse(string('dist/self-extract-manifest.json'));
 const readable=file(config.build.output),compressed=file(config.build.selfExtract.output);
 assert.equal(manifest.app.version,config.version);
 assert.ok(Number.isFinite(Date.parse(manifest.generatedAtUtc)));
 assert.ok(readable.includes(manifest.generatedAtUtc),'visible UTC comes from the build manifest');
 assert.deepEqual(file(config.slug+'.html'),readable);
 for(const [artifact,entry] of [[readable,encoded.source],[compressed,encoded.output]]){
   assert.equal(artifact.length,entry.bytes);
   assert.equal(createHash('sha256').update(artifact).digest('hex'),entry.sha256);
 }
});
test('distinct real screenshots of workbench and log viewer',()=>{
 const names=[
  ['assets/screenshot.png',1440,850],['assets/screenshot-en.png',1440,850],
  ['assets/screenshot-mobile.png',390,900],['assets/screenshot-mobile-en.png',390,900],
  ['assets/screenshot-log.png',1000,720],['assets/screenshot-log-en.png',1000,720]
 ];
 const hashes=[];
 for(const [path,width,minHeight] of names){
  const data=file(path);
  assert.ok(data.length>25000,path+' too small');
  assert.ok(data.subarray(0,8).equals(Buffer.from([137,80,78,71,13,10,26,10])));
  assert.equal(data.readUInt32BE(16),width);
  assert.ok(data.readUInt32BE(20)>=minHeight,path+' height too small');
  hashes.push(createHash('sha256').update(data).digest('hex'));
 }
 assert.equal(new Set(hashes).size,names.length);
});
test('bilingual docs describe actual generated output and screenshot variants',()=>{
 const en=string('README.md'),ja=string('README.ja.md');
 assert.match(en,/assets\/screenshot-en\.png/);
 assert.match(en,/assets\/screenshot-mobile-en\.png/);
 assert.match(en,/assets\/screenshot-log-en\.png/);
 assert.match(ja,/assets\/screenshot\.png/);
 assert.match(ja,/assets\/screenshot-mobile\.png/);
 assert.match(ja,/assets\/screenshot-log\.png/);
 for(const s of [en,ja]){
  for(const term of [config.build.output,config.build.selfExtract.output,config.slug+'.html',config.version]){
    assert.ok(s.includes(term),term);
  }
  assert.doesNotMatch(s,/Single HTML App Template|スターター作業領域/);
 }
 assert.ok(string('README-FIRST.txt').includes(config.name+' v'+config.version));
 assert.match(string('THIRD_PARTY_NOTICES.md'),/No bundled third-party runtime/i);
});

test('main-only release job publishes versioned standalone artifacts',()=>{
 const workflow=string('.github/workflows/deploy-pages.yml');
 assert.match(workflow,/release:\s*\n\s*#.*\n\s*if:.*github\.event_name == 'push'.*refs\/heads\/main/);
 assert.match(workflow,/contents:\s*write/);
 assert.match(workflow,/node -p "require\('\.\/app\.config\.json'\)\.version"/);
 assert.match(workflow,/gh release create/);
 assert.match(workflow,/--verify-tag/);
 assert.match(workflow,/--generate-notes/);
 assert.match(workflow,/web-serial-terminal-self-extract\.html/);
 assert.match(workflow,/releases\/tags\/\$tag/);
});

test('release verification documentation, screenshot disclosure and editable exports',()=>{
 const en=string('README.md'),ja=string('README.ja.md'),html=string('src/index.template.html');
 for(const doc of [en,ja]) {
  const reports=[...doc.matchAll(/\]\((docs\/[^)]+VERIFICATION[^)]+[.]md)\)/gi)].map(match=>match[1]);
  assert.ok(reports.length>0,'README links to a verification report');
  for(const report of reports)assert.ok(string(report).trim().length>0,report);
  assert.match(doc,/mocked serial|模擬シリアル/);
 }
 assert.match(html,/id="logNameInput"/);
 assert.match(html,/function normalizeLogBaseFilename\(/);
 const workflow=string('.github/workflows/deploy-pages.yml');
 assert.match(workflow,/node scripts\/mobile-help\.browser\.cjs/);
 assert.match(workflow,/node scripts\/serial-features\.browser\.cjs/);
});
