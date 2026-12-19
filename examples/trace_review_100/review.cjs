/* PythiaLabs / log review • 2026-12-19. Node 18+ or any modern browser.
   This independent check reads a small projection of the public, documented
   examples. It never submits an action. No network, packages or service keys.
   Sources at https://github.com/safal207/pythiaLabs/tree/133724671a6cbc93149013a0dd2109e21ed87b26
     examples/paid_review_demo_input.json
     examples/paid_review_demo_expected_output.md
     lib/pythia/showcase/web3_treasury_action.ex
   Use node review.cjs for totals, or node review.cjs --csv > results.csv.
   To verify the embedded controls, run node review.cjs --verify PATH_TO_PINNED_REPO.
*/
const seed = {
 "order": [
  "proposal_match_check",
  "permission_check",
  "quorum_check",
  "voting_window_check",
  "timelock_check",
  "authorization_valid_time_check",
  "authorization_transaction_time_check",
  "transfer_expiration_check"
 ],
 "controls": [
  {
   "id": "accepted_transfer",
   "decision": "ACCEPTED",
   "reason": "treasury_transfer_accepted",
   "quorum": true,
   "steps": [
    [
     "proposal_match_check",
     "PASS"
    ],
    [
     "permission_check",
     "PASS"
    ],
    [
     "quorum_check",
     "PASS"
    ],
    [
     "voting_window_check",
     "PASS"
    ],
    [
     "timelock_check",
     "PASS"
    ],
    [
     "authorization_valid_time_check",
     "PASS"
    ],
    [
     "authorization_transaction_time_check",
     "PASS"
    ],
    [
     "transfer_expiration_check",
     "PASS"
    ]
   ]
  },
  {
   "id": "quorum_not_met",
   "decision": "REJECTED",
   "reason": "quorum_not_met",
   "quorum": false,
   "steps": [
    [
     "proposal_match_check",
     "PASS"
    ],
    [
     "permission_check",
     "PASS"
    ],
    [
     "quorum_check",
     "FAIL"
    ]
   ]
  },
  {
   "id": "timelock_not_satisfied",
   "decision": "REJECTED",
   "reason": "timelock_not_satisfied",
   "quorum": true,
   "steps": [
    [
     "proposal_match_check",
     "PASS"
    ],
    [
     "permission_check",
     "PASS"
    ],
    [
     "quorum_check",
     "PASS"
    ],
    [
     "voting_window_check",
     "PASS"
    ],
    [
     "timelock_check",
     "FAIL"
    ]
   ]
  },
  {
   "id": "transfer_window_expired",
   "decision": "REJECTED",
   "reason": "transfer_expired",
   "quorum": true,
   "steps": [
    [
     "proposal_match_check",
     "PASS"
    ],
    [
     "permission_check",
     "PASS"
    ],
    [
     "quorum_check",
     "PASS"
    ],
    [
     "voting_window_check",
     "PASS"
    ],
    [
     "timelock_check",
     "PASS"
    ],
    [
     "authorization_valid_time_check",
     "PASS"
    ],
    [
     "authorization_transaction_time_check",
     "PASS"
    ],
    [
     "transfer_expiration_check",
     "FAIL"
    ]
   ]
  }
 ]
};
const {controls,order}=seed;
const rules={
 treasury_transfer_accepted:['ACCEPTED',8],
 quorum_not_met:['REJECTED',3],
 timelock_not_satisfied:['REJECTED',5],
 transfer_expired:['REJECTED',8]
};
function test(x) {
 const [status,n]=rules[x.reason]||['UNKNOWN',0];
 const last=x.steps.at(-1), names=x.steps.map(s=>s[0]);
 const summary=!!n && status===x.decision;
 const shape=summary && x.steps.length===n && new Set(names).size===n
   && names.every(k=>order.slice(0,n).includes(k))
   && last[0]===order[n-1] && x.steps.every((s,i)=>s[1]===
     (i===n-1 && status==='REJECTED'?'FAIL':'PASS'));
 const sequence=shape && names.every((k,i)=>k===order[i]);
 const quorum=sequence && (x.steps[2][1]==='PASS')===x.quorum;
 return [summary,shape,sequence,quorum].map(ok=>ok?'consistent':'flag');
}
function generate(){
 const rows=[];
 for(const original of controls){
   function add(kind,pos,edit){
      const x=JSON.parse(JSON.stringify(original));
      edit(x);
      rows.push({...x,kind,pos,checks:test(x)});
   }
   add('control',0,()=>{});
   original.steps.forEach((s,i)=>{
     add('omit',i+1,x=>x.steps.splice(i,1));
     add('repeat_name',i+1,x=>x.steps[i][0]=x.steps[i?i-1:1][0]);
     add('change_result',i+1,x=>x.steps[i][1]=s[1]==='PASS'?'FAIL':'PASS');
     if(i+1<original.steps.length)
       add('swap',i+1,x=>{[x.steps[i],x.steps[i+1]]=[x.steps[i+1],x.steps[i]]});
   });
   // In this group only the supplied context is changed. The displayed
   // steps remain intact. No claim is made about which source is correct.
   add('context',0,x=>x.quorum=!x.quorum);
 }
 return rows;
}
const rows=generate();
function summary(kind){
 const r=rows.filter(x=>kind?x.kind===kind:x.kind!=='control');
 return [r.length,...[0,1,2,3].map(i=>r.filter(x=>x.checks[i]==='flag').length)];
}
function csv(){
 const header='scenario,variation,position_1based_or_0,decision,stop_reason,quorum_met,steps,summary,set_terminal,ordered,ordered_plus_quorum';
 return [header,...rows.map(r=>[r.id,r.kind,r.pos,r.decision,r.reason,r.quorum,
 r.steps.map(step=>step.join('=')).join('|'),...r.checks].join(','))].join('\n')+'\n';
}
if(typeof module!=='undefined' && typeof require!=='undefined' && require.main===module){
 const assert=require('node:assert/strict');
 const read=(name)=>require('node:fs').readFileSync(require('node:path').join(process.argv[3],name),'utf8').replace(/\r/g,'');
 if(process.argv[2]==='--verify'){
   const md=read('examples/paid_review_demo_expected_output.md');
   const input=JSON.parse(read('examples/paid_review_demo_input.json'));
   const src=read('lib/pythia/showcase/web3_treasury_action.ex');
   assert.deepEqual(order,src.split('@check_order [')[1].split(']')[0].match(/\w+_check/g));
   assert.deepEqual(controls,input.scenarios.map(v=>{
     const block=md.split('scenario='+v.name+'\n')[1].split('sha256[:16]')[0];
     const decision=block.match(/decision\s+: ● (\w+)/)[1];
     const reason=block.match(/stop_reason\s+: (\w+)/)[1];
     assert.equal(decision.toLowerCase(),v.expected_status);
     assert.equal(reason,v.expected_stop_reason);
     return {id:v.name,decision,reason,quorum:v.governance_record.quorum_met,
       steps:[...block.matchAll(/(PASS|FAIL)\s+(\w+_check)/g)].map(m=>[m[2],m[1]])};
   }));
   console.log('Public fixture projection verified against the supplied checkout.');
 }
 assert.equal(rows.length,100);
 assert.equal(new Set(rows.map(r=>JSON.stringify([r.decision,r.reason,r.steps,r.quorum]))).size,100);
 assert.deepEqual(summary('control'),[4,0,0,0,0]);
 assert.deepEqual(summary('swap'),[20,0,4,20,20]);
 assert.deepEqual(summary('context'),[4,0,0,0,4]);
 assert.deepEqual(summary(),[96,0,76,92,96]);
 console.log(process.argv[2]==='--csv'?csv().trimEnd():JSON.stringify(Object.fromEntries(
 ['control','omit','repeat_name','change_result','swap','context','changed'].map(k=>[k,summary(k==='changed'?null:k)])),null,2));
}
