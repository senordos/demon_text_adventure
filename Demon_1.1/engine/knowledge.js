export function learnCustom(state, id) {
  if (state.knownCustoms.includes(id)) return false;
  state.knownCustoms.push(id);
  return true;
}

// Restore knowledge granted by encounters completed before a teaching rule was added.
export function restoreEarnedKnowledge(state, rules = []) {
  let changed = false;
  for (const rule of rules) {
    if (state.flags?.[rule.flag] === true && learnCustom(state, rule.custom)) changed = true;
  }
  return changed;
}

export function phrasebookEntries(state, customs) {
  return state.knownCustoms.filter(id => customs[id]).map(id => customs[id]);
}
