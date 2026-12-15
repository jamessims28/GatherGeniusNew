import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
const source = await readFile(new URL('../lib/real-core/protectedExecutionQueue.js', import.meta.url), 'utf8');
const {buildExecutionQueue, executeApprovedQueue} = await import('data:text/javascript;base64,' + Buffer.from(source).toString('base64'));
for (const id of ['payment','booking','reservation','calendar_invite','external_message','data_export','deployment','billing','purchase','email']) {
  test(id + ' requires approval', () => {
    const coordination = {plan:[{id,description:id}]};
    const denied = buildExecutionQueue({coordination});
    assert.equal(denied.queue[0].canExecute,false);
    assert.equal(executeApprovedQueue(denied).executed.length,0);
    const allowed = buildExecutionQueue({coordination,approvals:{[id]:true}});
    assert.equal(allowed.queue[0].canExecute,true);
    assert.equal(allowed.queue[0].status,'ready');
  });
}
