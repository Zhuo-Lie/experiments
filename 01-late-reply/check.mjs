// A tiny bounded model checker for one audio file and two transcription jobs.
// Run with Node.js 18+; no network, accounts, timers, or third-party packages.
import { pathToFileURL } from 'node:url';

export function initial() {
  return { issued: 0, active: null, pending: [], displayed: null };
}

export function enabled(state) {
  const actions = [];
  if (state.issued < 2 && state.active === null && state.displayed === null) {
    actions.push('start');
  }
  if (state.active !== null) actions.push('cancel');
  for (const id of state.pending) actions.push('reply:' + id);
  return actions;
}

export function step(state, action, policy) {
  if (policy !== 'busy' && policy !== 'identity') throw new Error('Unknown policy');
  if (!enabled(state).includes(action)) throw new Error('Action not enabled: ' + action);
  if (action === 'start') {
    const id = state.issued + 1;
    return { ...state, issued: id, active: id, pending: [...state.pending, id] };
  }
  // Cancelling locally cannot recall a reply already in transit.
  if (action === 'cancel') return { ...state, active: null };
  const id = Number(action.split(':')[1]);
  const pending = state.pending.filter(item => item !== id);
  const accept = policy === 'busy' ? state.active !== null : state.active === id;
  return accept
    ? { ...state, pending, active: null, displayed: id }
    : { ...state, pending };
}

// A new result must belong to the job that was active immediately before delivery.
export function safe(before, after) {
  return before.displayed === after.displayed || after.displayed === before.active;
}

export function check(policy, depth = 6) {
  if (!['busy', 'identity'].includes(policy)) throw new Error('Unknown policy');
  if (!Number.isInteger(depth) || depth < 0) throw new RangeError('Invalid depth');
  const queue = [{ state: initial(), trace: [] }];
  let first = null;
  let violations = 0;
  for (const { state, trace } of queue) {
    if (trace.length >= depth) continue;
    for (const action of enabled(state)) {
      const next = step(state, action, policy);
      const path = [...trace, action];
      if (!safe(state, next)) {
        violations++;
        first ??= path;
      }
      queue.push({ state: next, trace: path });
    }
  }
  return { histories: queue.length, violations, first };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  for (const policy of ['busy', 'identity']) {
    const { histories, violations, first } = check(policy);
    console.log(policy + ': ' + histories + ' histories, ' + violations + ' violations');
    if (first) console.log('  ' + first.join(' -> '));
  }
}
