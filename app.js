const canvas = document.querySelector("#stageCanvas");
const ctx = canvas.getContext("2d");

const els = {
  appShell: document.querySelector(".app-shell"),
  workspace: document.querySelector("#workspace"),
  stagePanel: document.querySelector(".stage-panel"),
  navItems: document.querySelectorAll(".nav-item"),
  sceneTools: document.querySelector(".scene-tools"),
  canvasWrap: document.querySelector(".canvas-wrap"),
  logicWrap: document.querySelector("#logicWrap"),
  logicBoard: document.querySelector("#logicBoard"),
  projectMeta: document.querySelector("#projectMeta"),
  promptInput: document.querySelector("#promptInput"),
  generateBtn: document.querySelector("#generateBtn"),
  templateGrid: document.querySelector("#templateGrid"),
  templateCount: document.querySelector("#templateCount"),
  assetList: document.querySelector("#assetList"),
  inspector: document.querySelector("#inspector"),
  eventList: document.querySelector("#eventList"),
  codePreview: document.querySelector("#codePreview"),
  goalInput: document.querySelector("#goalInput"),
  timeInput: document.querySelector("#timeInput"),
  hpInput: document.querySelector("#hpInput"),
  difficultyInput: document.querySelector("#difficultyInput"),
  difficultyPill: document.querySelector("#difficultyPill"),
  entityCount: document.querySelector("#entityCount"),
  scoreRule: document.querySelector("#scoreRule"),
  zoomLabel: document.querySelector("#zoomLabel"),
  modeLabel: document.querySelector("#modeLabel"),
  addEntityBtn: document.querySelector("#addEntityBtn"),
  deleteBtn: document.querySelector("#deleteBtn"),
  saveBtn: document.querySelector("#saveBtn"),
  resetBtn: document.querySelector("#resetBtn"),
  runBtn: document.querySelector("#runBtn"),
  exportBtn: document.querySelector("#exportBtn"),
  toast: document.querySelector("#toast"),
  exportDialog: document.querySelector("#exportDialog"),
  exportText: document.querySelector("#exportText"),
  closeDialogBtn: document.querySelector("#closeDialogBtn"),
  copyExportBtn: document.querySelector("#copyExportBtn"),
  downloadExportBtn: document.querySelector("#downloadExportBtn"),
  addRuleBtn: document.querySelector("#addRuleBtn"),
  runOverlay: document.querySelector("#runOverlay"),
  runTitle: document.querySelector("#runTitle"),
  metricScore: document.querySelector("#metricScore"),
  metricTime: document.querySelector("#metricTime"),
  metricHp: document.querySelector("#metricHp"),
  statusScene: document.querySelector("#statusScene"),
  addLogicNodeBtn: document.querySelector("#addLogicNodeBtn"),
  inspectorSectionTitle: document.querySelector("#inspectorSectionTitle"),
  eventsSectionTitle: document.querySelector("#eventsSectionTitle"),
  dockOverlay: document.querySelector("#dockOverlay"),
  dockHint: document.querySelector("#dockHint"),
  dockZones: document.querySelectorAll("[data-dock-zone]"),
};

const STORAGE_KEY = "gameforge-studio-demo-state";
const CELL = 40;
const MIN_ZOOM = 0.45;
const MAX_ZOOM = 2.8;
const MIN_CENTER_WIDTH = 360;
const MIN_CENTER_HEIGHT = 220;
const MIN_LEFT_WIDTH = 180;
const MAX_LEFT_WIDTH = 520;
const MIN_RIGHT_WIDTH = 220;
const MAX_RIGHT_WIDTH = 560;
const MIN_TOPBAR_HEIGHT = 48;
const MAX_TOPBAR_HEIGHT = 120;
const MIN_ASSET_HEIGHT = 92;
const MAX_ASSET_HEIGHT = 360;
const TYPES = {
  player: { label: "玩家", color: "#4f8d58" },
  enemy: { label: "敌人", color: "#ef4444" },
  collectible: { label: "拾取物", color: "#d6ff5f" },
  obstacle: { label: "地形", color: "#c8c8c2" },
  goal: { label: "目标", color: "#3b82f6" },
};

const DIFFICULTY_NAMES = {
  easy: "简单",
  normal: "普通",
  hard: "困难",
};

const DOCK_PANELS = ["hierarchy", "stage", "inspector", "assets"];
const DOCK_PANEL_NAMES = {
  hierarchy: "层级树",
  stage: "编辑器窗口",
  inspector: "右侧窗口",
  assets: "项目资源",
};
const DOCK_SIDE_NAMES = {
  top: "上方",
  right: "右侧",
  bottom: "下方",
  left: "左侧",
};

const templates = [
  {
    id: "collector",
    icon: "⭐",
    title: "收集闯关",
    desc: "移动、拾取、计时胜利",
    prompt: "做一个收集星星、躲避怪物、30秒通关的小游戏",
    project: () => ({
      name: "星星冲刺",
      type: "collector",
      background: "#efefec",
      rules: { goal: 6, timeLimit: 30, playerHp: 3, difficulty: "normal" },
      events: [
        { id: uid("evt"), name: "拾取星星", trigger: "onCollect", action: "score += 1" },
        { id: uid("evt"), name: "碰撞敌人", trigger: "onHitEnemy", action: "hp -= 1" },
        { id: uid("evt"), name: "胜利条件", trigger: "score >= goal", action: "showWin()" },
      ],
      entities: [
        entity("player", "英雄角色_v2", "🧑‍🚀", 120, 320, { speed: 4, hp: 3 }),
        entity("enemy", "巡逻敌人_01", "👾", 560, 160, { speed: 2, damage: 1, path: "horizontal" }),
        entity("enemy", "追踪敌人_01", "💀", 700, 460, { speed: 1.4, damage: 1, path: "chase" }),
        entity("collectible", "星星拾取物_A", "⭐", 260, 180, { score: 1 }),
        entity("collectible", "星星拾取物_B", "⭐", 440, 320, { score: 1 }),
        entity("collectible", "星星拾取物_C", "⭐", 760, 240, { score: 1 }),
        entity("collectible", "星星拾取物_D", "⭐", 220, 500, { score: 1 }),
        entity("collectible", "星星拾取物_E", "⭐", 620, 520, { score: 1 }),
        entity("collectible", "星星拾取物_F", "⭐", 820, 430, { score: 1 }),
        entity("obstacle", "北侧地形", "⬛", 360, 260, { width: 120, height: 34 }),
        entity("obstacle", "南侧地形", "⬛", 580, 380, { width: 34, height: 120 }),
        entity("goal", "出口门", "🚪", 860, 90, { score: 0 }),
      ],
    }),
  },
  {
    id: "shooter",
    icon: "🚀",
    title: "弹幕射击",
    desc: "飞船、敌机、能量补给",
    prompt: "做一个太空射击小游戏，玩家打敌机，收集能量补给",
    project: () => ({
      name: "轨道射击",
      type: "shooter",
      background: "#efefec",
      rules: { goal: 8, timeLimit: 45, playerHp: 5, difficulty: "hard" },
      events: [
        { id: uid("evt"), name: "发射子弹", trigger: "spaceDown", action: "spawnProjectile()" },
        { id: uid("evt"), name: "击毁敌人", trigger: "enemyHp <= 0", action: "score += 1" },
        { id: uid("evt"), name: "拾取电池", trigger: "onCollect", action: "fireRate += 1" },
      ],
      entities: [
        entity("player", "玩家飞船", "🚀", 130, 320, { speed: 5, hp: 5 }),
        entity("enemy", "侦察无人机", "🛸", 720, 160, { speed: 2.3, damage: 1, path: "vertical" }),
        entity("enemy", "护卫无人机", "👽", 780, 330, { speed: 1.8, damage: 1, path: "horizontal" }),
        entity("enemy", "母舰节点", "🛰️", 820, 500, { speed: 1.2, damage: 2, path: "vertical" }),
        entity("collectible", "电池拾取物", "🔋", 360, 160, { score: 1 }),
        entity("collectible", "能量核心", "💠", 520, 430, { score: 2 }),
        entity("obstacle", "岩石_A.obj", "🪨", 460, 280, { width: 76, height: 76 }),
      ],
    }),
  },
  {
    id: "starwars",
    icon: "🌌",
    title: "星球大战",
    desc: "战机、光束、护盾、超空间",
    prompt: "做一个星球大战风格的太空射击小游戏，驾驶战机发射光束，收集原力水晶，躲避敌机并进入超空间",
    project: () => ({
      name: "星球大战模板",
      type: "starwars",
      background: "#efefec",
      rules: { goal: 7, timeLimit: 60, playerHp: 4, difficulty: "hard" },
      events: [
        { id: uid("evt"), name: "发射光束", trigger: "spaceDown", action: "spawnBlaster()" },
        { id: uid("evt"), name: "击落敌机", trigger: "enemyHp <= 0", action: "score += 1" },
        { id: uid("evt"), name: "拾取原力水晶", trigger: "onCollect", action: "shield += 1" },
        { id: uid("evt"), name: "护盾破裂", trigger: "shield <= 0", action: "hp -= 1" },
        { id: uid("evt"), name: "进入超空间", trigger: "onReachPortal", action: "jumpToHyperspace()" },
      ],
      entities: [
        entity("player", "反抗军星际战机", "🚀", 110, 320, { speed: 5.2, hp: 4 }),
        entity("enemy", "帝国无人机_A", "🛸", 650, 150, { speed: 2.3, damage: 1, path: "vertical" }),
        entity("enemy", "暗影战机_B", "👾", 760, 330, { speed: 1.8, damage: 1, path: "horizontal" }),
        entity("enemy", "巡航拦截机_C", "🛰️", 700, 510, { speed: 1.5, damage: 2, path: "vertical" }),
        entity("collectible", "原力水晶_01", "💠", 300, 170, { score: 1 }),
        entity("collectible", "原力水晶_02", "💠", 430, 430, { score: 1 }),
        entity("collectible", "护盾能量_03", "🔷", 570, 260, { score: 2 }),
        entity("collectible", "导航信标_04", "✨", 820, 430, { score: 1 }),
        entity("obstacle", "小行星带_A", "🪨", 410, 300, { width: 94, height: 74 }),
        entity("obstacle", "太空残骸_B", "⬛", 560, 120, { width: 116, height: 32 }),
        entity("obstacle", "能量屏障_C", "🟦", 580, 520, { width: 34, height: 130 }),
        entity("goal", "超空间跳跃点", "🌀", 900, 320, { score: 0 }),
      ],
    }),
  },
  {
    id: "platform",
    icon: "🍄",
    title: "平台跳跃",
    desc: "平台、金币、出口",
    prompt: "做一个平台跳跃小游戏，收金币，碰到蘑菇会掉血",
    project: () => ({
      name: "口袋平台",
      type: "platform",
      background: "#efefec",
      rules: { goal: 5, timeLimit: 60, playerHp: 4, difficulty: "normal" },
      events: [
        { id: uid("evt"), name: "接触地面", trigger: "onGround", action: "allowJump()" },
        { id: uid("evt"), name: "拾取金币", trigger: "onCollect", action: "score += coin.value" },
        { id: uid("evt"), name: "进入大门", trigger: "onTouchGoal", action: "loadNextLevel()" },
      ],
      entities: [
        entity("player", "英雄角色_v2", "🏃", 110, 500, { speed: 4, hp: 4 }),
        entity("enemy", "蘑菇敌人", "🍄", 520, 510, { speed: 1.3, damage: 1, path: "horizontal" }),
        entity("collectible", "金币_A", "🪙", 300, 420, { score: 1 }),
        entity("collectible", "金币_B", "🪙", 480, 300, { score: 1 }),
        entity("collectible", "金币_C", "🪙", 650, 220, { score: 1 }),
        entity("collectible", "金币_D", "🪙", 760, 420, { score: 1 }),
        entity("collectible", "金币_E", "🪙", 850, 300, { score: 1 }),
        entity("obstacle", "地形_地面", "🟫", 480, 590, { width: 860, height: 42 }),
        entity("obstacle", "北侧地形", "🟫", 310, 465, { width: 180, height: 28 }),
        entity("obstacle", "南侧地形", "🟫", 560, 345, { width: 180, height: 28 }),
        entity("obstacle", "东侧地形", "🟫", 790, 465, { width: 180, height: 28 }),
        entity("goal", "出口门", "🚪", 880, 245, { score: 0 }),
      ],
    }),
  },
  {
    id: "mario",
    icon: "🧱",
    title: "超级玛丽",
    desc: "水管、砖块、金币、旗帜",
    prompt: "做一个超级玛丽风格的平台跳跃小游戏，顶砖块、收金币、踩怪、进水管通关",
    project: () => ({
      name: "超级玛丽模板",
      type: "mario",
      background: "#efefec",
      rules: { goal: 12, timeLimit: 90, playerHp: 3, difficulty: "normal" },
      events: [
        { id: uid("evt"), name: "拾取金币", trigger: "onCollect", action: "score += coin.value" },
        { id: uid("evt"), name: "踩踏敌人", trigger: "onStompEnemy", action: "stompEnemy()" },
        { id: uid("evt"), name: "顶出道具", trigger: "onBreakBrick", action: "spawnPowerUp()" },
        { id: uid("evt"), name: "进入水管", trigger: "onEnterPipe", action: "loadBonusRoom()" },
        { id: uid("evt"), name: "终点旗帜", trigger: "onReachFlag", action: "showWin()" },
      ],
      entities: [
        entity("player", "红帽跳跃英雄", "🏃", 100, 500, { speed: 4.6, hp: 3 }),
        entity("enemy", "栗子怪_A", "🍄", 390, 522, { speed: 1.2, damage: 1, path: "horizontal" }),
        entity("enemy", "龟壳敌人_B", "🐢", 650, 522, { speed: 1.0, damage: 1, path: "horizontal" }),
        entity("collectible", "金币_01", "🪙", 250, 380, { score: 1 }),
        entity("collectible", "金币_02", "🪙", 310, 380, { score: 1 }),
        entity("collectible", "金币_03", "🪙", 510, 260, { score: 1 }),
        entity("collectible", "金币_04", "🪙", 570, 260, { score: 1 }),
        entity("collectible", "金币_05", "🪙", 790, 360, { score: 1 }),
        entity("obstacle", "地面_砖块长条", "🟫", 480, 590, { width: 920, height: 44 }),
        entity("obstacle", "问号砖块_01", "❓", 300, 430, { width: 46, height: 46, score: 1 }),
        entity("obstacle", "砖块平台_上层", "🧱", 540, 315, { width: 150, height: 34 }),
        entity("obstacle", "水管入口", "🟩", 740, 510, { width: 74, height: 120 }),
        entity("goal", "终点旗帜", "🚩", 890, 470, { score: 0 }),
      ],
    }),
  },
  {
    id: "defense",
    icon: "🏰",
    title: "防守波次",
    desc: "基地、路线、怪物潮",
    prompt: "做一个塔防小游戏，玩家保护基地，怪物沿路线前进",
    project: () => ({
      name: "小型防守",
      type: "defense",
      background: "#efefec",
      rules: { goal: 10, timeLimit: 50, playerHp: 10, difficulty: "easy" },
      events: [
        { id: uid("evt"), name: "生成波次", trigger: "every 4s", action: "spawnEnemy()" },
        { id: uid("evt"), name: "防御塔攻击", trigger: "enemyInRange", action: "dealDamage(tower.atk)" },
        { id: uid("evt"), name: "基地受击", trigger: "enemyReachBase", action: "hp -= 1" },
      ],
      entities: [
        entity("player", "基地核心", "🏰", 820, 320, { speed: 0, hp: 10 }),
        entity("enemy", "波次敌人_A", "👹", 120, 180, { speed: 1.4, damage: 1, path: "horizontal" }),
        entity("enemy", "波次敌人_B", "👺", 160, 420, { speed: 1.7, damage: 1, path: "horizontal" }),
        entity("collectible", "金币拾取物", "💰", 470, 320, { score: 2 }),
        entity("obstacle", "箭塔", "🏹", 350, 210, { width: 64, height: 64, damage: 2 }),
        entity("obstacle", "炮塔", "💣", 560, 430, { width: 64, height: 64, damage: 4 }),
        entity("goal", "出生点", "🚩", 80, 320, { score: 0 }),
      ],
    }),
  },
];

let state = {
  project: templates[0].project(),
  currentPage: "scene",
  selectedId: null,
  selectedLogicId: null,
  mode: "select",
  activeTemplate: "collector",
  isRunning: false,
  run: null,
  keys: new Set(),
  drag: null,
  pan: null,
  dockDrag: null,
  dockLayout: { mode: "classic", order: ["hierarchy", "stage", "inspector", "assets"] },
  layoutResize: null,
  viewport: { zoom: 1, offsetX: 0, offsetY: 0 },
  toastTimer: 0,
};
state.selectedId = state.project.entities.find((item) => item.type === "player")?.id || null;
state.selectedLogicId = state.project.events[0]?.id || null;
ensureLogicTree(state.project.events);

function uid(prefix) {
  return `${prefix}_${Math.random().toString(36).slice(2, 9)}`;
}

function entity(type, name, sprite, x, y, extra = {}) {
  const base = {
    id: uid("ent"),
    type,
    name,
    sprite,
    x,
    y,
    width: type === "obstacle" ? 72 : 44,
    height: type === "obstacle" ? 44 : 44,
    speed: type === "enemy" ? 1.5 : type === "player" ? 4 : 0,
    damage: type === "enemy" ? 1 : 0,
    score: type === "collectible" ? 1 : 0,
    color: TYPES[type]?.color || "#667085",
    path: type === "enemy" ? "horizontal" : "none",
    visible: true,
  };
  return { ...base, ...extra };
}

function selectedEntity() {
  return state.project.entities.find((item) => item.id === state.selectedId) || null;
}

function selectedLogicEvent() {
  return findLogicNode(state.selectedLogicId);
}

function ensureLogicTree(nodes = state.project.events) {
  nodes.forEach((item) => {
    if (!Array.isArray(item.children)) item.children = [];
    ensureLogicTree(item.children);
  });
  return nodes;
}

function findLogicNode(id, nodes = state.project.events) {
  if (!id) return null;
  for (const item of nodes) {
    if (item.id === id) return item;
    const child = findLogicNode(id, item.children || []);
    if (child) return child;
  }
  return null;
}

function flattenLogicTree(nodes = state.project.events, level = 0, parentId = null, output = []) {
  nodes.forEach((item) => {
    output.push({ item, level, parentId });
    flattenLogicTree(item.children || [], level + 1, item.id, output);
  });
  return output;
}

function createLogicNode(name = "新事件") {
  return {
    id: uid("evt"),
    name,
    trigger: "onCondition",
    action: "runAction()",
    children: [],
  };
}

function removeLogicNode(id, nodes = state.project.events) {
  const index = nodes.findIndex((item) => item.id === id);
  if (index >= 0) {
    nodes.splice(index, 1);
    return true;
  }
  return nodes.some((item) => removeLogicNode(id, item.children || []));
}

function setPage(page) {
  if (!["scene", "logic"].includes(page)) {
    showToast("该页面稍后补充");
    return;
  }
  state.currentPage = page;
  els.navItems.forEach((button) => {
    button.classList.toggle("active", button.dataset.page === page);
  });
  els.canvasWrap?.classList.toggle("hidden", page !== "scene");
  els.sceneTools?.classList.toggle("hidden", page !== "scene");
  els.logicWrap?.classList.toggle("hidden", page !== "logic");
  if (page === "logic" && !selectedLogicEvent()) {
    state.selectedLogicId = state.project.events[0]?.id || null;
  }
  renderInspector();
  renderEvents();
  renderLogicBoard();
  renderCodePreview();
  draw();
}

function applyDockLayout() {
  if (!els.workspace) return;
  els.workspace.classList.remove("layout-classic", "layout-row", "layout-column");
  els.workspace.classList.add(`layout-${state.dockLayout.mode}`);
  DOCK_PANELS.forEach((panel) => {
    const node = document.querySelector(`[data-dock-panel="${panel}"]`);
    if (!node) return;
    const order = state.dockLayout.order.indexOf(panel);
    node.style.order = order < 0 ? 0 : order;
  });
  window.requestAnimationFrame(draw);
}

function beginPanelDockDrag(panel, event) {
  if (event.button !== 0 || state.layoutResize || state.pan || state.drag) return;
  const interactive = event.target.closest("button, input, select, textarea, a");
  if (interactive && interactive !== event.currentTarget && !interactive.hasAttribute("data-dock-handle")) return;

  event.preventDefault();
  state.dockDrag = {
    panel,
    handle: event.currentTarget,
    startX: event.clientX,
    startY: event.clientY,
    moved: false,
    side: null,
  };
  document.body.classList.add("is-docking");
  els.workspace?.classList.add("is-docking");
  els.dockOverlay?.classList.remove("hidden");
  setActiveDockZone(null);
  updateDockHint(panel, null);
  try {
    event.currentTarget.setPointerCapture(event.pointerId);
  } catch {}
}

function updatePanelDockDrag(event) {
  if (!state.dockDrag) return;
  const dx = event.clientX - state.dockDrag.startX;
  const dy = event.clientY - state.dockDrag.startY;
  state.dockDrag.moved = state.dockDrag.moved || Math.hypot(dx, dy) > 5;
  const side = nearestDockSide(event.clientX, event.clientY);
  state.dockDrag.side = side;
  setActiveDockZone(side);
  updateDockHint(state.dockDrag.panel, side);
}

function endPanelDockDrag(event) {
  if (!state.dockDrag) return;
  const drag = state.dockDrag;
  if (drag.moved && drag.side) {
    dockPanelToSide(drag.panel, drag.side);
  }
  try {
    drag.handle?.releasePointerCapture(event.pointerId);
  } catch {}
  document.body.classList.remove("is-docking");
  els.workspace?.classList.remove("is-docking");
  els.dockOverlay?.classList.add("hidden");
  setActiveDockZone(null);
  state.dockDrag = null;
}

function cancelPanelDockDrag() {
  if (!state.dockDrag) return;
  document.body.classList.remove("is-docking");
  els.workspace?.classList.remove("is-docking");
  els.dockOverlay?.classList.add("hidden");
  setActiveDockZone(null);
  state.dockDrag = null;
}

function nearestDockSide(clientX, clientY) {
  const rect = els.workspace?.getBoundingClientRect();
  if (!rect) return null;
  const outside = clientX < rect.left - 24 || clientX > rect.right + 24 || clientY < rect.top - 24 || clientY > rect.bottom + 24;
  if (outside) return null;
  const distances = [
    ["top", Math.abs(clientY - rect.top)],
    ["right", Math.abs(rect.right - clientX)],
    ["bottom", Math.abs(rect.bottom - clientY)],
    ["left", Math.abs(clientX - rect.left)],
  ];
  distances.sort((a, b) => a[1] - b[1]);
  return distances[0][0];
}

function setActiveDockZone(side) {
  els.dockZones.forEach((zone) => {
    zone.classList.toggle("active", zone.dataset.dockZone === side);
  });
}

function updateDockHint(panel, side) {
  if (!els.dockHint) return;
  const panelName = DOCK_PANEL_NAMES[panel] || "面板";
  if (!side) {
    els.dockHint.textContent = `${panelName} 准备停靠`;
    return;
  }
  const modeName = side === "top" || side === "bottom" ? "上下排列" : "左右排列";
  els.dockHint.textContent = `${panelName} → ${DOCK_SIDE_NAMES[side]} · ${modeName}`;
}

function dockPanelToSide(panel, side) {
  const mode = side === "top" || side === "bottom" ? "column" : "row";
  const order = state.dockLayout.order.filter((item) => item !== panel);
  if (side === "top" || side === "left") order.unshift(panel);
  else order.push(panel);
  state.dockLayout = { mode, order };
  applyDockLayout();
  showToast(`${DOCK_PANEL_NAMES[panel]}已切换到${DOCK_SIDE_NAMES[side]}`);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function hitTest(x, y) {
  for (let i = state.project.entities.length - 1; i >= 0; i -= 1) {
    const item = state.project.entities[i];
    if (!item.visible) continue;
    const w = item.width || 44;
    const h = item.height || 44;
    if (x >= item.x - w / 2 && x <= item.x + w / 2 && y >= item.y - h / 2 && y <= item.y + h / 2) {
      return item;
    }
  }
  return null;
}

function canvasPoint(event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * canvas.width,
    y: ((event.clientY - rect.top) / rect.height) * canvas.height,
  };
}

function screenToWorld(point) {
  const { zoom, offsetX, offsetY } = state.viewport;
  return {
    x: (point.x - offsetX) / zoom,
    y: (point.y - offsetY) / zoom,
  };
}

function applyViewportTransform() {
  ctx.translate(state.viewport.offsetX, state.viewport.offsetY);
  ctx.scale(state.viewport.zoom, state.viewport.zoom);
}

function resetViewport() {
  state.viewport = { zoom: 1, offsetX: 0, offsetY: 0 };
  updateZoomLabel();
}

function updateZoomLabel() {
  if (els.zoomLabel) els.zoomLabel.textContent = `缩放 ${Math.round(state.viewport.zoom * 100)}%`;
}

function zoomAt(screenPoint, deltaY) {
  const current = state.viewport.zoom;
  const factor = deltaY < 0 ? 1.12 : 1 / 1.12;
  const next = clamp(current * factor, MIN_ZOOM, MAX_ZOOM);
  if (next === current) return;
  const worldPoint = screenToWorld(screenPoint);
  state.viewport.zoom = next;
  state.viewport.offsetX = screenPoint.x - worldPoint.x * next;
  state.viewport.offsetY = screenPoint.y - worldPoint.y * next;
  updateZoomLabel();
  draw();
}

function cssPx(name) {
  return Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0;
}

function setCssPx(name, value) {
  document.documentElement.style.setProperty(name, `${Math.round(value)}px`);
}

function beginLayoutResize(edge, event) {
  event.preventDefault();
  event.stopPropagation();
  const target = event.currentTarget;
  state.layoutResize = {
    edge,
    target,
    startX: event.clientX,
    startY: event.clientY,
    leftWidth: cssPx("--left-panel-width"),
    rightWidth: cssPx("--right-panel-width"),
    topbarHeight: cssPx("--topbar-height"),
    assetHeight: cssPx("--asset-dock-height"),
  };
  target.classList.add("active");
  els.stagePanel?.classList.add("is-resizing");
  try {
    target.setPointerCapture(event.pointerId);
  } catch {}
}

function updateLayoutResize(event) {
  if (!state.layoutResize) return;
  const resize = state.layoutResize;
  const dx = event.clientX - resize.startX;
  const dy = event.clientY - resize.startY;
  const availableWidth = window.innerWidth;
  const availableHeight = window.innerHeight;

  if (resize.edge === "left") {
    const maxLeft = Math.min(MAX_LEFT_WIDTH, availableWidth - resize.rightWidth - MIN_CENTER_WIDTH);
    setCssPx("--left-panel-width", clamp(resize.leftWidth + dx, MIN_LEFT_WIDTH, maxLeft));
  }

  if (resize.edge === "right") {
    const maxRight = Math.min(MAX_RIGHT_WIDTH, availableWidth - cssPx("--left-panel-width") - MIN_CENTER_WIDTH);
    setCssPx("--right-panel-width", clamp(resize.rightWidth - dx, MIN_RIGHT_WIDTH, maxRight));
  }

  if (resize.edge === "top") {
    const maxTop = Math.min(MAX_TOPBAR_HEIGHT, availableHeight - resize.assetHeight - cssPx("--statusbar-height") - MIN_CENTER_HEIGHT);
    setCssPx("--topbar-height", clamp(resize.topbarHeight + dy, MIN_TOPBAR_HEIGHT, maxTop));
  }

  if (resize.edge === "bottom") {
    const maxAsset = Math.min(MAX_ASSET_HEIGHT, availableHeight - cssPx("--topbar-height") - cssPx("--statusbar-height") - MIN_CENTER_HEIGHT);
    setCssPx("--asset-dock-height", clamp(resize.assetHeight - dy, MIN_ASSET_HEIGHT, maxAsset));
  }

  draw();
}

function endLayoutResize(event) {
  if (!state.layoutResize) return;
  const resize = state.layoutResize;
  resize.target?.classList.remove("active");
  els.stagePanel?.classList.remove("is-resizing");
  try {
    resize.target?.releasePointerCapture(event.pointerId);
  } catch {}
  state.layoutResize = null;
}

function beginPan(event) {
  event.preventDefault();
  const screenPoint = canvasPoint(event);
  state.pan = {
    startX: screenPoint.x,
    startY: screenPoint.y,
    offsetX: state.viewport.offsetX,
    offsetY: state.viewport.offsetY,
  };
  els.stagePanel?.classList.add("is-panning");
  try {
    canvas.setPointerCapture(event.pointerId);
  } catch {}
}

function updatePan(event) {
  if (!state.pan) return;
  const screenPoint = canvasPoint(event);
  state.viewport.offsetX = state.pan.offsetX + screenPoint.x - state.pan.startX;
  state.viewport.offsetY = state.pan.offsetY + screenPoint.y - state.pan.startY;
  draw();
}

function endPan(event) {
  if (!state.pan) return;
  els.stagePanel?.classList.remove("is-panning");
  try {
    canvas.releasePointerCapture(event.pointerId);
  } catch {}
  state.pan = null;
}

function setProject(project, templateId = state.activeTemplate) {
  if (!Array.isArray(project.entities)) project.entities = [];
  if (!Array.isArray(project.events)) project.events = [];
  ensureLogicTree(project.events);
  state.project = project;
  state.selectedId = project.entities.find((item) => item.type === "player")?.id || null;
  state.selectedLogicId = project.events[0]?.id || null;
  state.activeTemplate = templateId;
  state.isRunning = false;
  state.run = null;
  resetViewport();
  els.runBtn.textContent = "试玩";
  els.runBtn.classList.remove("running");
  els.runOverlay.classList.add("hidden");
  render();
  draw();
}

function showToast(message) {
  window.clearTimeout(state.toastTimer);
  els.toast.textContent = message;
  els.toast.classList.add("show");
  state.toastTimer = window.setTimeout(() => els.toast.classList.remove("show"), 1800);
}

function inferTemplateFromPrompt(text) {
  const input = text.toLowerCase();
  if (input.includes("星球大战") || input.includes("star wars") || input.includes("光剑") || input.includes("原力") || input.includes("超空间")) return "starwars";
  if (input.includes("射击") || input.includes("飞机") || input.includes("太空") || input.includes("shoot")) return "shooter";
  if (input.includes("超级玛丽") || input.includes("玛丽") || input.includes("mario") || input.includes("水管") || input.includes("砖块")) return "mario";
  if (input.includes("平台") || input.includes("跳") || input.includes("金币")) return "platform";
  if (input.includes("防守") || input.includes("塔防") || input.includes("基地") || input.includes("defense")) return "defense";
  return "collector";
}

function generateFromPrompt() {
  const templateId = inferTemplateFromPrompt(els.promptInput.value);
  const template = templates.find((item) => item.id === templateId) || templates[0];
  const project = template.project();
  const text = els.promptInput.value.trim();
  if (text) {
    project.name = text.includes("星球大战") || text.toLowerCase().includes("star wars")
      ? "生成星战关卡"
      : text.includes("超级玛丽") || text.toLowerCase().includes("mario")
      ? "生成玛丽关卡"
      : text.includes("塔防")
        ? "生成塔防"
        : text.includes("射击")
          ? "生成射击"
          : "生成关卡";
  }
  setProject(project, template.id);
  showToast("已生成可编辑场景");
}

function renderTemplates() {
  els.templateCount.textContent = String(templates.length);
  els.templateGrid.innerHTML = templates
    .map(
      (item) => `
        <button class="template-card ${state.activeTemplate === item.id ? "active" : ""}" data-template="${item.id}">
          <div class="template-icon">${item.icon}</div>
          <strong>${assetName(item)}</strong>
          <small>${item.desc}</small>
        </button>
      `,
    )
    .join("");
}

function renderAssetList() {
  const items = state.project.entities;
  const sceneNodes = `
    <div class="asset-item static"><span class="asset-sprite">◦</span><span class="asset-name"><strong>主摄像机</strong><span>摄像机 · 透视</span></span></div>
    <div class="asset-item static"><span class="asset-sprite">✶</span><span class="asset-name"><strong>方向光</strong><span>灯光 · 实时</span></span></div>
  `;
  const entityNodes = items
    .map(
      (item) => `
        <button class="asset-item ${item.id === state.selectedId ? "active" : ""}" data-id="${item.id}">
          <span class="asset-sprite">${item.sprite}</span>
          <span class="asset-name">
            <strong>${hierarchyName(item)}</strong>
            <span>${TYPES[item.type]?.label || item.type} · ${Math.round(item.x)}, ${Math.round(item.y)}</span>
          </span>
          <span class="asset-chip ${item.type}">${TYPES[item.type]?.label || item.type}</span>
        </button>
      `,
    )
    .join("");
  els.assetList.innerHTML = sceneNodes + entityNodes;
}

function renderInspector() {
  if (state.currentPage === "logic") {
    renderLogicInspector();
    return;
  }

  const item = selectedEntity();
  if (els.inspectorSectionTitle) els.inspectorSectionTitle.textContent = "变换";
  if (els.eventsSectionTitle) els.eventsSectionTitle.textContent = "角色脚本";
  els.deleteBtn.textContent = "删除";
  els.deleteBtn.disabled = !item;
  if (!item) {
    els.inspector.innerHTML = `<div class="empty-state">从层级或场景中选择一个对象</div>`;
    return;
  }

  els.inspector.innerHTML = `
    <label class="field">
      <span>对象名称</span>
      <input data-field="name" value="${escapeAttr(item.name)}" />
    </label>
    <div class="field-row">
      <label class="field">
        <span>图标</span>
        <input data-field="sprite" value="${escapeAttr(item.sprite)}" />
      </label>
      <label class="field">
        <span>类型</span>
        <select data-field="type">
          ${Object.entries(TYPES).map(([value, meta]) => `<option value="${value}" ${item.type === value ? "selected" : ""}>${meta.label}</option>`).join("")}
        </select>
      </label>
    </div>
    <div class="mini-label">位置</div>
    <div class="field-row">
      <label class="field">
        <span>X</span>
        <input data-field="x" type="number" value="${Math.round(item.x)}" />
      </label>
      <label class="field">
        <span>Y</span>
        <input data-field="y" type="number" value="${Math.round(item.y)}" />
      </label>
    </div>
    <div class="mini-label">缩放</div>
    <div class="field-row">
      <label class="field">
        <span>宽度</span>
        <input data-field="width" type="number" min="20" max="240" value="${Math.round(item.width)}" />
      </label>
      <label class="field">
        <span>高度</span>
        <input data-field="height" type="number" min="20" max="240" value="${Math.round(item.height)}" />
      </label>
    </div>
    <div class="mini-label">角色脚本</div>
    <div class="field-row">
      <label class="field">
        <span>移动速度</span>
        <input data-field="speed" type="number" step="0.1" value="${item.speed || 0}" />
      </label>
      <label class="field">
        <span>伤害</span>
        <input data-field="damage" type="number" value="${item.damage || 0}" />
      </label>
    </div>
    <div class="field-row">
      <label class="field">
        <span>分值</span>
        <input data-field="score" type="number" value="${item.score || 0}" />
      </label>
      <label class="field">
        <span>路径</span>
        <select data-field="path">
          ${[
            ["none", "无"],
            ["horizontal", "水平巡逻"],
            ["vertical", "垂直巡逻"],
            ["chase", "追踪玩家"],
          ].map(([value, label]) => `<option value="${value}" ${item.path === value ? "selected" : ""}>${label}</option>`).join("")}
        </select>
      </label>
    </div>
  `;
}

function renderLogicInspector() {
  const item = selectedLogicEvent();
  if (els.inspectorSectionTitle) els.inspectorSectionTitle.textContent = "逻辑节点";
  if (els.eventsSectionTitle) els.eventsSectionTitle.textContent = "事件流";
  els.deleteBtn.textContent = "删除";
  els.deleteBtn.disabled = !item;
  if (!item) {
    els.inspector.innerHTML = `<div class="empty-state">选择一个逻辑节点</div>`;
    return;
  }

  els.inspector.innerHTML = `
    <div class="logic-inspector-actions">
      <button class="mini-btn" data-add-child="${item.id}" type="button">新增子节点</button>
      <span>${(item.children || []).length} 个子节点</span>
    </div>
    <label class="field">
      <span>节点名称</span>
      <input data-logic-field="name" value="${escapeAttr(item.name)}" />
    </label>
    <label class="field">
      <span>触发条件</span>
      <select data-logic-field="trigger">
        ${[
          ["onCollect", "拾取时"],
          ["onHitEnemy", "碰撞敌人时"],
          ["score >= goal", "分数达到目标"],
          ["spaceDown", "按下空格"],
          ["enemyHp <= 0", "敌人生命归零"],
          ["shield <= 0", "护盾归零"],
          ["onGround", "落地时"],
          ["onTouchGoal", "触碰目标时"],
          ["onStompEnemy", "踩到敌人时"],
          ["onBreakBrick", "顶砖块时"],
          ["onEnterPipe", "进入水管时"],
          ["onReachFlag", "抵达旗帜时"],
          ["onReachPortal", "抵达传送点时"],
          ["every 4s", "每 4 秒"],
          ["enemyInRange", "敌人进入范围"],
          ["enemyReachBase", "敌人抵达基地"],
          ["onCondition", "满足条件时"],
        ].map(([value, label]) => `<option value="${value}" ${item.trigger === value ? "selected" : ""}>${label}</option>`).join("")}
      </select>
    </label>
    <label class="field">
      <span>执行动作</span>
      <select data-logic-field="action">
        ${[
          ["score += 1", "分数 +1"],
          ["hp -= 1", "生命 -1"],
          ["showWin()", "显示胜利"],
          ["spawnProjectile()", "生成子弹"],
          ["spawnBlaster()", "发射光束"],
          ["fireRate += 1", "射速 +1"],
          ["shield += 1", "护盾 +1"],
          ["score += coin.value", "增加金币分值"],
          ["allowJump()", "允许跳跃"],
          ["loadNextLevel()", "加载下一关"],
          ["stompEnemy()", "踩扁敌人"],
          ["spawnPowerUp()", "生成强化道具"],
          ["loadBonusRoom()", "进入奖励房间"],
          ["jumpToHyperspace()", "进入超空间"],
          ["spawnEnemy()", "生成敌人"],
          ["dealDamage(tower.atk)", "造成防御塔伤害"],
          ["runAction()", "执行动作"],
        ].map(([value, label]) => `<option value="${value}" ${item.action === value ? "selected" : ""}>${label}</option>`).join("")}
      </select>
    </label>
  `;
}

function escapeAttr(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll('"', "&quot;").replaceAll("<", "&lt;");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function assetName(template) {
  const names = {
    collector: "英雄角色_v2",
    shooter: "太空战斗预制体",
    starwars: "星际战机预制体",
    platform: "草地块模型",
    mario: "水管平台预制体",
    defense: "路径曲线资源",
  };
  return names[template.id] || template.title;
}

function hierarchyName(item) {
  if (item.type === "player") return item.name || "英雄角色_v2";
  if (item.type === "goal") return item.name || "目标点";
  if (item.type === "obstacle") return item.name || "地形";
  if (item.type === "collectible") return item.name || "拾取物";
  if (item.type === "enemy") return item.name || "敌人";
  return item.name;
}

function renderRules() {
  const rules = state.project.rules;
  els.goalInput.value = rules.goal;
  els.timeInput.value = rules.timeLimit;
  els.hpInput.value = rules.playerHp;
  els.difficultyInput.value = rules.difficulty;
  els.difficultyPill.textContent = DIFFICULTY_NAMES[rules.difficulty] || rules.difficulty;
  els.entityCount.textContent = `${state.project.entities.length} 个对象`;
  els.scoreRule.textContent = `目标 ${rules.goal}`;
  els.projectMeta.textContent = `${state.project.name} · ${state.project.type}`;
  if (els.statusScene) els.statusScene.textContent = `${state.project.name.replace(/\s+/g, "_")}_01`;
  updateZoomLabel();
}

function renderEvents() {
  const rows = flattenLogicTree();
  els.eventList.innerHTML = rows
    .map(
      ({ item, level }) => `
        <button class="event-item ${item.id === state.selectedLogicId ? "active" : ""}" data-event="${item.id}" style="--level:${level}">
          <span class="event-name">
            <strong>${escapeHtml(item.name)}</strong>
            <span>${formatTrigger(item.trigger)} → ${formatAction(item.action)}</span>
          </span>
          <span class="event-chip">${level ? "子逻辑" : "逻辑"}${(item.children || []).length ? ` · ${(item.children || []).length}` : ""}</span>
        </button>
      `,
    )
    .join("");
}

function renderLogicBoard() {
  if (!els.logicBoard) return;
  const root = { x: 28, y: 54, width: 190, height: 106 };
  const nodes = [];
  const links = [];
  let cursorY = 38;
  const nodeWidth = 210;
  const nodeHeight = 176;
  const xGap = 258;
  const yGap = 206;

  function visit(item, depth, parent) {
    const node = {
      item,
      x: 294 + depth * xGap,
      y: cursorY,
      width: nodeWidth,
      height: nodeHeight,
      depth,
      label: logicNodeLabel(item),
    };
    nodes.push(node);
    links.push({ from: parent, to: node });
    cursorY += yGap;
    (item.children || []).forEach((child) => visit(child, depth + 1, node));
  }

  state.project.events.forEach((item) => visit(item, 0, root));
  const maxBottom = nodes.reduce((bottom, node) => Math.max(bottom, node.y + node.height + 56), root.y + root.height + 40);
  const maxRight = nodes.reduce((right, node) => Math.max(right, node.x + node.width + 56), root.x + root.width + 56);
  els.logicBoard.style.minHeight = `${Math.max(560, maxBottom)}px`;
  els.logicBoard.style.minWidth = `${Math.max(760, maxRight)}px`;

  const linkNodes = links
    .map(({ from, to }) => logicLink(from.x + from.width, from.y + from.height / 2, to.x, to.y + to.height / 2))
    .join("");

  const rootNode = `
    <div class="logic-node root" style="left:${root.x}px; top:${root.y}px;" data-logic-root="true">
      <div class="logic-node-header">
        <span class="logic-node-title">
          <strong>游戏开始</strong>
          <span>${escapeHtml(state.project.name)}</span>
        </span>
        <span class="logic-node-type">入口</span>
      </div>
      <div class="logic-node-body">
        <div class="logic-node-row">
          <span>规则</span>
          <div class="logic-node-code">目标 ${state.project.rules.goal} / ${state.project.rules.timeLimit}s</div>
        </div>
      </div>
    </div>
  `;

  const eventNodes = nodes
    .map(
      ({ item, x, y, label, depth }) => `
        <div class="logic-node ${item.id === state.selectedLogicId ? "active" : ""}" style="left:${x}px; top:${y}px;" data-logic-id="${item.id}" data-depth="${depth}" role="button" tabindex="0">
          <div class="logic-node-header">
            <span class="logic-node-title">
              <strong>${escapeHtml(item.name)}</strong>
              <span>${formatTrigger(item.trigger)}</span>
            </span>
            <span class="logic-node-type">${label}</span>
          </div>
          <div class="logic-node-body">
            <div class="logic-node-row">
              <span>触发</span>
              <div class="logic-node-code">${escapeHtml(item.trigger)}</div>
            </div>
            <div class="logic-node-row">
              <span>动作</span>
              <div class="logic-node-code">${escapeHtml(item.action)}</div>
            </div>
          </div>
          <div class="logic-node-footer">
            <span>${(item.children || []).length} 个子节点</span>
            <button class="mini-btn logic-node-add" data-add-child="${item.id}" type="button">+ 子节点</button>
          </div>
        </div>
      `,
    )
    .join("");

  els.logicBoard.innerHTML = linkNodes + rootNode + eventNodes;
}

function logicLink(fromX, fromY, toX, toY) {
  const dx = toX - fromX;
  const dy = toY - fromY;
  const length = Math.max(1, Math.hypot(dx, dy));
  const angle = Math.atan2(dy, dx);
  return `<div class="logic-link" style="left:${fromX}px; top:${fromY}px; width:${length}px; transform: rotate(${angle}rad);"></div>`;
}

function logicNodeLabel(item) {
  if (["score >= goal", "enemyHp <= 0", "shield <= 0", "onCondition", "enemyInRange"].includes(item.trigger)) return "条件";
  if (["showWin()", "loadNextLevel()", "spawnEnemy()", "spawnProjectile()", "spawnBlaster()", "jumpToHyperspace()"].includes(item.action)) return "动作";
  return "事件";
}

function formatTrigger(trigger) {
  const labels = {
    onCollect: "拾取时",
    onHitEnemy: "碰撞敌人时",
    "score >= goal": "分数达到目标",
    spaceDown: "按下空格",
    "enemyHp <= 0": "敌人生命归零",
    "shield <= 0": "护盾归零",
    onGround: "落地时",
    onTouchGoal: "触碰目标时",
    onStompEnemy: "踩到敌人时",
    onBreakBrick: "顶砖块时",
    onEnterPipe: "进入水管时",
    onReachFlag: "抵达旗帜时",
    onReachPortal: "抵达传送点时",
    "every 4s": "每 4 秒",
    enemyInRange: "敌人进入范围",
    enemyReachBase: "敌人抵达基地",
    onCondition: "满足条件时",
  };
  return labels[trigger] || trigger;
}

function formatAction(action) {
  const labels = {
    "score += 1": "分数 +1",
    "hp -= 1": "生命 -1",
    "showWin()": "显示胜利",
    "spawnProjectile()": "生成子弹",
    "spawnBlaster()": "发射光束",
    "fireRate += 1": "射速 +1",
    "shield += 1": "护盾 +1",
    "score += coin.value": "增加金币分值",
    "allowJump()": "允许跳跃",
    "loadNextLevel()": "加载下一关",
    "stompEnemy()": "踩扁敌人",
    "spawnPowerUp()": "生成强化道具",
    "loadBonusRoom()": "进入奖励房间",
    "jumpToHyperspace()": "进入超空间",
    "spawnEnemy()": "生成敌人",
    "dealDamage(tower.atk)": "造成防御塔伤害",
    "runAction()": "执行动作",
  };
  return labels[action] || action;
}

function renderCodePreview() {
  const project = state.project;
  const eventLines = flattenLogicTree(project.events).map(({ item, level }) => `${"  ".repeat(level + 2)}当 ${formatTrigger(item.trigger)}: ${formatAction(item.action)}`);
  const lines = [
    `游戏("${project.name}", {`,
    `  类型: "${projectTypeName(project.type)}",`,
    `  目标: ${project.rules.goal},`,
    `  倒计时: ${project.rules.timeLimit},`,
    `  对象数: ${project.entities.length},`,
    `  逻辑: [`,
    ...eventLines,
    `  ],`,
    `});`,
  ];
  els.codePreview.textContent = lines.join("\n");
}

function projectTypeName(type) {
  const labels = {
    collector: "收集闯关",
    shooter: "弹幕射击",
    starwars: "星球大战",
    platform: "平台跳跃",
    mario: "超级玛丽",
    defense: "防守波次",
  };
  return labels[type] || type;
}

function render() {
  renderTemplates();
  renderAssetList();
  renderInspector();
  renderRules();
  renderEvents();
  renderLogicBoard();
  renderCodePreview();
}

function drawGrid() {
  ctx.save();
  ctx.fillStyle = state.project.background || "#efefec";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  applyViewportTransform();
  ctx.strokeStyle = "#dfdfda";
  ctx.lineWidth = 1 / state.viewport.zoom;
  for (let x = 0; x <= canvas.width; x += CELL) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += CELL) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEntity(item, selected = false) {
  if (!item.visible) return;
  const w = item.width || 44;
  const h = item.height || 44;
  ctx.save();
  ctx.translate(item.x, item.y);

  ctx.fillStyle = item.type === "obstacle" ? "#e5e5e0" : "#ffffff";
  ctx.strokeStyle = selected ? "#ccff55" : item.color || TYPES[item.type]?.color || "#b7b7ae";
  ctx.lineWidth = selected ? 2.5 : 1.5;
  roundRect(ctx, -w / 2, -h / 2, w, h, 8);
  ctx.fill();
  ctx.stroke();

  if (selected) {
    const label = hierarchyName(item);
    ctx.font = "700 12px Inter, system-ui, sans-serif";
    const labelWidth = ctx.measureText(label).width + 12;
    ctx.fillStyle = "#ccff55";
    roundRect(ctx, -w / 2, -h / 2 - 26, labelWidth, 20, 3);
    ctx.fill();
    ctx.fillStyle = "#111111";
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillText(label, -w / 2 + 6, -h / 2 - 16);
  }

  ctx.font = `${Math.max(20, Math.min(32, Math.floor(Math.min(w, h) * 0.58)))}px serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(item.sprite, 0, -1);

  ctx.font = "600 11px Inter, system-ui, sans-serif";
  ctx.textBaseline = "top";
  ctx.fillStyle = "#6f6f6a";
  if (!selected) ctx.fillText(hierarchyName(item), 0, h / 2 + 7);
  ctx.restore();
}

function roundRect(context, x, y, width, height, radius) {
  context.beginPath();
  context.moveTo(x + radius, y);
  context.arcTo(x + width, y, x + width, y + height, radius);
  context.arcTo(x + width, y + height, x, y + height, radius);
  context.arcTo(x, y + height, x, y, radius);
  context.arcTo(x, y, x + width, y, radius);
  context.closePath();
}

function draw() {
  drawGrid();
  const entities = state.isRunning && state.run ? state.run.entities : state.project.entities;
  ctx.save();
  applyViewportTransform();
  entities.forEach((item) => drawEntity(item, item.id === state.selectedId && !state.isRunning));
  if (!state.isRunning) {
    const item = selectedEntity();
    if (item) drawGuides(item);
  }
  ctx.restore();
}

function drawGuides(item) {
  ctx.save();
  ctx.strokeStyle = "rgba(0,0,0,0.12)";
  ctx.lineWidth = 1 / state.viewport.zoom;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(item.x, 0);
  ctx.lineTo(item.x, canvas.height);
  ctx.moveTo(0, item.y);
  ctx.lineTo(canvas.width, item.y);
  ctx.stroke();
  ctx.restore();
}

function updateEntityField(field, value) {
  const item = selectedEntity();
  if (!item) return;
  const numeric = ["x", "y", "width", "height", "speed", "damage", "score"].includes(field);
  item[field] = numeric ? Number(value) : value;
  if (field === "type") {
    item.color = TYPES[value]?.color || item.color;
  }
  render();
  draw();
}

function updateLogicField(field, value) {
  const item = selectedLogicEvent();
  if (!item) return;
  item[field] = value;
  renderEvents();
  renderLogicBoard();
  renderCodePreview();
}

function addEntityAt(x = 480, y = 320, type = "collectible") {
  const count = state.project.entities.filter((item) => item.type === type).length + 1;
  const sprites = { player: "🧑‍🚀", enemy: "👾", collectible: "⭐", obstacle: "⬛", goal: "🚪" };
  const item = entity(
    type,
    `${TYPES[type].label}_${count}`,
    sprites[type],
    clamp(x, 22, canvas.width - 22),
    clamp(y, 22, canvas.height - 22),
  );
  state.project.entities.push(item);
  state.selectedId = item.id;
  if (state.currentPage !== "scene") {
    setPage("scene");
    return;
  }
  render();
  draw();
}

function deleteSelected() {
  if (state.currentPage === "logic") {
    deleteSelectedLogic();
    return;
  }
  if (!state.selectedId) return;
  state.project.entities = state.project.entities.filter((item) => item.id !== state.selectedId);
  state.selectedId = state.project.entities[0]?.id || null;
  render();
  draw();
}

function deleteSelectedLogic() {
  if (!state.selectedLogicId) return;
  removeLogicNode(state.selectedLogicId);
  state.selectedLogicId = state.project.events[0]?.id || null;
  renderInspector();
  renderEvents();
  renderLogicBoard();
  renderCodePreview();
}

function setMode(mode) {
  state.mode = mode;
  document.querySelectorAll(".segment").forEach((button) => {
    button.classList.toggle("active", button.dataset.mode === mode);
  });
  els.modeLabel.textContent = mode === "select" ? "选择" : mode === "place" ? "放置" : "擦除";
}

function applyRuleInput() {
  state.project.rules.goal = Number(els.goalInput.value);
  state.project.rules.timeLimit = Number(els.timeInput.value);
  state.project.rules.playerHp = Number(els.hpInput.value);
  state.project.rules.difficulty = els.difficultyInput.value;
  renderRules();
}

function startRun() {
  if (state.currentPage !== "scene") setPage("scene");
  const player = state.project.entities.find((item) => item.type === "player");
  if (!player) {
    showToast("请先添加玩家对象");
    return;
  }
  state.isRunning = true;
  state.run = {
    entities: state.project.entities.map((item) => ({ ...item, startX: item.x, startY: item.y, visible: item.visible !== false })),
    score: 0,
    hp: state.project.rules.playerHp,
    time: state.project.rules.timeLimit,
    lastTick: performance.now(),
    ended: false,
  };
  els.runBtn.textContent = "停止试玩";
  els.runBtn.classList.add("running");
  els.runOverlay.classList.remove("hidden");
  els.runTitle.textContent = state.project.name;
  window.requestAnimationFrame(runLoop);
}

function stopRun(message = "") {
  state.isRunning = false;
  state.run = null;
  els.runBtn.textContent = "试玩";
  els.runBtn.classList.remove("running");
  els.runOverlay.classList.add("hidden");
  if (message) showToast(message);
  draw();
}

function runLoop(now) {
  if (!state.isRunning || !state.run) return;
  const run = state.run;
  const dt = Math.min(32, now - run.lastTick) / 16.67;
  run.lastTick = now;

  updateRun(dt);
  draw();
  drawRunHud();

  if (!run.ended) window.requestAnimationFrame(runLoop);
}

function updateRun(dt) {
  const run = state.run;
  const entities = run.entities;
  const player = entities.find((item) => item.type === "player");
  if (!player) return;

  let dx = 0;
  let dy = 0;
  if (state.keys.has("ArrowLeft") || state.keys.has("a")) dx -= 1;
  if (state.keys.has("ArrowRight") || state.keys.has("d")) dx += 1;
  if (state.keys.has("ArrowUp") || state.keys.has("w")) dy -= 1;
  if (state.keys.has("ArrowDown") || state.keys.has("s")) dy += 1;
  const mag = Math.hypot(dx, dy) || 1;
  const speed = (player.speed || 4) * dt;
  player.x = clamp(player.x + (dx / mag) * speed, player.width / 2, canvas.width - player.width / 2);
  player.y = clamp(player.y + (dy / mag) * speed, player.height / 2, canvas.height - player.height / 2);

  entities.filter((item) => item.type === "enemy" && item.visible).forEach((enemy) => {
    const factor = state.project.rules.difficulty === "hard" ? 1.4 : state.project.rules.difficulty === "easy" ? 0.8 : 1;
    const enemySpeed = (enemy.speed || 1) * factor * dt;
    if (enemy.path === "chase") {
      const vx = player.x - enemy.x;
      const vy = player.y - enemy.y;
      const len = Math.hypot(vx, vy) || 1;
      enemy.x += (vx / len) * enemySpeed;
      enemy.y += (vy / len) * enemySpeed;
    } else if (enemy.path === "vertical") {
      enemy.y += Math.sin(performance.now() / 520 + enemy.startX) * enemySpeed;
    } else {
      enemy.x += Math.sin(performance.now() / 520 + enemy.startY) * enemySpeed;
    }
    enemy.x = clamp(enemy.x, enemy.width / 2, canvas.width - enemy.width / 2);
    enemy.y = clamp(enemy.y, enemy.height / 2, canvas.height - enemy.height / 2);
  });

  entities.filter((item) => item.visible && item.type === "collectible").forEach((item) => {
    if (overlap(player, item)) {
      item.visible = false;
      run.score += item.score || 1;
    }
  });

  const hitEnemy = entities.some((item) => item.visible && item.type === "enemy" && overlap(player, item));
  if (hitEnemy && !run.invulnerableUntil) {
    run.hp -= 1;
    run.invulnerableUntil = performance.now() + 850;
  }
  if (run.invulnerableUntil && performance.now() > run.invulnerableUntil) {
    run.invulnerableUntil = 0;
  }

  const hitGoal = entities.some((item) => item.visible && item.type === "goal" && overlap(player, item));
  run.time -= dt / 60;

  if (run.score >= state.project.rules.goal || (hitGoal && run.score > 0)) {
    run.ended = true;
    stopRun("试玩通过");
    return;
  }
  if (run.hp <= 0) {
    run.ended = true;
    stopRun("试玩失败");
    return;
  }
  if (run.time <= 0) {
    run.ended = true;
    stopRun("时间结束");
  }
}

function overlap(a, b) {
  return Math.abs(a.x - b.x) < (a.width + b.width) / 2 && Math.abs(a.y - b.y) < (a.height + b.height) / 2;
}

function drawRunHud() {
  const run = state.run;
  if (!run) return;
  els.metricScore.textContent = `分数 ${run.score}`;
  els.metricTime.textContent = `时间 ${Math.max(0, Math.ceil(run.time))}`;
  els.metricHp.textContent = `生命 ${run.hp}`;
}

function exportProject() {
  const json = JSON.stringify(state.project, null, 2);
  els.exportText.value = json;
  if (typeof els.exportDialog.showModal === "function") els.exportDialog.showModal();
}

function saveProject() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.project));
  showToast("场景已保存");
}

function loadSavedProject() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return false;
    const project = JSON.parse(raw);
    if (!project || !Array.isArray(project.entities)) return false;
    project.background = "#efefec";
    setProject(project, state.activeTemplate);
    showToast("已加载保存的场景");
    return true;
  } catch {
    return false;
  }
}

function addRule(parentId = null) {
  const event = createLogicNode(parentId ? "新子节点" : "新事件");
  const parent = parentId ? findLogicNode(parentId) : null;
  if (parent) {
    if (!Array.isArray(parent.children)) parent.children = [];
    parent.children.push(event);
  } else {
    state.project.events.push(event);
  }
  state.selectedLogicId = event.id;
  if (state.currentPage !== "logic") {
    setPage("logic");
    return;
  }
  renderInspector();
  renderEvents();
  renderLogicBoard();
  renderCodePreview();
}

function bindEvents() {
  els.generateBtn.addEventListener("click", generateFromPrompt);
  els.promptInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") generateFromPrompt();
  });

  els.navItems.forEach((button) => {
    button.addEventListener("click", () => setPage(button.dataset.page || "scene"));
  });

  els.templateGrid.addEventListener("click", (event) => {
    const card = event.target.closest("[data-template]");
    if (!card) return;
    const template = templates.find((item) => item.id === card.dataset.template);
    if (!template) return;
    els.promptInput.value = template.prompt;
    setProject(template.project(), template.id);
  });

  els.assetList.addEventListener("click", (event) => {
    const row = event.target.closest("[data-id]");
    if (!row) return;
    state.selectedId = row.dataset.id;
    if (state.currentPage !== "scene") {
      setPage("scene");
      return;
    }
    render();
    draw();
  });

  els.eventList.addEventListener("click", (event) => {
    const row = event.target.closest("[data-event]");
    if (!row) return;
    state.selectedLogicId = row.dataset.event;
    if (state.currentPage !== "logic") {
      setPage("logic");
      return;
    }
    renderInspector();
    renderEvents();
    renderLogicBoard();
  });

  els.logicBoard?.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-child]");
    if (addButton) {
      event.preventDefault();
      event.stopPropagation();
      addRule(addButton.dataset.addChild);
      return;
    }
    const node = event.target.closest("[data-logic-id]");
    if (!node) return;
    state.selectedLogicId = node.dataset.logicId;
    renderInspector();
    renderEvents();
    renderLogicBoard();
  });

  els.inspector.addEventListener("click", (event) => {
    const addButton = event.target.closest("[data-add-child]");
    if (!addButton) return;
    event.preventDefault();
    addRule(addButton.dataset.addChild);
  });

  els.inspector.addEventListener("input", (event) => {
    const logicTarget = event.target.closest("[data-logic-field]");
    if (logicTarget) {
      updateLogicField(logicTarget.dataset.logicField, logicTarget.value);
      return;
    }
    const target = event.target.closest("[data-field]");
    if (!target) return;
    updateEntityField(target.dataset.field, target.value);
  });

  document.querySelectorAll(".segment").forEach((button) => {
    button.addEventListener("click", () => setMode(button.dataset.mode));
  });

  document.querySelectorAll("[data-resize-edge]").forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => beginLayoutResize(handle.dataset.resizeEdge, event));
  });

  document.querySelectorAll("[data-dock-handle]").forEach((handle) => {
    handle.addEventListener("pointerdown", (event) => beginPanelDockDrag(handle.dataset.dockHandle, event));
  });

  window.addEventListener("pointermove", updateLayoutResize);
  window.addEventListener("pointermove", updatePanelDockDrag);
  window.addEventListener("pointerup", endLayoutResize);
  window.addEventListener("pointerup", endPanelDockDrag);
  window.addEventListener("pointercancel", endLayoutResize);
  window.addEventListener("pointercancel", endPanelDockDrag);

  canvas.addEventListener("contextmenu", (event) => event.preventDefault());

  canvas.addEventListener("pointerdown", (event) => {
    if (event.button === 2) {
      beginPan(event);
      return;
    }
    if (state.isRunning) return;
    const screenPoint = canvasPoint(event);
    const point = screenToWorld(screenPoint);
    if (state.mode === "place") {
      addEntityAt(point.x, point.y, "collectible");
      return;
    }
    const item = hitTest(point.x, point.y);
    if (state.mode === "erase") {
      if (item) {
        state.project.entities = state.project.entities.filter((entityItem) => entityItem.id !== item.id);
        if (state.selectedId === item.id) state.selectedId = null;
        render();
        draw();
      }
      return;
    }
    state.selectedId = item?.id || null;
    if (item) {
      state.drag = { id: item.id, offsetX: point.x - item.x, offsetY: point.y - item.y };
      canvas.setPointerCapture(event.pointerId);
    }
    render();
    draw();
  });

  canvas.addEventListener("pointermove", (event) => {
    if (state.pan) {
      updatePan(event);
      return;
    }
    if (!state.drag || state.isRunning) return;
    const point = screenToWorld(canvasPoint(event));
    const item = state.project.entities.find((entityItem) => entityItem.id === state.drag.id);
    if (!item) return;
    item.x = clamp(point.x - state.drag.offsetX, item.width / 2, canvas.width - item.width / 2);
    item.y = clamp(point.y - state.drag.offsetY, item.height / 2, canvas.height - item.height / 2);
    renderAssetList();
    renderInspector();
    draw();
  });

  canvas.addEventListener("pointerup", (event) => {
    endPan(event);
    state.drag = null;
    try {
      canvas.releasePointerCapture(event.pointerId);
    } catch {}
  });

  canvas.addEventListener("pointercancel", (event) => {
    endPan(event);
    state.drag = null;
  });

  canvas.addEventListener("wheel", (event) => {
    event.preventDefault();
    zoomAt(canvasPoint(event), event.deltaY);
  }, { passive: false });

  [els.goalInput, els.timeInput, els.hpInput, els.difficultyInput].forEach((input) => {
    input.addEventListener("input", applyRuleInput);
  });

  els.addEntityBtn.addEventListener("click", () => addEntityAt());
  els.deleteBtn.addEventListener("click", deleteSelected);
  els.resetBtn.addEventListener("click", () => setProject(templates[0].project(), "collector"));
  els.saveBtn.addEventListener("click", saveProject);
  els.addRuleBtn.addEventListener("click", addRule);
  els.addLogicNodeBtn?.addEventListener("click", addRule);
  els.runBtn.addEventListener("click", () => (state.isRunning ? stopRun("已停止试玩") : startRun()));
  els.exportBtn.addEventListener("click", exportProject);
  els.closeDialogBtn.addEventListener("click", () => els.exportDialog.close());
  els.copyExportBtn.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(els.exportText.value);
      showToast("数据已复制");
    } catch {
      els.exportText.select();
      showToast("已选中数据");
    }
  });
  els.downloadExportBtn.addEventListener("click", () => {
    const blob = new Blob([els.exportText.value], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${state.project.name.replace(/\s+/g, "-").toLowerCase()}.json`;
    link.click();
    URL.revokeObjectURL(url);
  });

  window.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state.dockDrag) {
      cancelPanelDockDrag();
      return;
    }
    if (state.isRunning && ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(event.key)) {
      event.preventDefault();
    }
    state.keys.add(event.key);
    if ((event.key === "Backspace" || event.key === "Delete") && !isTyping(event.target) && !state.isRunning) {
      deleteSelected();
    }
  });
  window.addEventListener("keyup", (event) => state.keys.delete(event.key));
  window.addEventListener("resize", draw);
}

function isTyping(target) {
  return ["INPUT", "TEXTAREA", "SELECT"].includes(target?.tagName);
}

bindEvents();
applyDockLayout();
render();
draw();
