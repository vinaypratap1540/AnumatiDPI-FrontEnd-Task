import { test } from 'node:test';
import assert from 'node:assert/strict';
import { connectionReducer as reduce, readyToSubmit, createToken } from '../src/state/connectionReducer.js';
import { createInitialState } from '../src/state/mockData.js';

const get = (s, id) => s.obligations.find((o) => o.id === id);
const run = (...actions) => actions.reduce(reduce, createInitialState());
const select = { type: 'SELECT_RESOURCE', role: 'host', id: 'h1', resourceId: 'h-r1' };
const submit = { type: 'SUBMIT', role: 'host', tokens: { h1: 'ANM-TEST' }, at: 'today' };
const approve = { type: 'CHOOSE_DECISION', role: 'guest', id: 'h1', decision: 'approved' };
const save = { type: 'SAVE_DECISIONS', role: 'guest' };
const revoke = { type: 'REVOKE', role: 'guest', at: 'today' };

test('select then submit issues a token and stays pending', () => {
  const s = run(select, submit);
  assert.equal(get(s, 'h1').submitted.token, 'ANM-TEST');
  assert.equal(get(s, 'h1').decision, 'pending');
  assert.equal(readyToSubmit(s, 'host').length, 0);
});

test('a decision applies only after Save', () => {
  assert.equal(get(run(select, submit, approve), 'h1').decision, 'pending');
  assert.equal(get(run(select, submit, approve, save), 'h1').decision, 'approved');
});

test('nobody can approve before submission or approve their own data', () => {
  assert.equal(get(run(approve), 'h1').draftDecision, null);
  assert.equal(get(run(select, submit, { ...approve, role: 'host' }), 'h1').draftDecision, null);
});

test('submitting a different resource resets the decision', () => {
  const s = run(select, submit, approve, save, { ...select, resourceId: 'h-r2' }, submit);
  assert.equal(get(s, 'h1').decision, 'pending');
});

test('after revoke every action is ignored', () => {
  const s = run(revoke);
  for (const action of [select, submit, approve, save, revoke]) {
    assert.equal(reduce(s, action), s);
  }
});

test('token format', () => {
  assert.match(createToken(), /^ANM-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}$/);
});
