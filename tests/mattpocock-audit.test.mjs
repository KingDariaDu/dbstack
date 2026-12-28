import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const matrix=JSON.parse(await fs.readFile(path.join(ROOT,'audit/mattpocock-skills.json'),'utf8'));
const lock=JSON.parse(await fs.readFile(path.join(ROOT,'upstream/MATTPOCOCK_UPSTREAM.json'),'utf8'));
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const byId=id=>matrix.entries.find(e=>e.id===id);
async function filesBelow(dir,prefix=''){
  const out=[];
  for(const ent of await fs.readdir(dir,{withFileTypes:true})){
    const rel=prefix?prefix+'/'+ent.name:ent.name;
    if(ent.isDirectory()) out.push(...await filesBelow(path.join(dir,ent.name),rel));
    else out.push(rel);
  }
  return out.sort();
}
async function upstreamSkills(){
  const out=[];
  const buckets=path.join(ROOT,'upstream/mattpocock/skills');
  for(const bucket of (await fs.readdir(buckets,{withFileTypes:true})).filter(e=>e.isDirectory()).map(e=>e.name)){
    const dir=path.join(buckets,bucket);
    for(const name of (await fs.readdir(dir,{withFileTypes:true})).filter(e=>e.isDirectory()).map(e=>e.name)){
      out.push({id:bucket+'/'+name,name,bucket});
    }
  }
  return out.sort((a,b)=>a.id.localeCompare(b.id));
}

test('audit matrix covers all 39 frozen skills once and recomputes every disposition count',async()=>{
  const expected=await upstreamSkills();
  assert.equal(expected.length,39);
  assert.deepEqual(matrix.entries.map(e=>e.id).sort(),expected.map(e=>e.id));
  assert.equal(new Set(matrix.entries.map(e=>e.id)).size,39);
  assert.equal(matrix.schemaVersion,1);
  assert.equal(matrix.upstreamCommit,lock.commit);
  assert.equal(matrix.sourceLock,'upstream/MATTPOCOCK_UPSTREAM.json');
  assert.ok(Number.isFinite(Date.parse(matrix.auditedAt)));
  assert.match(matrix.scope,/Static inventory/);
  assert.match(matrix.scope,/not a claim of DSH behavioral verification/);
  const count=d=>matrix.entries.filter(e=>e.decision===d).length;
  assert.deepEqual(matrix.summary,{
    total:39,promoted:27,nonPromoted:12,existingBaseline:8,acceptedForAdaptation:16,referenceOnly:14,rejected:1,
    promotedUserOnly:16,promotedModelInvocable:11,overallUserOnly:24,overallModelInvocable:15
  });
  for(const key of ['existing-baseline','accept-for-adaptation','reference-only','rejected']) assert.ok(count(key)>0,key);
  assert.equal(count('existing-baseline')+count('accept-for-adaptation')+count('reference-only')+count('rejected'),39);
  assert.equal(matrix.entries.filter(e=>e.promoted).length,27);
  assert.equal(matrix.entries.filter(e=>!e.promoted).length,12);
  assert.equal(matrix.entries.reduce((n,e)=>n+e.supportInventory.length,0),75);
});

test('every audited body and support file is pinned by inventory, hashes and normalized upstream invocation',async()=>{
  const buckets={engineering:20,productivity:7,'in-progress':9,misc:3};
  const inv={};
  for(const e of matrix.entries){inv[e.bucket]=(inv[e.bucket]||0)+1;
    assert.equal(e.path,'upstream/mattpocock/skills/'+e.id+'/SKILL.md');
    assert.equal(e.promoted,e.bucket==='engineering'||e.bucket==='productivity');
    const body=await fs.readFile(path.join(ROOT,e.path),'utf8');
    assert.equal(e.bytes,Buffer.byteLength(body));
    assert.equal(e.lines,body.split(/\r?\n/).length);
    assert.equal(e.sha256,sha(body.replace(/\r\n/g,'\n')));
    assert.equal(e.invocation,/^disable-model-invocation:\s*true\s*$/m.test(body)?'user-only':'model-invocable');
    const dir=path.join(ROOT,path.dirname(e.path));
    const actual=(await filesBelow(dir)).filter(f=>f!=='SKILL.md');
    assert.deepEqual(e.supportFiles,actual,e.id+' support file list');
    assert.deepEqual(e.supportInventory.map(x=>x.path),e.supportFiles);
    for(const item of e.supportInventory){
      const raw=await fs.readFile(path.join(dir,item.path));
      assert.equal(item.bytes,raw.length,item.path);
      assert.equal(item.sha256,sha(raw),item.path);
      assert.equal(item.lines,raw.toString('utf8').split(/\r?\n/).length,item.path);
      assert.match(item.kind,/^(agent-manifest|markdown-reference|shell-template|config-template)$/);
    }
    const texts=[body,...await Promise.all(e.supportInventory.map(x=>fs.readFile(path.join(dir,x.path),'utf8')))];
    const urls=[...new Set((texts.join('\n').match(/https?:\/\/[^\s<>"'`\])]+/g)||[]).map(x=>x.replace(/[.,;:]+$/,'')))];
    assert.deepEqual(e.staticScan.externalUrls,urls,e.id+' external URLs');
    assert.equal(e.staticScan.hasLocalExecutable,e.supportInventory.some(x=>['shell-template','config-template'].includes(x.kind)));
    assert.ok(Number.isInteger(e.staticScan.shellFences)&&e.staticScan.shellFences>=0);
  }
  assert.deepEqual(inv,buckets);
  assert.equal(matrix.entries.filter(e=>e.invocation==='user-only').length,24);
  assert.equal(matrix.entries.filter(e=>e.invocation==='model-invocable').length,15);
});

test('dispositions preserve the baseline, non-promoted exclusions and higher-risk gates',()=>{
  const baseline=matrix.entries.filter(e=>e.decision==='existing-baseline').map(e=>e.name).sort();
  assert.deepEqual(baseline,['code-review','codebase-design','diagnosing-bugs','domain-modeling','grill-with-docs','grilling','setup-matt-pocock-skills','tdd']);
  for(const e of matrix.entries){
    assert.ok(['existing-baseline','accept-for-adaptation','reference-only','rejected'].includes(e.decision),e.id);
    assert.ok(['low','medium','high','incumbent'].includes(e.risk),e.id);
    assert.ok(e.signals.length>0&&e.rationale.length>=20,e.id+' has explicit signals and reason');
    if(!e.promoted){
      assert.ok(['reference-only','rejected'].includes(e.decision),e.id+' must not be newly promoted');
      assert.ok(!e.promoted,null);
    }
    if(e.decision==='accept-for-adaptation'){
      assert.equal(e.promoted,true,e.id);
      assert.ok(['low','medium','high'].includes(e.risk),e.id);
    }
  }
  for(const id of ['engineering/implement-spec','engineering/wayfinder','engineering/wizard','misc/git-guardrails-claude-code']) assert.notEqual(byId(id).decision,'accept-for-adaptation');
  assert.equal(byId('misc/git-guardrails-claude-code').decision,'rejected');
  assert.equal(matrix.entries.filter(e=>e.decision==='reference-only').length,14);
  assert.deepEqual(matrix.entries.filter(e=>e.decision==='accept-for-adaptation').map(e=>e.id).sort(),[
    'engineering/ask-matt','engineering/implement','engineering/improve-codebase-architecture','engineering/pr',
    'engineering/prototype','engineering/research','engineering/retro','engineering/to-spec','engineering/to-tickets',
    'engineering/triage','productivity/grill-me','productivity/handoff','productivity/teach','productivity/to-questionnaire',
    'productivity/wait-what','productivity/writing-for-agents'
  ]);
  assert.equal(byId('productivity/teach').signals.includes('near-name:pstack-teach'),true);
  assert.match(byId('engineering/pr').rationale,/Dex Horthy/);
  assert.deepEqual(byId('engineering/improve-codebase-architecture').staticScan.externalUrls,['https://cdn.tailwindcss.com','https://cdn.jsdelivr.net/npm/mermaid@11/dist/mermaid.esm.min.mjs']);
  assert.equal(byId('engineering/wizard').staticScan.hasLocalExecutable,true);
});
