import assert from 'node:assert/strict';
import test from 'node:test';
import { check, initial, step } from './check.mjs';

const replay = (actions, policy = 'identity') =>
  actions.reduce((state, action) => step(state, action, policy), initial());

test('the earliest failure needs four steps', () => {
  assert.equal(check('busy', 3).violations, 0);
  assert.deepEqual(check('busy', 4).first, ['start', 'cancel', 'start', 'reply:1']);
});

test('identity keeps the new job active after a stale reply', () => {
  const trace = ['start', 'cancel', 'start', 'reply:1'];
  assert.equal(replay(trace, 'busy').displayed, 1);
  assert.deepEqual(replay(trace), { issued: 2, active: 2, pending: [2], displayed: null });
  assert.equal(replay([...trace, 'reply:2']).displayed, 2);
});

test('a late reply cannot replace the completed result', () => {
  const trace = ['start', 'cancel', 'start', 'reply:2', 'reply:1'];
  assert.equal(replay(trace).displayed, 2);
});

test('normal delivery still works and cancellation is respected', () => {
  assert.equal(replay(['start', 'reply:1']).displayed, 1);
  assert.equal(replay(['start', 'cancel', 'reply:1']).displayed, null);
});

test('all replies can be delayed past cancellation of both jobs', () => {
  const trace = ['start', 'cancel', 'start', 'cancel', 'reply:2', 'reply:1'];
  assert.equal(replay(trace).displayed, null);
  const result = check('identity', 6);
  assert.equal(result.violations, 0);
  assert.ok(result.histories > 1);
});

test('unreachable actions and invalid bounds are rejected', () => {
  assert.throws(() => replay(['reply:2']), /not enabled/);
  assert.throws(() => check('identity', -1), RangeError);
  assert.throws(() => check('unknown'), /Unknown policy/);
});
