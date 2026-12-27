// A held item must always be carried; choosing one never removes it from inventory.
export function normaliseHeldItem(state) {
  state.heldItem = typeof state.heldItem === "string" && state.inventory.includes(state.heldItem) ? state.heldItem : null;
  return state;
}

export function holdItem(state, id) {
  if (!state.inventory.includes(id)) return false;
  state.heldItem = id;
  return true;
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter(item => item !== id);
  normaliseHeldItem(state);
}

export function matchesHeldCondition(requirements, state) {
  return (requirements.heldItem === undefined || state.heldItem === requirements.heldItem) &&
    (requirements.heldItemNotIn === undefined || !requirements.heldItemNotIn.includes(state.heldItem));
}

export function heldOffer(choice, state, items) {
  const id = state.heldItem;
  if (!id || !state.inventory.includes(id)) return { label: "Choose an item to offer", action: "inventory" };
  const label = `Offer ${choice.offerTarget} ${items[id]?.name ?? id}`;
  if (id === choice.successItem) return { label, action: "success" };
  return { label, action: "reject", response: choice.offerResponses?.[id] ?? choice.defaultResponse };
}
