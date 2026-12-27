// Pure navigation rules shared by the browser runtime and package tests.
export function pageLocationId(page) {
  return page.worldLocation ?? page.location?.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function normaliseExit(exit) { return typeof exit === "string" ? { to: exit } : exit; }

export function resumePage(resume, start, playerStart) {
  return [start.splashPage, start.introductionPage].includes(resume.page) ? playerStart.page : resume.page;
}

export function resumeChoiceLabel(choice, resume, playerStart, start) {
  if (choice.destination !== "@resume" || !choice.resumeLabel) return choice.label;
  const freshPage = [start.splashPage, start.introductionPage, playerStart.page].includes(resume.page);
  const fields = ["gold", "health", "inventory", "knownCustoms", "flags", "puzzles", "heldItem"];
  const fresh = freshPage && fields.every(key => JSON.stringify(resume[key] ?? (key === "inventory" || key === "knownCustoms" ? [] : key === "flags" || key === "puzzles" ? {} : null)) === JSON.stringify(playerStart[key] ?? (key === "inventory" || key === "knownCustoms" ? [] : key === "flags" || key === "puzzles" ? {} : null)));
  return fresh ? choice.label : choice.resumeLabel;
}

// Keep scene interactions, while generated map exits replace old cross-street shortcuts.
export function visibleStoryChoices(choices, page, pages, meetsRequirements) {
  const from = pageLocationId(page);
  return choices.filter(c => meetsRequirements(c.showWhen)).filter(c => {
    const target = pages[c.destination], to = target && pageLocationId(target);
    return !target || !from || !to || from === to || c.navigation === "travel";
  });
}

export function generatedMapChoices(world, page, meetsRequirements, pageId) {
  if (page.mapExits === false) return [];
  if (page.worldLocation && pageId && world.locations[page.worldLocation]?.entryPage !== pageId) {
    const street = world.locations[page.worldLocation];
    return street ? [{ label: "Return to " + street.name, destination: street.entryPage, navigation: "travel", mapDestination: page.worldLocation }] : [];
  }
  const location = world.locations[pageLocationId(page)];
  if (!location) return [];
  return location.exits.map(normaliseExit).map(exit => {
    const destination = world.locations[exit.to];
    const locked = !meetsRequirements(exit.requires ?? {});
    return { label: "Go to " + destination.name + (locked ? " (locked)" : ""), destination: exit.entryPage ?? destination.entryPage, requires: exit.requires, blockedHint: exit.blockedHint ?? "Something is still missing.", navigation: "travel", mapDestination: exit.to };
  });
}

export function validateWorldMap(world, pages, validateRequirements) {
  if (!world?.locations) throw Error("Game content needs a world map.");
  for (const [id, node] of Object.entries(world.locations)) {
    if (!node.name || !node.entryPage || !pages[node.entryPage] || !Array.isArray(node.exits)) throw Error("Map location '" + id + "' needs name, entryPage, and exits.");
    if (!Number.isFinite(node.position?.x) || !Number.isFinite(node.position?.y)) throw Error("Map location '" + id + "' needs numeric marker coordinates.");
    const nodePageLocation = pageLocationId(pages[node.entryPage]);
    if (nodePageLocation && nodePageLocation !== id) throw Error("Map location '" + id + "' has an entry page for a different location.");
    for (const place of node.places ?? []) {
      if (!place.id || !place.label || !pages[place.page]) throw Error("Place on map location '" + id + "' needs id, label, and a valid page.");
      const placeLocation = pageLocationId(pages[place.page]);
      if (placeLocation && placeLocation !== id) throw Error("Place '" + place.id + "' belongs to a different map location.");
      if (!["scene-controlled", "always"].includes(place.visibility ?? "scene-controlled")) throw Error("Place '" + place.id + "' has unsupported visibility.");
    }
    for (const raw of node.exits) {
      const edge = normaliseExit(raw), target = world.locations[edge.to];
      if (!target) throw Error("Map location '" + id + "' exits to unknown location '" + edge.to + "'.");
      if (edge.entryPage && !pages[edge.entryPage]) throw Error("Map exit from '" + id + "' names an unknown entry page.");
      if (edge.entryPage) { const entryLocation = pageLocationId(pages[edge.entryPage]); if (entryLocation && entryLocation !== edge.to) throw Error("Map exit '" + id + "' → '" + edge.to + "' has an entry page for a different location."); }
      validateRequirements(edge.requires, "Map exit from '" + id + "'");
      if (!target.exits.some(back => normaliseExit(back).to === id)) throw Error("Map exit '" + id + "' → '" + edge.to + "' must be reciprocal.");
    }
  }
}
