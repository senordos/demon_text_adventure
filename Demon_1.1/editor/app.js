import { autoLayout, graphEdges } from "./layout.mjs";
import { pageLocationId } from "../engine/navigation.js";
const $ = id => document.getElementById(id);
const labelToggle = document.createElement("label");
const showAllLabels = document.createElement("input");
showAllLabels.type = "checkbox";
showAllLabels.id = "show-all-labels";
showAllLabels.checked = true;
labelToggle.append(showAllLabels, document.createTextNode("Show all link labels"));
document.querySelector(".toolbar").append(labelToggle);
const groupButton = document.createElement("button");
groupButton.textContent = "Group locations";
document.querySelector(".toolbar").append(groupButton);
const backButton = document.createElement("button");
backButton.textContent = "All groups"; backButton.hidden = true;
document.querySelector(".toolbar").append(backButton);
const assignButton = document.createElement("button");
assignButton.textContent = "Assign selected page to group"; assignButton.disabled = true;
document.querySelector(".toolbar").append(assignButton);
let data, name, selected, dirty = false;
let focusedGroup = null, groupView = false;
const clone = value => structuredClone(value);
function status(message) { $("status").textContent = message; }
function changed() { dirty = true; status(`${name} — unsaved changes`); }
window.addEventListener("beforeunload", e => { if (dirty) { e.preventDefault(); e.returnValue = ""; } });
async function api(path, body) { const response = await fetch(`/editor/api/${path}`, body ? {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(body)} : {}); const result = await response.json(); if (!response.ok) throw Error(result.error); return result; }
async function refresh() { const list = await api("list"); $("workspace").replaceChildren(new Option("Select a workspace", ""), ...list.workspaces.map(x => new Option(x,x))); if (name) $("workspace").value = name; }
function confirmDiscard() { return !dirty || confirm("Discard unsaved editor changes?"); }
function init(value, workspace) { data = value; name = workspace; selected = null; focusedGroup = null; groupView = false; backButton.hidden = true; assignButton.disabled = true; dirty = false; previousLayout = null; $("undo-layout").disabled = true; $("save").disabled = $("add").disabled = $("auto-layout").disabled = false; $("panel").hidden = true; $("empty").hidden = false; status(`${name} — saved`); draw(); resizeCanvas(); dataEditor(); }
$("create").onclick = async () => { if (!confirmDiscard()) return; const workspace = prompt("New workspace ID (lowercase letters, digits and hyphens):"); if (!workspace) return; const template = prompt("Template: demon or wayfinder", "demon"); if (!template) return; const blank = confirm("Start with an empty set of pages and map?\nCancel keeps the template pages."); try { init(await api("create", {name:workspace, template, blank}), workspace); await refresh(); } catch(e) { alert(e.message); } };
$("open").onclick = async () => { const workspace = $("workspace").value; if (!workspace || !confirmDiscard()) return; try { init(await api(`load/${encodeURIComponent(workspace)}`), workspace); } catch(e) { alert(e.message); } };
$("save").onclick = async () => { try { const result = await api("save", {...data, name}); init(result, name); } catch(e) { alert(e.message); } };
$("add").onclick = () => { const id = prompt("Page ID (lowercase, hyphenated):"); if (!id) return; if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) || data.game.pages[id]) return alert("Invalid or existing page ID."); data.game.pages[id] = {location:id, variants:[{art:{src:data.manifest.assets.required[0],alt:""},text:[""],choices:[]}]}; data.layout[id] = {x:100,y:100}; selected=id; changed(); draw(); panel(); };
function draw() {
  if (!data) return;
  if (groupView && !focusedGroup) return drawGroups();
  const nodes = $("nodes"), edges = $("edges"), allIds = Object.keys(data.game.pages), assignments = data.layout.__groups?.assignments || {};
  const ids = focusedGroup ? allIds.filter(id => (assignments[id] || "Ungrouped") === focusedGroup || allIds.some(source => (assignments[source] || "Ungrouped") === focusedGroup && graphEdges(data.game, data.map, source).some(edge => edge.destination === id))) : allIds;
  const search = $("search").value.toLowerCase();
  nodes.replaceChildren(); edges.replaceChildren();
  ids.forEach((id, i) => {
    if (!data.layout[id]) data.layout[id] = {x: 80 + (i % 6) * 280, y: 80 + Math.floor(i / 6) * 180};
    const p = data.layout[id], node = document.createElement("div"), title = document.createElement("strong"), label = document.createElement("small");
    node.className = "node" + (selected === id ? " selected" : ""); node.style.left = p.x + "px"; node.style.top = p.y + "px";
    node.tabIndex = 0; node.setAttribute("role", "button"); node.setAttribute("aria-label", `Edit ${id}`);
    title.textContent = data.game.pages[id].location || id; label.textContent = id; node.append(title, label);
    if (search && !`${id} ${title.textContent}`.toLowerCase().includes(search)) node.style.opacity = ".3";
    node.onclick = () => { selected = id; assignButton.disabled = false; draw(); panel(); };
    node.onkeydown = e => { if (e.key === "Enter") { selected = id; draw(); panel(); } };
    node.onpointerdown = e => {
      if (e.button !== 0) return;
      const x = e.clientX, y = e.clientY, start = clone(p), scale = Number($("zoom").value) / 100;
      node.setPointerCapture(e.pointerId);
      node.onpointermove = event => {
        let nx = start.x + (event.clientX - x) / scale, ny = start.y + (event.clientY - y) / scale;
        if ($("snap").checked) { nx = Math.round(nx / 20) * 20; ny = Math.round(ny / 20) * 20; }
        p.x = Math.max(0, nx); p.y = Math.max(0, ny); node.style.left = p.x + "px"; node.style.top = p.y + "px";
      };
      node.onpointerup = () => { node.onpointermove = null; node.onpointerup = null; if (p.x !== start.x || p.y !== start.y) { changed(); draw(); resizeCanvas(); } };
    };
    nodes.append(node);
  });
  const links = [];
  // Draw the selected page last so its outgoing links sit above other links.
  for (const id of [...ids.filter(id => id !== selected), ...ids.filter(id => id === selected)]) {
    const seen = new Set();
    for (const edge of graphEdges(data.game, data.map, id)) {
      if (!ids.includes(edge.destination) || !data.layout[edge.destination]) continue;
      const key = `${edge.destination}\0${edge.kind}\0${edge.label}`;
      if (seen.has(key)) continue;
      seen.add(key);
      links.push({from: id, to: edge.destination, label: edge.label || "Option", automatic: edge.kind === "automatic"});
    }
  }
  renderLinks(edges, links, id => {
    const element = [...nodes.children].find(node => node.getAttribute("aria-label") === `Edit ${id}`);
    const p = data.layout[id];
    return {x: p.x + (element?.offsetWidth || 190) / 2, y: p.y + (element?.offsetHeight || 74) / 2};
  });
}
function renderLinks(container, links, centre) {
  const pairs = new Map();
  for (const link of links) {
    const key = [link.from, link.to].sort().join("\0");
    if (!pairs.has(key)) pairs.set(key, []);
    pairs.get(key).push(link);
  }
  for (const group of pairs.values()) group.forEach((link, index) => {
    const a = centre(link.from), b = centre(link.to);
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    let middle;
    if (link.from === link.to) {
      const size = 100 + index * 36;
      path.setAttribute("d", `M ${a.x} ${a.y} C ${a.x + size} ${a.y - size * 2}, ${a.x - size} ${a.y - size * 2}, ${a.x} ${a.y}`);
      middle = {x:a.x, y:a.y-size*1.5};
    } else {
      const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
      // Reverse-direction edges need the same canonical normal.
      const sign = link.from < link.to ? 1 : -1;
      const offset = (index - (group.length - 1) / 2) * 55;
      const control = {x:(a.x+b.x)/2 - (b.y-a.y)/length*offset*sign, y:(a.y+b.y)/2 + (b.x-a.x)/length*offset*sign};
      path.setAttribute("d", `M ${a.x} ${a.y} Q ${control.x} ${control.y} ${b.x} ${b.y}`);
      middle = {x:(a.x+2*control.x+b.x)/4, y:(a.y+2*control.y+b.y)/4};
    }
    if (link.automatic) path.classList.add("automatic");
    if (link.from === selected) path.classList.add("selected-outgoing");
    const title = document.createElementNS("http://www.w3.org/2000/svg", "title"); title.textContent = link.label; path.append(title); container.append(path);
    if (!showAllLabels.checked && link.from !== selected) return;
    const text = document.createElementNS("http://www.w3.org/2000/svg", "text");
    text.setAttribute("x", middle.x); text.setAttribute("y", middle.y - 5); text.setAttribute("text-anchor", "middle"); text.classList.add("edge-label");
    if (link.from === selected) text.classList.add("selected-outgoing");
    text.textContent = link.label; container.append(text);
  });
}
function drawGroups() {
  const meta = data.layout.__groups, ids = Object.keys(data.game.pages), nodes = $("nodes"), edges = $("edges");
  nodes.replaceChildren(); edges.replaceChildren();
  const names = [...new Set(ids.map(id => meta.assignments[id] || "Ungrouped"))];
  const points = {};
  names.forEach((group, i) => {
    const members = ids.filter(id => (meta.assignments[id] || "Ungrouped") === group);
    const point = meta.positions[group] || {x: 80 + (i % 5) * 280, y: 80 + Math.floor(i / 5) * 180};
    points[group] = point;
    const node = document.createElement("button"); node.className = "node group-node";
    node.style.left = `${point.x}px`; node.style.top = `${point.y}px`;
    node.textContent = `${group}  ·  ${members.length} pages`;
    node.onclick = () => { focusedGroup = group; backButton.hidden = false; draw(); status(`Group: ${group} — connected pages also shown`); };
    nodes.append(node);
  });
  const seen = new Set(), links = [];
  for (const id of ids) for (const edge of graphEdges(data.game, data.map, id)) {
    const from = meta.assignments[id] || "Ungrouped", to = meta.assignments[edge.destination] || "Ungrouped", key = `${from}\0${to}`;
    if (from === to || !points[to] || seen.has(key)) continue;
    seen.add(key);
    links.push({from, to, label: `${from} → ${to}`});
  }
  renderLinks(edges, links, group => ({x: points[group].x + 95, y: points[group].y + 37}));
}
groupButton.onclick = () => {
  if (!data) return;
  if (groupView) { groupView = false; focusedGroup = null; backButton.hidden = true; groupButton.textContent = "Group locations"; draw(); return; }
  if (!data.layout.__groups) {
    const assignments = {};
    for (const [id, page] of Object.entries(data.game.pages)) {
      const location = data.map.locations?.[pageLocationId(page)];
      assignments[id] = location?.name || page.location || "Ungrouped";
    }
    data.layout.__groups = {assignments, positions:{}}; changed();
  }
  groupView = true; groupButton.textContent = "Show all pages"; draw();
};
backButton.onclick = () => { focusedGroup = null; backButton.hidden = true; draw(); };
assignButton.onclick = () => {
  if (!selected || !data.layout.__groups) { alert("Enable location groups first."); return; }
  const group = prompt("Group for this page:", data.layout.__groups.assignments[selected] || "Ungrouped");
  if (!group || !group.trim()) return;
  data.layout.__groups.assignments[selected] = group.trim(); changed(); draw();
};
showAllLabels.addEventListener("change", draw);
function field(label, value, callback, multiline=false) { const wrap=document.createElement("label"); wrap.textContent=label; const input=document.createElement(multiline?"textarea":"input"); input.value=value; if(multiline)input.rows=3; input.onchange=()=>{callback(input.value);changed()}; wrap.append(input);return wrap; }
function jsonField(label, value, callback) { return field(label, JSON.stringify(value ?? {},null,2), text=>{try{callback(JSON.parse(text))}catch(e){alert(`Invalid JSON: ${e.message}`);panel()}},true); }
function panel() { if (!selected) return; const page=data.game.pages[selected]; $("empty").hidden=true; $("panel").hidden=false; $("page-title").textContent=page.location||selected; $("page-id").value=selected; $("location").value=page.location||""; $("raw-page").value=JSON.stringify(page,null,2); const root=$("variants");root.replaceChildren(); page.variants.forEach((v,vi)=>{const box=document.createElement("section");box.className="variant";const heading=document.createElement("h3");heading.textContent=`Variant ${vi+1}`;box.append(heading,jsonField("Show when (JSON; empty means always)",v.when,value=>{v.when=value}),field("Image path",v.art.src,value=>{v.art.src=value}),field("Image description",v.art.alt||"",value=>{v.art.alt=value})); v.text.forEach((t,i)=>{const card=document.createElement("div");card.className="paragraph";if(typeof t==="string")card.append(field(`Paragraph ${i+1} — always`,t,value=>{v.text[i]=value},true));else card.append(jsonField(`Conditional paragraph ${i+1}`,t,value=>{v.text[i]=value}));const del=document.createElement("button");del.textContent="Remove paragraph";del.onclick=()=>{v.text.splice(i,1);changed();panel()};card.append(del);box.append(card)});const add=document.createElement("button");add.textContent="+ Paragraph";add.onclick=()=>{v.text.push("");changed();panel()};box.append(add); v.choices.forEach((c,i)=>{const card=document.createElement("div");card.className="choice";card.append(field(`Choice ${i+1}`,c.label||"",value=>{c.label=value}),field("Destination page ID",c.destination||"",value=>{c.destination=value;draw()}),jsonField("Choice details (conditions, effects and type)",c,value=>{v.choices[i]=value;draw()}));const del=document.createElement("button");del.textContent="Remove choice";del.onclick=()=>{v.choices.splice(i,1);changed();panel();draw()};card.append(del);box.append(card)});const addChoice=document.createElement("button");addChoice.textContent="+ Choice";addChoice.onclick=()=>{v.choices.push({label:"New choice",destination:selected});changed();panel();draw()};box.append(addChoice);root.append(box)}); }
$("location").onchange=e=>{data.game.pages[selected].location=e.target.value;changed();draw()};
$("add-variant").onclick=()=>{data.game.pages[selected].variants.push({art:{src:data.manifest.assets.required[0],alt:""},text:[""],choices:[]});changed();panel()};
$("apply-raw").onclick=()=>{try{const p=JSON.parse($("raw-page").value);if(!Array.isArray(p.variants))throw Error("Page must have variants");data.game.pages[selected]=p;changed();panel();draw()}catch(e){alert(e.message)}};
function dataEditor(){if(!data)return;const key=$("data-section").value;$("raw-data").value=JSON.stringify(key==="map"?data.map:key==="manifest"?data.manifest:data.game[key],null,2)}
$("data-section").onchange=dataEditor;$("apply-data").onclick=()=>{try{const key=$("data-section").value,value=JSON.parse($("raw-data").value);if(key==="map"||key==="manifest")data[key]=value;else data.game[key]=value;changed()}catch(e){alert(e.message)}};
$("search").oninput=draw;$("zoom").oninput=()=>{$("canvas").style.transform=`scale(${Number($("zoom").value)/100})`};$("fit").onclick=()=>{$("zoom").value=50;$("zoom").oninput();$("viewport").scrollTo(0,0)};
let previousLayout = null;
function resizeCanvas() {
  const positions = Object.values(data?.layout || {}).filter(p => Number.isFinite(p?.x) && Number.isFinite(p?.y));
  $("canvas").style.width = `${Math.max(2400, ...positions.map(p => p.x + 300))}px`;
  $("canvas").style.height = `${Math.max(1600, ...positions.map(p => p.y + 180))}px`;
}
$("auto-layout").onclick = () => {
  if (!data) return;
  if (!confirm("Arrange all pages by their story connections? You can undo this layout before saving.")) return;
  previousLayout = clone(data.layout);
  const groups = data.layout.__groups;
  data.layout = autoLayout(data.game, data.manifest, $("flow").value, data.map);
  if (groups) data.layout.__groups = groups;
  $("undo-layout").disabled = false;
  changed(); draw(); resizeCanvas();
  const root = data.layout[data.game.playerStart?.page];
  const scale = Number($("zoom").value) / 100;
  $("viewport").scrollTo(root ? Math.max(0, root.x * scale - $("viewport").clientWidth / 2 + 95 * scale) : 0, 0);
};
$("undo-layout").onclick = () => {
  if (!previousLayout) return;
  data.layout = previousLayout;
  previousLayout = null;
  $("undo-layout").disabled = true;
  changed(); draw(); resizeCanvas();
};
// Chrome/Edge report trackpad pinch as ctrl+wheel; Safari also exposes
// gesture events. Keep the point under the pointer stationary while zooming.
function zoomAt(percent, clientX, clientY) {
  const viewport = $("viewport"), slider = $("zoom");
  const oldScale = Number(slider.value) / 100;
  const next = Math.max(Number(slider.min), Math.min(Number(slider.max), Math.round(percent)));
  const rect = viewport.getBoundingClientRect();
  const x = clientX - rect.left, y = clientY - rect.top;
  const canvasX = (viewport.scrollLeft + x) / oldScale;
  const canvasY = (viewport.scrollTop + y) / oldScale;
  slider.value = next;
  slider.oninput();
  viewport.scrollLeft = canvasX * next / 100 - x;
  viewport.scrollTop = canvasY * next / 100 - y;
}
let gestureActive = false, gestureStartZoom = 100;
$("viewport").addEventListener("wheel", event => {
  if (gestureActive) return;
  if (!event.ctrlKey) {
    // Two-finger trackpad scrolling moves the viewport in both dimensions.
    event.preventDefault();
    $("viewport").scrollBy({ left: event.deltaX, top: event.deltaY });
    return;
  }
  event.preventDefault();
  zoomAt(Number($("zoom").value) * Math.exp(-event.deltaY * 0.01), event.clientX, event.clientY);
}, { passive: false });
const viewport = $("viewport");
let pan = null;
viewport.addEventListener("pointerdown", event => {
  // Node pointer events are reserved for moving nodes, not the canvas.
  if (event.button !== 0 || event.target.closest(".node")) return;
  pan = { id: event.pointerId, x: event.clientX, y: event.clientY,
    left: viewport.scrollLeft, top: viewport.scrollTop };
  viewport.setPointerCapture(event.pointerId);
  viewport.classList.add("is-panning");
  event.preventDefault();
});
viewport.addEventListener("pointermove", event => {
  if (!pan || event.pointerId !== pan.id) return;
  viewport.scrollLeft = pan.left - (event.clientX - pan.x);
  viewport.scrollTop = pan.top - (event.clientY - pan.y);
});
function endPan(event) {
  if (!pan || event.pointerId !== pan.id) return;
  pan = null;
  viewport.classList.remove("is-panning");
}
viewport.addEventListener("pointerup", endPan);
viewport.addEventListener("pointercancel", endPan);
viewport.addEventListener("lostpointercapture", endPan);
$("viewport").addEventListener("gesturestart", event => {
  event.preventDefault();
  gestureActive = true;
  gestureStartZoom = Number($("zoom").value);
}, { passive: false });
$("viewport").addEventListener("gesturechange", event => {
  event.preventDefault();
  zoomAt(gestureStartZoom * event.scale, event.clientX, event.clientY);
}, { passive: false });
$("viewport").addEventListener("gestureend", event => {
  event.preventDefault();
  gestureActive = false;
}, { passive: false });
if (location.protocol === "file:") {
  status("Open http://localhost:8112/editor/ to connect to the editor server.");
  $("create").disabled = $("open").disabled = true;
} else {
  refresh().then(async () => {
    if ([...$("workspace").options].some(option => option.value === "demon-working")) {
      $("workspace").value = "demon-working";
      init(await api("load/demon-working"), "demon-working");
    }
  }).catch(e=>status(`Cannot connect to the editor server: ${e.message}`));
}
