import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import {fileURLToPath} from 'node:url';

const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const r=JSON.parse(await fs.readFile(path.join(ROOT,'audit/mattpocock-baseline-review.json'),'utf8'));
const matrix=JSON.parse(await fs.readFile(path.join(ROOT,'audit/mattpocock-skills.json'),'utf8'));
const lock=JSON.parse(await fs.readFile(path.join(ROOT,'upstream/MATTPOCOCK_UPSTREAM.json'),'utf8'));
const blobHash=b=>crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');
const norm=b=>b.toString('utf8').replace(/\r\n/g,'\n');
const names=['code-review','codebase-design','diagnosing-bugs','domain-modeling','grill-with-docs','grilling','setup-matt-pocock-skills','tdd'];
async function allFiles(dir,prefix=''){let out=[];for(const ent of await fs.readdir(dir,{withFileTypes:true})){let rel=prefix?prefix+'/'+ent.name:ent.name;if(ent.isDirectory())out.push(...await allFiles(path.join(dir,ent.name),rel));else out.push(rel);}return out.sort();}

test('M3 records eight incumbents, 28 shared files and no silent refresh',async()=>{
  assert.equal(r.schemaVersion,1);
  assert.equal(r.artifact,'mattpocock-incumbent-baseline-review');
  assert.equal(r.pinnedUpstreamCommit,lock.commit);
  assert.ok(Number.isFinite(Date.parse(r.reviewedAt)));
  assert.match(r.scope,/No incumbent skill or LICENSE was edited/);
  assert.equal(r.comparison.historicalCloneRemoved,true);
  assert.deepEqual(r.entries.map(e=>e.name).sort(),names);
  assert.equal(new Set(r.entries.map(e=>e.name)).size,8);
  assert.deepEqual(r.summary,{incumbents:8,sharedFilesCompared:28,driftedSharedFiles:10,identicalSharedFiles:18,localOnlyLicenses:8,localSkillsRetained:8,localPlusUpstreamBodyEdits:0,missingUpstreamSupportFiles:0,skillsIdentical:3,skillsWithDrift:5,refreshRecommendationSeparateUpgrade:5});
  const drifted=r.entries.filter(e=>e.decision==='retain-local-defer-upstream-refresh');
  assert.deepEqual(drifted.map(e=>e.name).sort(),['code-review','domain-modeling','grilling','setup-matt-pocock-skills','tdd']);
  for(const e of drifted){
    assert.equal(e.sourceAssessment,'older-upstream-revision-mirrored-locally');
    assert.equal(e.refreshRecommendation,'separate-reviewed-upgrade-candidate');
    assert.ok(e.sharedFiles.some(f=>!f.normalizedEqual),e.name);
  }
  for(const e of r.entries.filter(e=>e.decision==='keep-identical')) assert.equal(e.refreshRecommendation,'none-identical');
});

test('M3 hashes, normalized comparisons and inventories recompute from local copies and fixed upstream',async()=>{
  const rootLicense=await fs.readFile(path.join(ROOT,'upstream/mattpocock/LICENSE'));
  for(const e of r.entries){
    const localDir=path.join(ROOT,e.dbstackPath), expected=m=>matrix.entries.find(x=>x.name===e.name);
    const me=expected(e.name);
    assert.equal(e.dbstackPath,'skills/'+e.name);
    assert.equal(e.upstreamPath,path.dirname(me.path).replaceAll('\\','/'));
    const inventory=await allFiles(localDir);
    assert.deepEqual(inventory,[...e.sharedFiles.map(f=>f.file),'LICENSE'].sort(),e.name+' local file inventory');
    assert.deepEqual(e.sharedFiles.filter(f=>f.file!=='SKILL.md').map(f=>f.file).sort(),me.supportFiles,e.name+' support inventory');
    for(const f of e.sharedFiles){
      assert.equal(f.localPath,'skills/'+e.name+'/'+f.file);
      assert.equal(f.upstreamPath,me.path.slice(0,-'SKILL.md'.length)+f.file);
      const lb=await fs.readFile(path.join(ROOT,f.localPath)),ub=await fs.readFile(path.join(ROOT,f.upstreamPath));
      assert.equal(f.localBytes,lb.length); assert.equal(f.upstreamBytes,ub.length);
      assert.equal(f.rawEqual,lb.equals(ub),e.name+'/'+f.file+' raw equality');
      assert.equal(f.normalizedEqual,norm(lb)===norm(ub),e.name+'/'+f.file+' normalized equality');
      assert.equal(f.localGitBlob,blobHash(lb)); assert.equal(f.upstreamGitBlob,blobHash(ub));
      if(f.normalizedEqual){assert.equal(f.history,undefined,'equal files carry no historical change claim');assert.equal(f.localGitBlob,f.upstreamGitBlob);}
      else {
        const h=f.history; assert.ok(h); assert.match(h.transitionCommit,/^[0-9a-f]{40}$/); assert.ok(Number.isFinite(Date.parse(h.committerDate))); assert.ok(h.subject.length>5);
        assert.equal(h.localMatchesHistoricalParent,true);
        assert.match(h.parentGitBlob,/^[0-9a-f]{40}$/); assert.match(h.currentUpstreamGitBlob,/^[0-9a-f]{40}$/);
        assert.equal(h.parentGitBlob,f.localGitBlob,'local is the observed historical parent blob');
        assert.equal(h.currentUpstreamGitBlob,f.upstreamGitBlob,'pinned upstream differs');
        assert.notEqual(h.parentGitBlob,h.currentUpstreamGitBlob);
      }
    }
    assert.equal(e.localOnlyFiles.length,1);
    const lic=e.localOnlyFiles[0];
    assert.equal(lic.file,'LICENSE'); assert.equal(lic.localOnly,true); assert.equal(lic.equalToPinnedRootLicense,true);
    const licBytes=await fs.readFile(path.join(ROOT,lic.localPath));
    assert.equal(lic.bytes,licBytes.length); assert.equal(lic.sha256,crypto.createHash('sha256').update(licBytes).digest('hex'));
    assert.ok(licBytes.equals(rootLicense),e.name+' uses exact root MIT text');
    assert.equal(e.sourceAssessment,e.sharedFiles.some(f=>!f.normalizedEqual)?'older-upstream-revision-mirrored-locally':'matches-pinned-upstream');
    assert.equal(e.decision,e.sourceAssessment==='matches-pinned-upstream'?'keep-identical':'retain-local-defer-upstream-refresh');
    assert.ok(e.rationale.length>=25,e.name+' rationale retained');
  }
});

test('M3 summary is derived from evidence and the review does not claim behavior verification',()=>{
  const all=r.entries.flatMap(e=>e.sharedFiles);
  const uint=a=>a instanceof Uint8Array;
  assert.equal(all.length,r.summary.sharedFilesCompared);
  assert.equal(all.filter(f=>f.normalizedEqual).length,r.summary.identicalSharedFiles);
  assert.equal(all.filter(f=>!f.normalizedEqual).length,r.summary.driftedSharedFiles);
  assert.equal(r.summary.skillsIdentical,r.entries.filter(e=>e.decision==='keep-identical').length);
  assert.equal(r.summary.skillsWithDrift,r.summary.incumbents-r.summary.skillsIdentical);
  assert.equal(r.summary.localPlusUpstreamBodyEdits,0);
  assert.equal(r.summary.localOnlyLicenses,r.entries.filter(e=>e.localOnlyFiles.length===1).length);
  assert.match(r.scope,/not a claim/);
});
