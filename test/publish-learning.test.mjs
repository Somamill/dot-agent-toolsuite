import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, writeFile, rm, copyFile, chmod } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(new URL('../', import.meta.url));
const receipt = id => ({id,date:'2026-12-01',tool:'fixture-tool',kind:'check',outcome:'passed'});
const local = receipt('10000000-0000-0000-0000-000000000001');
const remote = receipt('20000000-0000-0000-0000-000000000002');
const line = row => JSON.stringify(row)+'\n';

// No network or authenticated CLI is used. The mock responds to the exact
// kit URLs and reads the fixture's remote journal at the requested commit.
const preload = String.raw`
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
const revision='e'.repeat(40);
const names=['AGENT_DEVELOPMENT.md','TOOL_CATALOG.md','LOCALIZATION.md','APP_STORE_PLAYBOOK.md','TREND_RESEARCH.md','LANGUAGES.json'];
const text=name=>'synthetic policy '+name+'\n';
const base='https://raw.githubusercontent.com/Somamill/dot-brand-kit/'+revision+'/';
globalThis.fetch=async input=>{
  const url=String(input);
  if(url===base+'agent-policy/manifest.json'){
    const files=Object.fromEntries(names.map(name=>[name,{path:'docs/'+name,sha256:createHash('sha256').update(text(name)).digest('hex')}]));
    return new Response(JSON.stringify({schemaVersion:1,policyVersion:1,files}));
  }
  for(const name of names)if(url===base+'docs/'+name)return new Response(text(name));
  const state=JSON.parse(readFileSync('mock-server.json','utf8'));
  if(url==='https://raw.githubusercontent.com/Example/fixture/'+state.head+'/data/activity.jsonl'){
    return new Response(state.remote);
  }
  throw new Error('Unexpected fixture URL: '+url);
};
`;

// The publisher invokes the Node binary as githubCommand. The first argument
// ("api") names this fixture script, permitting the real CLI path without gh.
const api=String.raw`
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
const state=JSON.parse(readFileSync('mock-server.json','utf8'));
const [methodFlag,method,path,inputFlag,input]=process.argv.slice(2);
assert.equal(methodFlag,'--method');
assert.ok(path.startsWith('repos/Example/fixture/'));
const endpoint=path.slice('repos/Example/fixture/'.length);
const body=inputFlag==='--input'?JSON.parse(readFileSync(input,'utf8')):null;
const sha=value=>createHash('sha1').update(JSON.stringify(value)).digest('hex');
let result;
if(method==='GET'&&endpoint==='git/ref/heads/main')result={object:{sha:state.head}};
else if(method==='GET'&&endpoint==='git/commits/'+state.head)result={tree:{sha:state.tree}};
else if(method==='POST'&&endpoint==='git/trees'){
  assert.equal(body.base_tree,state.tree);
  assert.deepEqual(body.tree.map(row=>row.path).sort(),['data/activity.jsonl','data/kit.json']);
  state.pending=body.tree.find(row=>row.path==='data/activity.jsonl').content;
  state.pendingTree=sha(body.tree);
  result={sha:state.pendingTree};
}else if(method==='POST'&&endpoint==='git/commits'){
  assert.deepEqual(body.parents,[state.head]);
  assert.equal(body.tree,state.pendingTree);
  state.next=sha(body);
  result={sha:state.next};
}else if(method==='PATCH'&&endpoint==='git/refs/heads/main'){
  assert.equal(body.sha,state.next);
  assert.equal(body.force,false);
  if(state.patches===0){
    // A real recorder completes while the publisher's snapshot is in flight.
    const recorded=spawnSync(process.execPath,['scripts/record.mjs','fixture-tool','check','passed'],{encoding:'utf8'});
    assert.equal(recorded.status,0,recorded.stderr);
    state.concurrent=JSON.parse(readFileSync('data/activity.jsonl','utf8').trim().split('\n').at(-1));
  }
  state.remote=state.pending;
  state.head=state.next;
  state.tree=state.pendingTree;
  state.patches++;
  result={object:{sha:state.head}};
}else throw new Error('Unexpected fake API request');
writeFileSync('mock-server.json',JSON.stringify(state));
console.log(JSON.stringify(result));
`;

async function fixture(t){
  const root=await mkdtemp(join(tmpdir(),'toolsuite-publication-test-'));
  t.after(()=>rm(root,{recursive:true,force:true}));
  for(const dir of ['scripts','lib','data','bin'])await mkdir(join(root,dir));
  for(const path of ['scripts/record.mjs','scripts/publish-learning.mjs','scripts/sync-kit.mjs',
                     'lib/catalog.mjs','lib/storage.mjs'])await copyFile(join(source,path),join(root,path));
  const files={
    'package.json':JSON.stringify({type:'module',repository:'https://github.com/Example/fixture'}),
    '.toolsuite-local.json':JSON.stringify({githubCommand:process.execPath}),
    'data/tools.json':JSON.stringify([{id:'fixture-tool'}]),
    'data/activity.jsonl':line(local),
    'mock-server.json':JSON.stringify({head:'a'.repeat(40),tree:'b'.repeat(40),remote:line(remote),patches:0}),
    'mock-fetch.mjs':preload,
    'bin/git': '#!/bin/sh\nprintf "%s\\trefs/heads/main\\n" '+ 'e'.repeat(40) +'\n',
    'api':api
  };
  for(const [path,content] of Object.entries(files))await writeFile(join(root,path),content);
  await chmod(join(root,'bin/git'),0o755);
  return root;
}

function publish(root){
  const result=spawnSync(process.execPath,['--import',join(root,'mock-fetch.mjs'),'scripts/publish-learning.mjs'],
                         {cwd:root,env:{...process.env,PATH:join(root,'bin')+':'+process.env.PATH},encoding:'utf8',timeout:15000});
  assert.equal(result.status,0,result.stderr||result.stdout);
  assert.match(result.stdout,/Published safe learning data/);
}

const ids=text=>text.trim().split('\n').map(row=>JSON.parse(row).id);

test('a receipt recorded during publication stays local and publishes on the next run',async t=>{
  const root=await fixture(t);
  publish(root);
  const state=async()=>JSON.parse(await readFile(join(root,'mock-server.json'),'utf8'));
  const journal=()=>readFile(join(root,'data/activity.jsonl'),'utf8');
  const first=await state();
  assert.deepEqual(new Set(ids(first.remote)),new Set([local.id,remote.id]));
  assert.deepEqual(ids(await journal()),[local.id,first.concurrent.id]);
  publish(root);
  const second=await state();
  assert.equal(second.patches,2);
  assert.deepEqual(new Set(ids(second.remote)),new Set([local.id,remote.id,first.concurrent.id]));
  assert.deepEqual(ids(await journal()),[local.id,first.concurrent.id]);
});
