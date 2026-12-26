/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS Node.js tests */
const test = require("node:test");
const assert = require("node:assert/strict");
const { presentPracticeBoard } = require("../src/components/contests/details/practice-board-presentation.ts");
const now = Date.parse("2026-12-24T10:30:00Z");
const id = "practice-contest-1";
const row = changes => ({id:"entry-1",name:"A••• C•••",isCurrentUser:true,status:"WON",rank:1,predictionValue:"25290.0000",accuracy:"99.96",reward:"333.333333",winnerEligible:true,predictionError:"9.6000",...changes});
const payload = changes => ({publicId:id,mode:"practice",currency:"DEMO_USDT",status:"SETTLED",rankingMode:"FINAL",referenceValue:"25280.4000",declaredAt:"2026-12-24T10:25:00Z",totalEntries:1,entries:[row()],...changes});
test("verified final board preserves exact reward, stored rank and prediction",()=>{
    const board=presentPracticeBoard(payload(),id,"SETTLED",now);
    assert.equal(board.reference,"25,280.40");
    assert.equal(board.entries[0].reward,"333.333333");
    assert.equal(board.entries[0].prediction,"25,290.00");
    assert.equal(board.entries[0].rank,1);
    assert.equal(board.podium.length,1);
});
test("wrong contest, unmasked name and duplicate viewers fail closed",()=>{
    for(const input of [payload({publicId:"other-contest"}),payload({entries:[row({name:"Full Name"})]}),payload({totalEntries:2,entries:[row(),row({id:"entry-2"})]})])
        assert.throws(()=>presentPracticeBoard(input,id,"SETTLED",now));
});
test("provisional data without sufficiently recent reference has no rank or accuracy",()=>{
    const live=payload({status:"LIVE",rankingMode:"PROVISIONAL",referenceObservedAt:"2026-12-24T09:00:00Z",referenceProvider:"dhan",entries:[row({status:"ACTIVE",winnerEligible:null,predictionError:null,reward:null})]});
    const board=presentPracticeBoard(live,id,"LIVE",now);
    assert.equal(board.reference,null);
    assert.equal(board.entries[0].rank,null);
    assert.equal(board.entries[0].accuracy,null);
    assert.throws(()=>presentPracticeBoard({...live,entries:[row({status:"ACTIVE"})]},id,"LIVE",now));
});
test("ties are not represented as a unique winner and hidden boards contain no participants",()=>{
    const tie=presentPracticeBoard(payload({totalEntries:2,entries:[row(),row({id:"entry-2",isCurrentUser:false})]}),id,"SETTLED",now);
    assert.equal(tie.podium.length,0);
    assert.deepEqual(tie.entries.map(value=>value.rank),[1,1]);
    const hidden=payload({status:"OPEN",rankingMode:"HIDDEN",entries:[],totalEntries:null});
    assert.equal(presentPracticeBoard(hidden,id,"OPEN",now).state,"hidden");
    assert.throws(()=>presentPracticeBoard({...hidden,entries:[row()]},id,"OPEN",now));
});
