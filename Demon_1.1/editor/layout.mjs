import { generatedMapChoices, visibleStoryChoices } from "../engine/navigation.js";

export function graphEdges(game, world, id) {
  const page = game.pages[id];
  if (!page) return [];
  const edges = [];
  if (page.autoAdvance) edges.push({destination: page.autoAdvance, label: "Automatic", kind: "automatic"});
  for (const variant of page.variants || []) {
    for (const choice of visibleStoryChoices(variant.choices || [], page, game.pages, () => true)) {
      const destination = choice.destination === "@resume" ? game.playerStart?.page : choice.destination;
      if (destination) edges.push({destination, label: choice.label, kind: "story"});
    }
  }
  for (const choice of generatedMapChoices(world, page, () => true, id)) {
    edges.push({destination: choice.destination, label: choice.label, kind: "map"});
  }
  return edges.filter(edge => game.pages[edge.destination]);
}

// Arrange reachable pages in breadth-first levels. Repeated links and cycles
// do not create duplicate nodes; disconnected components follow the main flow.
export function autoLayout(game, manifest, direction = "vertical", world = {locations:{}}) {
  const pages = game.pages || {}, ids = Object.keys(pages);
  const levels = [], seen = new Set();
  function traverse(root, startLevel) {
    if (!pages[root] || seen.has(root)) return;
    const queue = [[root, startLevel]];
    seen.add(root);
    for (let i = 0; i < queue.length; i++) {
      const [id, depth] = queue[i];
      (levels[depth] ||= []).push(id);
      const destinations = graphEdges(game, world, id).map(edge => edge.destination);
      for (const dest of destinations) {
        if (pages[dest] && !seen.has(dest)) { seen.add(dest); queue.push([dest, depth + 1]); }
      }
    }
  }
  traverse(game.playerStart?.page, 0);
  traverse(manifest.start?.splashPage, levels.length);
  traverse(manifest.start?.introductionPage, levels.length);
  for (const id of ids) traverse(id, levels.length);
  const maxCount = Math.max(1, ...levels.map(level => level.length));
  const positions = {};
  levels.forEach((level, depth) => level.forEach((id, index) => {
    const cross = 80 + (maxCount - level.length) * 140 + index * 280;
    const along = 80 + depth * 180;
    positions[id] = direction === "horizontal" ? {x: 80 + depth * 280, y: 80 + (maxCount - level.length) * 90 + index * 180} : {x: cross, y: along};
  }));
  return positions;
}
