const STORAGE = {
  cart: 'noirroast_cart',
  orders: 'noirroast_orders',
  theme: 'noirroast_theme',
  inventory: 'noirroast_inventory',
  analytics: 'noirroast_analytics',
  presets: 'noirroast_presets',
  favorites: 'noirroast_favorites',
  adminLog: 'noirroast_adminlog',
};

const fallbackData = {
  products: [
    {"id":"espresso","name":"Espresso","category":"Classic","price":3.5,"available":true,"rating":4.9,"image":"assets/images/espresso.svg","description":"A concentrated shot with a rich crema and deep roasted aroma.","ingredients":["Espresso roast","Filtered water"],"flavorProfile":["Bold","Roasty","Intense"]},
    {"id":"latte","name":"Velvet Latte","category":"Milk","price":4.95,"available":true,"rating":4.8,"image":"assets/images/latte.svg","description":"Silky milk balanced with smooth espresso and a soft finish.","ingredients":["Espresso","Steamed milk","Microfoam"],"flavorProfile":["Creamy","Smooth","Comforting"]},
    {"id":"cappuccino","name":"Cappuccino","category":"Milk","price":4.85,"available":true,"rating":4.7,"image":"assets/images/cappuccino.svg","description":"A balanced cup with equal parts espresso, milk, and foam.","ingredients":["Espresso","Steamed milk","Foamed milk"],"flavorProfile":["Balanced","Foamy","Classic"]},
    {"id":"americano","name":"Americano","category":"Classic","price":3.9,"available":true,"rating":4.6,"image":"assets/images/americano.svg","description":"Clean, smooth espresso lengthened with hot water.","ingredients":["Espresso","Hot water"],"flavorProfile":["Clean","Light","Layered"]},
    {"id":"mocha","name":"Mocha","category":"Dessert","price":5.45,"available":true,"rating":4.8,"image":"assets/images/mocha.svg","description":"Chocolate-forward indulgence with espresso depth.","ingredients":["Espresso","Chocolate","Steamed milk"],"flavorProfile":["Rich","Sweet","Velvety"]},
    {"id":"flat-white","name":"Flat White","category":"Milk","price":4.9,"available":true,"rating":4.7,"image":"assets/images/flat-white.svg","description":"A polished small latte with dense microfoam and strong coffee character.","ingredients":["Espresso","Microfoam","Milk"],"flavorProfile":["Creamy","Strong","Silky"]},
    {"id":"cold-brew","name":"Cold Brew","category":"Cold","price":4.8,"available":true,"rating":4.8,"image":"assets/images/cold-brew.svg","description":"Slow-steeped, low-acid, and naturally sweet over ice.","ingredients":["Cold brew concentrate","Ice"],"flavorProfile":["Smooth","Chilled","Low acidity"]},
    {"id":"nitro","name":"Nitro Coffee","category":"Cold","price":5.8,"available":true,"rating":4.9,"image":"assets/images/nitro.svg","description":"Nitrogen-infused coffee with a creamy body and cascading finish.","ingredients":["Cold brew","Nitrogen infusion"],"flavorProfile":["Creamy","Velvety","Bold"]},
    {"id":"macchiato","name":"Macchiato","category":"Classic","price":4.4,"available":true,"rating":4.6,"image":"assets/images/macchiato.svg","description":"Espresso marked with a touch of foam for a powerful sip.","ingredients":["Espresso","Foam"],"flavorProfile":["Sharp","Aromatic","Minimalist"]},
    {"id":"house-blend","name":"Signature House Blend","category":"Signature","price":5.1,"available":true,"rating":5.0,"image":"assets/images/signature-blend.svg","description":"Our flagship roast designed for balance, sweetness, and a luxury finish.","ingredients":["Signature blend","Filtered water"],"flavorProfile":["Complex","Balanced","Premium"]}
  ],
  ingredients: {
    bases:["Espresso","Americano","Cappuccino","Latte","Mocha","Flat White","Macchiato","Cold Brew","Drip Coffee","Pour Over"],
    beans:["Arabica","Robusta","Liberica","Excelsa","House Blend","Dark Roast","Medium Roast","Light Roast","Colombian","Ethiopian"],
    grinds:["Whole Bean","Coarse","Medium","Fine","Extra Fine"],
    creamers:["Whole Milk","Skim Milk","Almond Milk","Oat Milk","Soy Milk","Coconut Milk","Heavy Cream","Condensed Milk","Half and Half","Vanilla Creamer","Hazelnut Creamer","Caramel Creamer"],
    sweeteners:["White Sugar","Brown Sugar","Honey","Stevia","Maple Syrup"],
    addons:["Extra Espresso Shot","Caramel Syrup","Vanilla Syrup","Chocolate Syrup","Cinnamon","Whipped Cream","Marshmallows","Cookie Crumbs","Chocolate Chips","Cocoa Powder","Boba Pearls","Sea Salt Foam","Matcha Foam","Ice Cream Scoop","Nutmeg","Toffee Bits","Brown Sugar Syrup","Salted Caramel Drizzle","Orange Zest","Honey Comb","Mint Syrup","Extra Ice","Double Foam","Coconut Flakes"]
  },
  analytics: {
    popularCoffees: [["latte",124],["house-blend",98],["cold-brew",76]],
    averageRatings: 4.8,
    salesStatistics: { orders: 0, revenue: 0, topAddon: "Caramel Syrup" }
  }
};

const clone = value => (window.structuredClone ? structuredClone(value) : JSON.parse(JSON.stringify(value)));
const $ = (sel, root = document) => {
  try { return root.querySelector(sel); } catch { return null; }
};
const $$ = (sel, root = document) => {
  try { return [...root.querySelectorAll(sel)]; } catch { return []; }
};

const money = n => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(n) || 0);
const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
const rand = arr => arr[Math.floor(Math.random() * arr.length)];
const uid = () => Math.random().toString(36).slice(2, 9).toUpperCase();
const nowStamp = () => new Date().toLocaleString();

const storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw == null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }
};

async function loadJSON(path, fallback) {
  try {
    const res = await fetch(path, { cache: 'no-store' });
    if (!res.ok) throw new Error('fetch failed');
    return await res.json();
  } catch {
    return fallback;
  }
}

const ADMIN_VIEW = new URLSearchParams(window.location.search).get('view') === 'admin';

const state = {
  products: [],
  ingredients: clone(fallbackData.ingredients),
  cart: [],
  orders: [],
  analytics: clone(fallbackData.analytics),
  builder: {
    base: 'Latte',
    bean: 'Arabica',
    grind: 'Medium',
    creamer: 'Oat Milk',
    sweetener: 'Honey',
    sweetness: 4,
    addons: ['Caramel Syrup', 'Whipped Cream'],
    temperature: 'Hot',
    size: 'Medium',
    ice: false,
    notes: ''
  },
  filter: 'all',
  search: '',
  theme: storage.get(STORAGE.theme, 'dark'),
  inventoryCategory: 'all',
  inventorySort: 'critical',
  favorites: storage.get(STORAGE.favorites, []),
  presets: storage.get(STORAGE.presets, []),
  inventorySearch: '',
  inventoryFilter: 'all',
  activeProductId: null,
  timerInterval: null,
  auditLog: storage.get(STORAGE.adminLog, []),
};


function setTheme() {
  state.theme = 'dark';
  document.documentElement.dataset.theme = 'dark';
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', '#0a0015');
}


function defaultInventory(products) {
  return Object.fromEntries(products.map((product, index) => {
    const baseStock = product.category === 'Signature' ? 12 : product.category === 'Cold' ? 16 : 20;
    return [product.id, {
      stock: baseStock + (index % 4) * 3,
      minStock: product.category === 'Signature' ? 4 : 6,
      sold: 0,
      reserved: 0,
      active: product.available !== false,
      updatedAt: nowStamp(),
    }];
  }));
}

function saveInventory() {
  storage.set(STORAGE.inventory, state.inventory);
}

function getInventoryItem(id) {
  if (!state.inventory[id]) {
    state.inventory[id] = {
      stock: 0,
      minStock: 5,
      sold: 0,
      reserved: 0,
      active: false,
      updatedAt: nowStamp(),
    };
  }
  return state.inventory[id];
}

function syncAvailabilityFromInventory() {
  state.products.forEach(product => {
    const inv = getInventoryItem(product.id);
    product.available = inv.active && inv.stock > 0;
  });
}

function saveAdminLog() {
  storage.set(STORAGE.adminLog, state.auditLog);
}

function pushAudit(action, detail = '') {
  const entry = {
    action,
    detail,
    timestamp: nowStamp()
  };
  state.auditLog = [entry, ...(state.auditLog || [])].slice(0, 24);
  saveAdminLog();
}

function inventoryStatus(inv) {
  if (inv.stock <= 0) return 'Out of stock';
  if (inv.stock <= inv.minStock) return 'Low stock';
  return 'In stock';
}

function inventoryStatusTone(inv) {
  if (inv.stock <= 0) return 'danger';
  if (inv.stock <= inv.minStock) return 'warn';
  return 'good';
}

function inventoryPressure(inv) {
  const target = Math.max(1, (Number(inv.minStock) || 0) * 3 || 12);
  return clamp(Math.round(((Number(inv.stock) || 0) / target) * 100), 0, 100);
}

function inventoryHealthLabel(inv) {
  const pct = inventoryPressure(inv);
  if (inv.stock <= 0) return 'Depleted';
  if (pct < 35) return 'Critical';
  if (pct < 70) return 'Watch';
  return 'Healthy';
}

function inventoryTargetId(item) {
  if (!item) return null;
  if (item.sourceProductId) return item.sourceProductId;
  if (item.id && state.products.some(p => p.id === item.id)) return item.id;
  const name = String(item.base || item.name || '').toLowerCase();
  const byName = state.products.find(p => p.name.toLowerCase() === name || p.name.toLowerCase().includes(name));
  if (byName) return byName.id;
  const match = {
    latte: 'latte',
    cappuccino: 'cappuccino',
    mocha: 'mocha',
    'flat white': 'flat-white',
    'cold brew': 'cold-brew',
    nitro: 'nitro',
    macchiato: 'macchiato',
    americano: 'americano',
    espresso: 'espresso',
    blend: 'house-blend'
  };
  for (const [key, value] of Object.entries(match)) {
    if (name.includes(key)) return value;
  }
  return null;
}

function createInventorySnapshot() {
  const search = state.inventorySearch.trim().toLowerCase();
  const filter = state.inventoryFilter;
  const category = state.inventoryCategory || 'all';
  const sort = state.inventorySort || 'critical';
  return state.products
    .filter(product => {
      const inv = getInventoryItem(product.id);
      const matchesSearch = !search || `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(search);
      const matchesFilter = filter === 'all'
        || (filter === 'low' && inv.stock > 0 && inv.stock <= inv.minStock)
        || (filter === 'out' && inv.stock <= 0)
        || (filter === 'available' && inv.stock > 0 && inv.active)
        || (filter === 'inactive' && !inv.active);
      const matchesCategory = category === 'all' || product.category === category;
      return matchesSearch && matchesFilter && matchesCategory;
    })
    .sort((a, b) => {
      const invA = getInventoryItem(a.id);
      const invB = getInventoryItem(b.id);
      const statusRank = item => (item.stock <= 0 ? 0 : item.stock <= item.minStock ? 1 : 2);
      switch (sort) {
        case 'stock-asc':
          return invA.stock - invB.stock || a.name.localeCompare(b.name);
        case 'stock-desc':
          return invB.stock - invA.stock || a.name.localeCompare(b.name);
        case 'name':
          return a.name.localeCompare(b.name);
        case 'sold-desc':
          return (invB.sold - invA.sold) || (invA.stock - invB.stock);
        default:
          return statusRank(invA) - statusRank(invB) || invA.stock - invB.stock || a.name.localeCompare(b.name);
      }
    });
}

function adjustInventory(id, delta) {
  const inv = getInventoryItem(id);
  inv.stock = Math.max(0, (Number(inv.stock) || 0) + Number(delta || 0));
  inv.updatedAt = nowStamp();
  if (inv.stock > 0 && inv.active === false) inv.active = true;
  syncAvailabilityFromInventory();
  saveInventory();
  pushAudit('Stock adjusted', `${id} ${delta >= 0 ? '+' : ''}${delta}`);
  renderMenu();
  renderFeatured();
  renderAdmin();
}


function setInventoryMin(id, value) {
  const inv = getInventoryItem(id);
  inv.minStock = Math.max(0, Number(value) || 0);
  inv.updatedAt = nowStamp();
  saveInventory();
  pushAudit('Minimum stock changed', `${id} min ${inv.minStock}`);
  renderAdmin();
}

function setInventoryStock(id, stock) {
  const inv = getInventoryItem(id);
  inv.stock = Math.max(0, Number(stock) || 0);
  inv.updatedAt = nowStamp();
  if (inv.stock > 0 && inv.active === false) inv.active = true;
  syncAvailabilityFromInventory();
  saveInventory();
  pushAudit('Stock set', `${id} → ${inv.stock}`);
  renderMenu();
  renderFeatured();
  renderAdmin();
}

function topUpInventory(id) {
  const inv = getInventoryItem(id);
  const target = Math.max((Number(inv.minStock) || 0) + 10, 12);
  inv.stock = target;
  inv.active = true;
  inv.updatedAt = nowStamp();
  syncAvailabilityFromInventory();
  saveInventory();
  pushAudit('Top up', `${id} restocked to ${target}`);
  renderMenu();
  renderFeatured();
  renderAdmin();
}

function toggleInventoryActive(id) {
  const inv = getInventoryItem(id);
  inv.active = !inv.active;
  if (inv.active && inv.stock <= 0) inv.stock = Math.max(inv.minStock || 5, 5);
  inv.updatedAt = nowStamp();
  syncAvailabilityFromInventory();
  saveInventory();
  pushAudit('Visibility toggled', `${id} is now ${inv.active ? 'active' : 'inactive'}`);
  renderMenu();
  renderFeatured();
  renderAdmin();
}

function restockLowInventory() {
  const touched = [];
  state.products.forEach(product => {
    const inv = getInventoryItem(product.id);
    if (inv.stock <= inv.minStock) {
      inv.stock = Math.max(inv.stock, inv.minStock + 8);
      inv.active = true;
      inv.updatedAt = nowStamp();
      touched.push(product.name);
    }
  });
  syncAvailabilityFromInventory();
  saveInventory();
  pushAudit('Bulk restock', touched.length ? touched.join(', ') : 'No items needed restocking');
  renderMenu();
  renderFeatured();
  renderAdmin();
  showToast('Low stock items restocked');
}

function resetInventory() {
  state.inventory = defaultInventory(state.products);
  syncAvailabilityFromInventory();
  saveInventory();
  pushAudit('Inventory reset', 'All inventory restored to defaults');
  renderMenu();
  renderFeatured();
  renderAdmin();
  showToast('Inventory reset');
}


function showToast(title, text = '') {
  const wrap = $('#toasts');
  if (!wrap) return;
  const toast = document.createElement('div');
  toast.className = 'toast';
  toast.innerHTML = `
    <div class="toast-title">${title}</div>
    ${text ? `<div class="small">${text}</div>` : ''}
  `;
  wrap.appendChild(toast);
  requestAnimationFrame(() => toast.classList.add('show'));
  setTimeout(() => toast.classList.remove('show'), 2600);
  setTimeout(() => toast.remove(), 3200);
}

function buildCoffeeName(b) {
  const adjectives = ['Midnight', 'Velvet', 'Golden', 'Noir', 'Amber', 'Crimson', 'Silk', 'Prime', 'Opulent', 'Celestial'];
  const nouns = ['Storm', 'Dawn', 'Ember', 'Bloom', 'Cascade', 'Reserve', 'Pulse', 'Crown', 'Harmony', 'Aura'];
  const flavorWord = (b.addons.includes('Caramel Syrup') || b.sweetness >= 7) ? 'Caramel' :
    (b.addons.includes('Chocolate Syrup') || b.base === 'Mocha') ? 'Mocha' :
    (b.temperature === 'Cold' || b.ice) ? 'Frost' :
    (b.creamer.includes('Milk') || b.creamer.includes('Cream')) ? 'Velvet' : 'Roast';
  return `The ${rand(adjectives)} ${flavorWord} ${rand(nouns)}`;
}

function analyzeCoffee(b) {
  const addSweet = b.addons.filter(x => /Sugar|Syrup|Honey|Maple|Caramel|Chocolate|Marshmallows|Cookie|Ice Cream/i.test(x)).length;
  const addRich = b.addons.filter(x => /Whipped Cream|Sea Salt Foam|Double Foam|Extra Espresso Shot/i.test(x)).length;
  const roastBias = /Dark Roast|Robusta/.test(`${b.bean} ${b.base}`) ? 1 : 0;
  const milkBias = /Milk|Cream|Oat|Half and Half|Condensed/.test(b.creamer) ? 1 : 0;

  const sweet = clamp(Math.round(b.sweetness * 9 + addSweet * 4 - (b.temperature === 'Hot' ? 0 : 2)), 0, 100);
  const bitterness = clamp(Math.round(58 + (['Espresso','Macchiato','Americano'].includes(b.base) ? 20 : 0) + roastBias * 16 - sweet * 0.25 - milkBias * 10), 0, 100);
  const acidity = clamp(Math.round((/Ethiopian|Light Roast|Pour Over/.test(`${b.bean} ${b.grind} ${b.base}`) ? 48 : 25) + (b.temperature === 'Cold' ? 8 : 0) - (b.creamer.includes('Cream') ? 10 : 0)), 0, 100);
  const creaminess = clamp(Math.round((/Milk|Cream|Oat|Half and Half|Condensed/.test(b.creamer) ? 62 : 16) + (b.addons.includes('Whipped Cream') ? 16 : 0) + (b.base === 'Nitro Coffee' ? 10 : 0) + addRich * 4), 0, 100);
  const body = clamp(Math.round(35 + (['Fine', 'Extra Fine'].includes(b.grind) ? 14 : 0) + (['Latte','Cappuccino','Flat White','Mocha'].includes(b.base) ? 20 : 0) + (b.base === 'Nitro Coffee' ? 12 : 0)), 0, 100);
  const strength = clamp(Math.round(44 + (['Espresso','Macchiato','Americano'].includes(b.base) ? 28 : 0) + (b.bean === 'Robusta' ? 18 : 0) + (b.addons.includes('Extra Espresso Shot') ? 16 : 0) - (b.creamer.includes('Milk') ? 8 : 0)), 0, 100);
  const aroma = clamp(Math.round(60 + (b.bean === 'Ethiopian' ? 12 : 0) + (b.addons.includes('Cinnamon') ? 8 : 0) + (b.addons.includes('Orange Zest') ? 8 : 0) + (b.base === 'Pour Over' ? 6 : 0)), 0, 100);
  const balance = clamp(Math.round(100 - Math.abs((sweet + creaminess) / 2 - (bitterness + strength) / 2) * 0.8 - Math.max(0, b.addons.length - 5) * 2), 0, 100);
  const luxury = clamp(Math.round((creaminess + aroma + balance + body + 100 - Math.abs(sweet - bitterness)) / 5), 1, 100);
  return { sweet, bitterness, acidity, creaminess, body, strength, aroma, balance, luxury };
}

function flavorCompatibility(a) {
  if (a.balance > 72) return 'Harmonious';
  if (a.balance > 45) return 'Compatible';
  return 'Challenging';
}

function generateFlavorSummary(b, a) {
  const notes = [];
  if (a.sweet > 60) notes.push('Sweet');
  if (a.bitterness > 60) notes.push('Bold');
  if (a.acidity > 60) notes.push('Bright');
  if (a.creaminess > 60) notes.push('Creamy');
  if (a.strength > 60) notes.push('Strong');
  if (b.temperature === 'Cold') notes.push('Chilled');
  return notes.length ? notes.join(' • ') : 'Balanced';
}

function recommendCustomer(a) {
  if (a.balance > 75) return 'Perfect for discerning palates';
  if (a.balance > 50) return 'Great everyday choice';
  return 'Bold and expressive';
}

function baristaRecommendation(b, a) {
  if (b.addons.length > 8) return 'A lighter add-on stack would keep the profile cleaner.';
  if (a.balance < 30) return 'This cup may be intense; simplify one layer for better flow.';
  if (a.acidity > 70 && a.creaminess > 70) return 'Interesting contrast — excellent for adventurous drinkers.';
  return 'Barista approves the balance and structure.';
}

function nutrition(b) {
  const sweetness = b.sweetness * 3 +
    (b.sweetener === 'Honey' ? 12 : b.sweetener === 'Maple Syrup' ? 16 : 0) +
    b.addons.filter(a => /Syrup|Sugar|Honey|Maple|Marshmallows|Ice Cream|Cookie|Chocolate/i.test(a)).length * 10;

  const fat = (/(Whole Milk|Half and Half|Heavy Cream|Condensed Milk|Coconut Milk)/.test(b.creamer) ? 6 : 1) +
    b.addons.filter(a => /Whipped Cream|Sea Salt Foam|Ice Cream Scoop/.test(a)).length * 3;

  const protein = (/(Milk|Creamer)/.test(b.creamer) ? 4 : 1) + (b.base === 'Espresso' ? 0 : 1);
  const calories = 35 + sweetness * 2 + fat * 20 + b.addons.length * 8 + (b.base === 'Mocha' ? 60 : 0) + (b.size === 'Large' ? 35 : b.size === 'Small' ? -5 : 12);
  const caffeine = 60 + (['Espresso','Macchiato','Americano'].includes(b.base) ? 45 : 25) + (b.bean === 'Robusta' ? 20 : 0) + (b.addons.includes('Extra Espresso Shot') ? 30 : 0) - (b.base === 'Cold Brew' ? 5 : 0);

  return {
    calories: Math.max(60, Math.round(calories)),
    sugar: Math.max(0, Math.round(sweetness)),
    fat: Math.max(1, Math.round(fat)),
    protein: Math.max(1, Math.round(protein)),
    caffeine: Math.max(30, Math.round(caffeine)),
  };
}

function brewEstimate(b) {
  const baseMap = {
    'Espresso': 4,
    'Americano': 3,
    'Macchiato': 4,
    'Cappuccino': 5,
    'Latte': 5,
    'Flat White': 5,
    'Mocha': 6,
    'Cold Brew': 8,
    'Nitro Coffee': 8,
    'Drip Coffee': 6,
    'Pour Over': 7,
  };
  const baseMinutes = baseMap[b.base] || 5;
  const grindPenalty = b.grind === 'Whole Bean' ? 2 : b.grind === 'Coarse' ? 1 : b.grind === 'Extra Fine' ? -1 : 0;
  const addOnPenalty = Math.ceil(b.addons.length / 4);
  const coldBoost = b.temperature === 'Cold' ? 2 : 0;
  return clamp(baseMinutes + grindPenalty + addOnPenalty + coldBoost, 2, 15);
}

function calcPrice(b) {
  const basePrice = {
    'Espresso': 3.5,
    'Americano': 3.9,
    'Cappuccino': 4.85,
    'Latte': 4.95,
    'Mocha': 5.45,
    'Flat White': 4.9,
    'Macchiato': 4.4,
    'Cold Brew': 4.8,
    'Nitro Coffee': 5.8,
    'Drip Coffee': 4.2,
    'Pour Over': 5.2,
  }[b.base] || 4.5;

  const beanAdj = {
    'Arabica': .55, 'Robusta': .35, 'Liberica': .65, 'Excelsa': .6, 'House Blend': .45, 'Dark Roast': .5,
    'Medium Roast': .4, 'Light Roast': .45, 'Colombian': .7, 'Ethiopian': .8
  }[b.bean] || .4;

  const creamerAdj = {
    'Whole Milk': .5, 'Skim Milk': .3, 'Almond Milk': .55, 'Oat Milk': .65, 'Soy Milk': .45, 'Coconut Milk': .6,
    'Heavy Cream': .85, 'Condensed Milk': .95, 'Half and Half': .7, 'Vanilla Creamer': .45, 'Hazelnut Creamer': .45, 'Caramel Creamer': .5
  }[b.creamer] || .4;

  const sweetAdj = b.sweetness * .14;
  const addonAdj = b.addons.reduce((sum, addon) => sum + (addon.includes('Extra Espresso') ? .8 : addon.includes('Syrup') ? .45 : addon.includes('Cream') ? .55 : .3), 0);
  const sizeAdj = b.size === 'Large' ? 1.1 : b.size === 'Small' ? -.2 : 0;
  const temperatureAdj = b.temperature === 'Cold' ? .35 : 0;

  return +(basePrice + beanAdj + creamerAdj + sweetAdj + addonAdj + sizeAdj + temperatureAdj).toFixed(2);
}

function toggleAddon(name) {
  const idx = state.builder.addons.indexOf(name);
  if (idx >= 0) state.builder.addons.splice(idx, 1);
  else state.builder.addons.push(name);
  renderOptions();
  updateBuilder();
}

function randomizeRecipe() {
  const b = state.builder;
  b.base = rand(state.ingredients.bases);
  b.bean = rand(state.ingredients.beans);
  b.grind = rand(state.ingredients.grinds);
  b.creamer = rand(state.ingredients.creamers);
  b.sweetener = rand(state.ingredients.sweeteners);
  b.sweetness = clamp(Math.round(Math.random() * 10), 0, 10);
  b.size = rand(['Small', 'Medium', 'Large']);
  b.temperature = rand(['Hot', 'Cold']);
  const addons = [...state.ingredients.addons].sort(() => Math.random() - 0.5);
  b.addons = addons.slice(0, clamp(2 + Math.round(Math.random() * 4), 2, 6));
  renderOptions();
  updateBuilder();
  showToast('Recipe randomized', 'A new blend has been mixed.');
}

function setBuilderFromProduct(id) {
  const product = state.products.find(p => p.id === id);
  if (!product) return;
  state.activeProductId = id;
  const name = product.name.toLowerCase();
  if (name.includes('latte')) state.builder.base = 'Latte';
  else if (name.includes('cappuccino')) state.builder.base = 'Cappuccino';
  else if (name.includes('mocha')) state.builder.base = 'Mocha';
  else if (name.includes('flat white')) state.builder.base = 'Flat White';
  else if (name.includes('cold brew')) state.builder.base = 'Cold Brew';
  else if (name.includes('nitro')) state.builder.base = 'Nitro Coffee';
  else if (name.includes('macchiato')) state.builder.base = 'Macchiato';
  else if (name.includes('americano')) state.builder.base = 'Americano';
  else state.builder.base = 'Espresso';

  state.builder.bean = /signature|house blend/i.test(product.name) ? 'House Blend' : 'Arabica';
  state.builder.grind = ['Cold Brew', 'Nitro Coffee'].includes(state.builder.base) ? 'Coarse' : 'Medium';
  state.builder.creamer = ['Cold Brew', 'Nitro Coffee', 'Americano', 'Espresso'].includes(state.builder.base) ? 'Oat Milk' : 'Whole Milk';
  state.builder.sweetener = /mocha/i.test(product.name) ? 'Brown Sugar' : 'Honey';
  state.builder.sweetness = clamp(Math.round(product.price - 3), 0, 10);
  state.builder.size = product.price > 5 ? 'Large' : 'Medium';
  state.builder.temperature = ['Cold Brew', 'Nitro Coffee'].includes(state.builder.base) ? 'Cold' : 'Hot';
  state.builder.addons = /mocha/i.test(product.name) ? ['Chocolate Syrup', 'Whipped Cream'] : /cold/i.test(product.name) ? ['Extra Ice'] : ['Caramel Syrup'];
  renderOptions();
  updateBuilder();
  document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  showToast('Loaded into lab', product.name);
}

function copyRecipeBrief() {
  const b = state.builder;
  const text = [
    `${buildCoffeeName(b)}`,
    `${b.size} ${b.temperature} ${b.base}`,
    `Bean: ${b.bean} | Grind: ${b.grind}`,
    `Creamer: ${b.creamer} | Sweetener: ${b.sweetener} | Sweetness ${b.sweetness}/10`,
    `Add-ons: ${b.addons.length ? b.addons.join(', ') : 'None'}`,
    `Estimated: ${money(calcPrice(b))} | Brew: ${brewEstimate(b)} min`
  ].join('\n');
  navigator.clipboard?.writeText(text).then(
    () => showToast('Recipe copied'),
    () => showToast('Copy failed', 'Clipboard access was blocked.')
  );
}

function toggleFavorite(id) {
  const idx = state.favorites.indexOf(id);
  if (idx >= 0) state.favorites.splice(idx, 1);
  else state.favorites.unshift(id);
  storage.set(STORAGE.favorites, state.favorites);
  renderMenu();
  renderFeatured();
  renderSavedRecipes();
  showToast(idx >= 0 ? 'Removed from favorites' : 'Saved to favorites');
}

function saveBlueprint() {
  const item = {
    id: uid(),
    savedAt: nowStamp(),
    recipe: clone(state.builder),
    name: buildCoffeeName(state.builder),
    price: calcPrice(state.builder),
    notes: buildBuilderSummary(state.builder),
  };
  state.presets.unshift(item);
  state.presets = state.presets.slice(0, 12);
  storage.set(STORAGE.presets, state.presets);
  renderSavedRecipes();
  showToast('Recipe saved', item.name);
}

function buildBuilderSummary(b) {
  return `${b.size} ${b.temperature} ${b.base} • ${b.bean} bean • ${b.sweetener} • ${b.addons.length} add-ons`;
}

function applyPreset(presetId) {
  const preset = state.presets.find(p => p.id === presetId);
  if (!preset) return;
  state.builder = clone(preset.recipe);
  renderOptions();
  updateBuilder();
  showToast('Preset loaded', preset.name);
}

function duplicatePreset(presetId) {
  const preset = state.presets.find(p => p.id === presetId);
  if (!preset) return;
  state.presets.unshift({
    ...clone(preset),
    id: uid(),
    savedAt: nowStamp(),
    name: `${preset.name} Copy`
  });
  storage.set(STORAGE.presets, state.presets);
  renderSavedRecipes();
  showToast('Preset duplicated');
}

function clearPresets() {
  state.presets = [];
  storage.set(STORAGE.presets, state.presets);
  renderSavedRecipes();
  showToast('Recipe vault cleared');
}

function renderFeatured() {
  const grid = $('#featuredGrid');
  if (!grid) return;
  const items = state.products.slice(0, 4);
  grid.innerHTML = items.map(p => `
    <article class="product featured-card reveal visible">
      <img src="${p.image}" alt="${p.name}">
      <div class="content">
        <div class="row">
          <strong>${p.name}</strong>
          <span class="price">${money(p.price)}</span>
        </div>
        <p class="muted">${p.description}</p>
        <div class="row">
          <div class="stars">${'★'.repeat(5)} <span class="muted">${p.rating.toFixed(1)}</span></div>
          <span class="badge ${getInventoryItem(p.id).stock <= 0 ? 'danger' : (getInventoryItem(p.id).stock <= getInventoryItem(p.id).minStock ? 'warn' : '')}">${inventoryStatus(getInventoryItem(p.id))} · ${getInventoryItem(p.id).stock} left</span>
        </div>
      </div>
    </article>
  `).join('');
}

function renderMenu() {
  const grid = $('#menuGrid');
  if (!grid) return;
  const q = state.search.trim().toLowerCase();

  const filtered = state.products.filter(p => {
    const matchFilter = state.filter === 'all' || p.category.toLowerCase() === state.filter;
    const matchSearch = !q || `${p.name} ${p.description} ${p.category} ${p.ingredients.join(' ')} ${p.flavorProfile.join(' ')}`.toLowerCase().includes(q);
    return matchFilter && matchSearch;
  });

  grid.innerHTML = filtered.map(p => {
    const favorite = state.favorites.includes(p.id);
    return `
      <article class="product ${favorite ? 'favorite' : ''}">
        <img src="${p.image}" alt="${p.name}">
        <div class="content">
          <div class="row">
            <div>
              <h3>${p.name}</h3>
              <div class="small">${p.category}</div>
            </div>
            <span class="badge ${getInventoryItem(p.id).stock <= 0 ? 'danger' : (getInventoryItem(p.id).stock <= getInventoryItem(p.id).minStock ? 'warn' : '')}">${inventoryStatus(getInventoryItem(p.id))} · ${getInventoryItem(p.id).stock}</span>
          </div>
          <p class="muted">${p.description}</p>
          <div class="pills">${p.ingredients.map(x => `<span class="pill">${x}</span>`).join('')}</div>
          <div class="pills">${p.flavorProfile.map(x => `<span class="pill">${x}</span>`).join('')}</div>
          <div class="row meta-row">
            <div>
              <div class="price">${money(p.price)}</div>
              <div class="stars">${'★'.repeat(5)} <span class="muted">${p.rating.toFixed(1)}</span></div>
            </div>
            <div class="card-actions">
              <button class="icon-mini ${favorite ? 'active' : ''}" onclick="toggleFavorite('${p.id}')" aria-label="Toggle favorite">${favorite ? '♥' : '♡'}</button>
              <button class="ghost mini" onclick="setBuilderFromProduct('${p.id}')">Try Lab</button>
              <button class="btn mini" onclick="addMenuToCart('${p.id}')">Add</button>
            </div>
          </div>
        </div>
      </article>
    `;
  }).join('') || `<div class="panel empty-state" style="padding:20px">No matching coffee found.</div>`;
}

function renderOptions() {
  const map = [
    ['baseSelect', state.ingredients.bases],
    ['beanSelect', state.ingredients.beans],
    ['grindSelect', state.ingredients.grinds],
    ['creamerSelect', state.ingredients.creamers],
    ['sweetenerSelect', state.ingredients.sweeteners]
  ];

  map.forEach(([id, arr]) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.innerHTML = arr.map(x => `<option value="${x}">${x}</option>`).join('');
  });

  const selectedValues = {
    baseSelect: state.builder.base,
    beanSelect: state.builder.bean,
    grindSelect: state.builder.grind,
    creamerSelect: state.builder.creamer,
    sweetenerSelect: state.builder.sweetener,
    sizeSelect: state.builder.size,
    temperatureSelect: state.builder.temperature
  };

  Object.entries(selectedValues).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.value = value;
  });

  const addonsList = $('#addonsList');
  if (addonsList) {
    addonsList.innerHTML = state.ingredients.addons.map(a => `
      <button type="button" class="switch ${state.builder.addons.includes(a) ? 'active' : ''}" data-addon="${a}">${a}</button>
    `).join('');
  }

  const sizeSelect = $('#sizeSelect');
  if (sizeSelect) sizeSelect.value = state.builder.size;
  const tempSelect = $('#temperatureSelect');
  if (tempSelect) tempSelect.value = state.builder.temperature;
  const sweetnessSlider = $('#sweetnessSlider');
  if (sweetnessSlider) sweetnessSlider.value = state.builder.sweetness;
  const sweetnessValue = $('#sweetnessValue');
  if (sweetnessValue) sweetnessValue.textContent = state.builder.sweetness;
}

function renderBuilderExtras() {
  const wrap = $('#builderExtras');
  if (!wrap) return;
  const analysis = analyzeCoffee(state.builder);
  const time = brewEstimate(state.builder);
  wrap.innerHTML = `
    <div class="mini-panel">
      <div class="small">Brew time</div>
      <strong>${time} min</strong>
      <div class="small">${state.builder.temperature === 'Cold' ? 'Cold extraction' : 'Hot extraction'}</div>
    </div>
    <div class="mini-panel">
      <div class="small">Compatibility</div>
      <strong>${flavorCompatibility(analysis)}</strong>
      <div class="small">${recommendCustomer(analysis)}</div>
    </div>
  `;
}

function renderSavedRecipes() {
  const wrap = $('#savedRecipes');
  if (!wrap) return;
  if (!state.presets.length) {
    wrap.innerHTML = `
      <div class="mini-panel empty-state">
        <div class="small">Recipe Vault</div>
        <strong>No saved recipes yet</strong>
        <div class="small">Save your current build to keep a reusable blueprint.</div>
      </div>
    `;
    return;
  }

  wrap.innerHTML = state.presets.slice(0, 6).map(preset => `
    <article class="saved-card">
      <div class="row">
        <strong>${preset.name}</strong>
        <span class="badge">${money(preset.price)}</span>
      </div>
      <div class="small">${preset.notes}</div>
      <div class="small">${preset.savedAt}</div>
      <div class="card-actions" style="margin-top: 12px;">
        <button class="ghost mini" type="button" onclick="applyPreset('${preset.id}')">Load</button>
        <button class="ghost mini" type="button" onclick="duplicatePreset('${preset.id}')">Clone</button>
      </div>
    </article>
  `).join('');
}

function renderCart() {
  const cartList = $('#cartList');
  if (!cartList) return;

  const cartCount = $('#cartCount');
  if (cartCount) cartCount.textContent = state.cart.reduce((sum, item) => sum + item.qty, 0);

  cartList.innerHTML = state.cart.map(item => `
    <div class="cart-item">
      <img src="${item.image || 'assets/images/hero.svg'}" alt="${item.name}">
      <div class="cart-copy">
        <strong>${item.name}</strong>
        <div class="muted small">${item.custom ? 'Custom recipe' : item.category || 'Coffee item'}</div>
        <div class="small">${money(item.price)} each</div>
        <div class="small">${item.custom ? buildBuilderSummary(item) : (item.description || '')}</div>
      </div>
      <div class="qty">
        <button type="button" onclick="changeQty('${item.cartId}', -1)">−</button>
        <span>${item.qty}</span>
        <button type="button" onclick="changeQty('${item.cartId}', 1)">+</button>
      </div>
      <div class="cart-actions">
        <button class="ghost mini" type="button" onclick="duplicateItem('${item.cartId}')">Copy</button>
        <button class="ghost mini" type="button" onclick="moveItemUp('${item.cartId}')">Up</button>
        <button class="ghost mini" type="button" onclick="removeItem('${item.cartId}')">Remove</button>
      </div>
    </div>
  `).join('') || `<div class="empty-state panel" style="padding:16px">Your cart is empty. Add a signature brew or explore the menu.</div>`;

  const subtotal = state.cart.reduce((s, i) => s + (Number(i.price) || 0) * (Number(i.qty) || 1), 0);
  const serviceFee = subtotal > 0 ? Math.max(0.25, subtotal * 0.045) : 0;
  const total = subtotal + serviceFee;

  $('#subtotal') && ($('#subtotal').textContent = money(subtotal));
  $('#serviceFee') && ($('#serviceFee').textContent = money(serviceFee));
  $('#cartTotal') && ($('#cartTotal').textContent = money(total));
}

function renderOrders() {
  const ordersList = $('#ordersList');
  if (!ordersList) return;
  if (!state.orders.length) {
    ordersList.innerHTML = '<div class="small">No orders yet</div>';
  } else {
    ordersList.innerHTML = state.orders.slice().reverse().slice(0, 4).map(o => `
      <article class="testimonial order-card">
        <div class="row">
          <div>
            <div class="small">#${o.code}</div>
            <strong>${money(o.total)}</strong>
          </div>
          <span class="badge">${o.stage}</span>
        </div>
        <div class="small">${o.timestamp}</div>
        <div class="small">${o.customer?.fullName || 'Guest checkout'}</div>
        <div class="card-actions" style="margin-top: 12px;">
          <button class="ghost mini" type="button" onclick="repeatOrder('${o.code}')">Reorder</button>
          <button class="ghost mini" type="button" onclick="showOrderDetails('${o.code}')">Details</button>
        </div>
      </article>
    `).join('');
  }
}

function updateAnalytics() {
  const ordersCount = state.orders.length;
  const revenue = state.orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const topAddon = state.analytics?.salesStatistics?.topAddon || 'Caramel Syrup';
  $('#analyticsOrders') && ($('#analyticsOrders').textContent = ordersCount);
  $('#analyticsRevenue') && ($('#analyticsRevenue').textContent = money(revenue));
  $('#analyticsTopAddon') && ($('#analyticsTopAddon').textContent = topAddon.replace(/ Syrup$/, ''));
  $('#analyticsAverage') && ($('#analyticsAverage').textContent = Number(state.analytics?.averageRatings || 4.8).toFixed(1));
}



function renderAdmin() {
  const adminStats = $('#adminStats');
  if (!adminStats) return;
  const revenue = state.orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0);
  const avg = state.orders.length ? revenue / state.orders.length : 0;
  const invValues = Object.values(state.inventory || {});
  const totalStock = invValues.reduce((sum, item) => sum + (Number(item.stock) || 0), 0);
  const lowStock = invValues.filter(item => item.stock > 0 && item.stock <= item.minStock).length;
  const outOfStock = invValues.filter(item => item.stock <= 0).length;
  const activeCount = invValues.filter(item => item.active !== false).length;
  const soldTotal = invValues.reduce((sum, item) => sum + (Number(item.sold) || 0), 0);
  const inactiveCount = invValues.filter(item => item.active === false).length;
  const criticalList = state.products
    .map(product => ({ product, inv: getInventoryItem(product.id) }))
    .filter(({ inv }) => inv.stock <= inv.minStock)
    .slice(0, 3);

  adminStats.innerHTML = [
    { label: 'Total Orders', value: state.orders.length },
    { label: 'Revenue', value: money(revenue) },
    { label: 'Avg Order', value: money(avg) },
    { label: 'Favorites', value: state.favorites.length }
  ].map(s => `
    <div class="panel metric-card">
      <div class="small">${s.label}</div>
      <strong>${s.value}</strong>
    </div>
  `).join('');

  const overviewStats = $('#adminOverviewStats');
  if (overviewStats) {
    overviewStats.innerHTML = [
      { label: 'Items live', value: activeCount },
      { label: 'Critical items', value: criticalList.length },
      { label: 'Inactive', value: inactiveCount },
      { label: 'Sold units', value: soldTotal },
    ].map(s => `
      <div class="panel metric-card">
        <div class="small">${s.label}</div>
        <strong>${s.value}</strong>
      </div>
    `).join('');
  }

  const invAlerts = $('#adminInventoryAlerts');
  if (invAlerts) {
    invAlerts.innerHTML = criticalList.length
      ? criticalList.map(({ product, inv }) => {
          const tone = inv.stock <= 0 ? 'danger' : 'warn';
          return `<div class="inventory-alert ${tone}">
            <div>
              <strong>${product.name}</strong>
              <span>${inventoryStatus(inv)} · ${inv.stock} units left</span>
            </div>
            <span class="small">${product.category}</span>
          </div>`;
        }).join('')
      : `<div class="inventory-alert good"><div><strong>All stocks healthy</strong><span>No immediate replenishment needed.</span></div><span class="small">Neon stable</span></div>`;
  }

  const invStats = $('#adminInventoryStats');
  if (invStats) {
    invStats.innerHTML = [
      { label: 'Items', value: state.products.length },
      { label: 'Total stock', value: totalStock },
      { label: 'Low stock', value: lowStock },
      { label: 'Out of stock', value: outOfStock },
      { label: 'Active listings', value: activeCount },
      { label: 'Units sold', value: soldTotal },
    ].map(s => `
      <div class="panel metric-card">
        <div class="small">${s.label}</div>
        <strong>${s.value}</strong>
      </div>
    `).join('');
  }

  const adminLegend = $('#adminInventoryLegend');
  if (adminLegend) {
    adminLegend.innerHTML = `
      <span class="legend-chip good">Healthy</span>
      <span class="legend-chip warn">Watch</span>
      <span class="legend-chip danger">Critical</span>
      <span class="legend-chip live">Auto-synced</span>
      <span class="legend-chip lock">Editable in-place</span>
    `;
  }

  const adminOrders = $('#adminOrders');
  if (adminOrders) {
    adminOrders.innerHTML = state.orders.slice().reverse().slice(0, 8).map(o => `
      <div class="testimonial admin-order-card">
        <div class="small">#${o.code}</div>
        <strong>${money(o.total)}</strong>
        <div class="small">${o.stage}</div>
        <div class="small">${o.timestamp}</div>
      </div>
    `).join('') || '<div class="small">No orders yet</div>';
  }

  const adminActivity = $('#adminActivity');
  if (adminActivity) {
    adminActivity.innerHTML = (state.auditLog || []).map(entry => `
      <article class="admin-activity-item">
        <div class="row">
          <strong>${entry.action}</strong>
          <span class="small">${entry.timestamp}</span>
        </div>
        <div class="small">${entry.detail || 'No additional details'}</div>
      </article>
    `).join('') || '<div class="small">No admin activity yet.</div>';
  }

  const adminInventory = $('#adminInventory');
  if (adminInventory) {
    const items = createInventorySnapshot();
    adminInventory.innerHTML = items.map(product => {
      const inv = getInventoryItem(product.id);
      const status = inventoryStatus(inv);
      const tone = inventoryStatusTone(inv);
      const pressure = inventoryPressure(inv);
      const health = inventoryHealthLabel(inv);
      const fill = Math.min(100, Math.max(0, pressure));
      return `
        <article class="inventory-card ${tone}">
          <div class="inventory-card-top">
            <div>
              <div class="inventory-title-row">
                <h4>${product.name}</h4>
                <span class="inventory-sku">#${product.id.toUpperCase()}</span>
              </div>
              <div class="small">${product.category} · ${product.description}</div>
            </div>
            <span class="badge inventory-status ${tone}">${status}</span>
          </div>

          <div class="inventory-bar" aria-hidden="true">
            <div class="inventory-bar-fill ${tone}" style="width: ${fill}%"></div>
          </div>
          <div class="inventory-meter-row">
            <span class="small">Health: <strong>${health}</strong></span>
            <span class="small">${fill}% stocked</span>
          </div>

          <div class="inventory-meta">
            <div><span class="small">Stock</span><strong>${inv.stock}</strong></div>
            <div><span class="small">Min</span><strong>${inv.minStock}</strong></div>
            <div><span class="small">Sold</span><strong>${inv.sold}</strong></div>
            <div><span class="small">Reserved</span><strong>${inv.reserved || 0}</strong></div>
          </div>

          <div class="inventory-quick-actions">
            <button class="ghost mini" type="button" onclick="adjustInventory('${product.id}', -5)">−5</button>
            <button class="ghost mini" type="button" onclick="adjustInventory('${product.id}', -1)">−1</button>
            <button class="ghost mini" type="button" onclick="adjustInventory('${product.id}', 1)">+1</button>
            <button class="ghost mini" type="button" onclick="adjustInventory('${product.id}', 5)">+5</button>
          </div>

          <div class="inventory-direct">
            <div class="control">
              <label class="small">Set stock</label>
              <input class="control inventory-input" type="number" min="0" value="${inv.stock}" onchange="setInventoryStock('${product.id}', this.value)" />
            </div>
            <div class="inventory-direct-actions">
              <button class="ghost mini" type="button" onclick="topUpInventory('${product.id}')">Top up</button>
              <button class="ghost mini" type="button" onclick="toggleInventoryActive('${product.id}')">${inv.active ? 'Hide' : 'Activate'}</button>
            </div>
          </div>

          <div class="inventory-footer">
            <label class="small">Minimum stock</label>
            <input class="control inventory-input" type="number" min="0" value="${inv.minStock}" onchange="setInventoryMin('${product.id}', this.value)" />
          </div>

          <div class="inventory-note">
            <span>${inv.active ? 'Active listing' : 'Hidden from menu'}</span>
            <span>Updated ${inv.updatedAt || 'just now'}</span>
          </div>
        </article>
      `;
    }).join('') || '<div class="small">No inventory matches the filter.</div>';
  }
}


function updateBuilder() {

  const b = state.builder;
  const analysis = analyzeCoffee(b);
  const price = calcPrice(b);
  const nutritionPanel = nutrition(b);
  const name = buildCoffeeName(b);
  const summary = buildBuilderSummary(b);

  const recipeName = $('#recipeName');
  if (recipeName) recipeName.textContent = name;
  const recipeNotes = $('#recipeNotes');
  if (recipeNotes) recipeNotes.textContent = summary;
  const recipePrice = $('#recipePrice');
  if (recipePrice) recipePrice.textContent = money(price);

  $('#intensityVal') && ($('#intensityVal').textContent = Math.round((analysis.strength + analysis.bitterness) / 2));
  $('#sweetVal') && ($('#sweetVal').textContent = analysis.sweet);
  $('#smoothVal') && ($('#smoothVal').textContent = Math.round((analysis.creaminess + analysis.balance) / 2));

  const setBar = (id, value) => {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.setProperty('--val', `${clamp(value, 0, 100)}%`);
  };
  setBar('intensityBar', Math.round((analysis.strength + analysis.bitterness) / 2));
  setBar('sweetBar', analysis.sweet);
  setBar('smoothBar', Math.round((analysis.creaminess + analysis.balance) / 2));

  $('#flavorMatch') && ($('#flavorMatch').textContent = generateFlavorSummary(b, analysis));
  $('#userMatch') && ($('#userMatch').textContent = recommendCustomer(analysis));
  $('#energyScore') && ($('#energyScore').textContent = Math.round((analysis.strength + analysis.aroma) / 2));
  $('#luxuryScore') && ($('#luxuryScore').textContent = analysis.luxury);
  $('#baristaNote') && ($('#baristaNote').textContent = baristaRecommendation(b, analysis));

  $('#nutritionCalories') && ($('#nutritionCalories').textContent = `${nutritionPanel.calories} kcal`);
  $('#nutritionSugar') && ($('#nutritionSugar').textContent = `${nutritionPanel.sugar}g`);
  $('#nutritionFat') && ($('#nutritionFat').textContent = `${nutritionPanel.fat}g`);
  $('#nutritionProtein') && ($('#nutritionProtein').textContent = `${nutritionPanel.protein}g`);
  $('#nutritionCaffeine') && ($('#nutritionCaffeine').textContent = `${nutritionPanel.caffeine}mg`);

  renderBuilderExtras();
  updateBrewTimer();
}

function updateBrewTimer() {
  const wrap = $('#builderExtras');
  const target = $('#builderExtras') ? $('#builderExtras') : null;
  const timerPanel = document.getElementById('builderExtras');
  if (!timerPanel) return;
  // timer visuals are rendered in renderBuilderExtras; this keeps the metric responsive.
}

function renderTrackedStages(stageIndex = 0) {
  const stagesWrap = $('#trackingProgress');
  if (!stagesWrap) return;
  const stages = ['Order Received', 'Payment Confirmed', 'Brewing', 'Packaging', 'Out for Delivery', 'Delivered'];
  stagesWrap.innerHTML = stages.map((stage, idx) => `
    <div class="stage ${idx <= stageIndex ? 'active' : ''}">${stage}</div>
  `).join('');
}

function updateTracking(order) {
  if (!order) return;
  const stages = ['Order Received', 'Payment Confirmed', 'Brewing', 'Packaging', 'Out for Delivery', 'Delivered'];
  const stageIndex = Math.max(0, stages.indexOf(order.stage));
  const trackingCode = $('#trackingCode');
  if (trackingCode) trackingCode.textContent = order.code;
  $('#trackingStageName') && ($('#trackingStageName').textContent = order.stage);
  renderTrackedStages(stageIndex);
  const eta = estimateDelivery(order);
  const deliveryETA = $('#deliveryETA');
  if (deliveryETA) {
    deliveryETA.innerHTML = `
      <div class="small">Delivery estimate</div>
      <strong>${eta}</strong>
      <div class="small">Based on your cart size and selected options.</div>
    `;
  }
}

function estimateDelivery(order) {
  const itemCount = (order?.items || []).reduce((sum, item) => sum + (item.qty || 1), 0);
  if (itemCount <= 1) return '20–30 minutes';
  if (itemCount <= 3) return '25–40 minutes';
  return '35–55 minutes';
}

function showOrderDetails(code) {
  const order = state.orders.find(o => o.code === code);
  if (!order) return;
  const items = (order.items || []).map(item => `${item.qty}× ${item.name}`).join(', ');
  showToast(`Order ${code}`, `${items || 'No items listed'} • ${money(order.total)}`);
}

function repeatOrder(code) {
  const order = state.orders.find(o => o.code === code);
  if (!order) return;
  const copied = (order.items || []).map(item => ({ ...clone(item), cartId: uid() }));
  state.cart = [...state.cart, ...copied];
  storage.set(STORAGE.cart, state.cart);
  renderCart();
  showToast('Order copied to cart', `Reorder #${code}`);
}

function addMenuToCart(id) {
  const product = state.products.find(p => p.id === id);
  if (!product) return;
  const inv = getInventoryItem(product.id);
  if (inv.stock <= 0 || product.available === false) {
    showToast('Out of stock', product.name);
    return;
  }
  state.cart.push({ ...clone(product), cartId: uid(), qty: 1, custom: false, sourceProductId: product.id });
  storage.set(STORAGE.cart, state.cart);
  renderCart();
  showToast('Added to cart', product.name);
}

function addBuilderToCart() {
  const coffee = {
    ...clone(state.builder),
    price: calcPrice(state.builder),
    name: buildCoffeeName(state.builder),
    cartId: uid(),
    qty: 1,
    custom: true,
    image: 'assets/images/hero.svg',
    description: buildBuilderSummary(state.builder),
    sourceProductId: inventoryTargetId({ base: state.builder.base, name: state.builder.base }) || 'latte',
  };
  state.cart.push(coffee);
  storage.set(STORAGE.cart, state.cart);
  renderCart();
  showToast('Custom recipe added', coffee.name);
}

function removeItem(cartId) {
  state.cart = state.cart.filter(item => item.cartId !== cartId);
  storage.set(STORAGE.cart, state.cart);
  renderCart();
}

function changeQty(cartId, delta) {
  const item = state.cart.find(i => i.cartId === cartId);
  if (!item) return;
  item.qty = Math.max(1, (Number(item.qty) || 1) + delta);
  storage.set(STORAGE.cart, state.cart);
  renderCart();
}

function duplicateItem(cartId) {
  const item = state.cart.find(i => i.cartId === cartId);
  if (!item) return;
  state.cart.push({ ...clone(item), cartId: uid() });
  storage.set(STORAGE.cart, state.cart);
  renderCart();
  showToast('Item duplicated');
}

function moveItemUp(cartId) {
  const idx = state.cart.findIndex(i => i.cartId === cartId);
  if (idx > 0) {
    [state.cart[idx], state.cart[idx - 1]] = [state.cart[idx - 1], state.cart[idx]];
    storage.set(STORAGE.cart, state.cart);
    renderCart();
  }
}

function saveCart() {
  storage.set(STORAGE.cart, state.cart);
}

function loadCart() {
  state.cart = storage.get(STORAGE.cart, []);
}

function toggleAvailability(id) {
  const p = state.products.find(x => x.id === id);
  if (!p) return;
  p.available = !p.available;
  renderMenu();
  renderAdmin();
}

function openCheckout() {
  if (state.cart.length === 0) {
    showToast('Cart is empty', 'Add items before checkout.');
    return;
  }
  const modal = $('#checkoutModal');
  if (modal) modal.classList.add('open');
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (modal) modal.classList.remove('open');
}

function startTracking(code) {
  const order = state.orders.find(o => o.code === code) || state.orders[state.orders.length - 1];
  renderTrackedStages(order ? ['Order Received', 'Payment Confirmed', 'Brewing', 'Packaging', 'Out for Delivery', 'Delivered'].indexOf(order.stage) : 0);
  updateTracking(order);
}

function renderOrdersAndTracking() {
  renderOrders();
  const latest = state.orders[state.orders.length - 1];
  if (latest) updateTracking(latest);
  else renderTrackedStages(0);
}

function attachEvents() {
  const searchInput = $('#searchInput');
  if (searchInput) {
    searchInput.addEventListener('input', e => {
      state.search = e.target.value;
      renderMenu();
    });
  }

  $('#searchBtn')?.addEventListener('click', () => {
    const input = $('#searchInput');
    input?.focus();
    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $$('.filter-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      $$('.filter-btn').forEach(b => b.classList.remove('active'));
      e.currentTarget.classList.add('active');
      state.filter = e.currentTarget.dataset.filter;
      renderMenu();
    });
  });

  $('#baseSelect')?.addEventListener('change', e => { state.builder.base = e.target.value; updateBuilder(); });
  $('#beanSelect')?.addEventListener('change', e => { state.builder.bean = e.target.value; updateBuilder(); });
  $('#grindSelect')?.addEventListener('change', e => { state.builder.grind = e.target.value; updateBuilder(); });
  $('#creamerSelect')?.addEventListener('change', e => { state.builder.creamer = e.target.value; updateBuilder(); });
  $('#sweetenerSelect')?.addEventListener('change', e => { state.builder.sweetener = e.target.value; updateBuilder(); });
  $('#sizeSelect')?.addEventListener('change', e => { state.builder.size = e.target.value; updateBuilder(); });
  $('#temperatureSelect')?.addEventListener('change', e => { state.builder.temperature = e.target.value; updateBuilder(); });

  const sweetnessSlider = $('#sweetnessSlider');
  if (sweetnessSlider) {
    sweetnessSlider.addEventListener('input', e => {
      state.builder.sweetness = parseInt(e.target.value, 10);
      const sweetnessValue = $('#sweetnessValue');
      if (sweetnessValue) sweetnessValue.textContent = e.target.value;
      updateBuilder();
    });
  }

  const addonsList = $('#addonsList');
  if (addonsList) {
    addonsList.addEventListener('click', e => {
      const target = e.target;
      if (target.classList.contains('switch')) {
        toggleAddon(target.dataset.addon);
      }
    });
  }

  $('#addToCartBtn')?.addEventListener('click', addBuilderToCart);
  $('#saveBlueprintBtn')?.addEventListener('click', saveBlueprint);
  $('#randomizeRecipeBtn')?.addEventListener('click', randomizeRecipe);
  $('#copyRecipeBtn')?.addEventListener('click', copyRecipeBrief);

  $('#cartOpen')?.addEventListener('click', () => {
    document.getElementById('cartPanel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });

  $('#checkoutBtn')?.addEventListener('click', openCheckout);

  $('#checkoutForm')?.addEventListener('submit', e => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const code = uid();
    const baseItems = state.cart.map(item => clone(item));

    const subtotal = baseItems.reduce((sum, item) => sum + (Number(item.price) || 0) * (Number(item.qty) || 1), 0);
    const serviceFee = subtotal > 0 ? Math.max(0.25, subtotal * 0.045) : 0;
    const total = +(subtotal + serviceFee).toFixed(2);

    const required = new Map();
    baseItems.forEach(item => {
      const targetId = inventoryTargetId(item);
      if (!targetId) return;
      required.set(targetId, (required.get(targetId) || 0) + (Number(item.qty) || 1));
    });

    for (const [id, qty] of required.entries()) {
      const inv = getInventoryItem(id);
      if ((Number(inv.stock) || 0) < qty) {
        const product = state.products.find(p => p.id === id);
        showToast('Insufficient stock', `${product ? product.name : id} needs ${qty}, only ${inv.stock} left.`);
        return;
      }
    }

    required.forEach((qty, id) => {
      const inv = getInventoryItem(id);
      inv.stock = Math.max(0, (Number(inv.stock) || 0) - qty);
      inv.sold = (Number(inv.sold) || 0) + qty;
      inv.updatedAt = nowStamp();
      inv.active = inv.stock > 0 ? inv.active : false;
    });
    syncAvailabilityFromInventory();
    saveInventory();

    const order = {
      code,
      items: baseItems,
      subtotal: +subtotal.toFixed(2),
      serviceFee: +serviceFee.toFixed(2),
      total,
      stage: 'Order Received',
      timestamp: nowStamp(),
      customer: {
        fullName: form.get('fullName') || '',
        phone: form.get('phone') || '',
        address: form.get('address') || '',
        payment: form.get('payment') || '',
        notes: form.get('notes') || ''
      }
    };

    state.orders.push(order);
    storage.set(STORAGE.orders, state.orders);
    state.analytics.salesStatistics.orders = state.orders.length;
    state.analytics.salesStatistics.revenue = +(state.orders.reduce((sum, o) => sum + (Number(o.total) || 0), 0)).toFixed(2);
    storage.set(STORAGE.analytics, state.analytics);

    state.cart = [];
    storage.set(STORAGE.cart, state.cart);

    renderCart();
    renderOrdersAndTracking();
    renderAdmin();
    updateAnalytics();

    const trackingCode = $('#trackingCode');
    if (trackingCode) trackingCode.textContent = code;
    updateTracking(order);

    closeModal('checkoutModal');
    showToast('Order placed', `Tracking code: ${code}`);
  });

  $('#checkoutClose')?.addEventListener('click', () => closeModal('checkoutModal'));

  $('#clearDataBtn')?.addEventListener('click', () => {
    if (!confirm('Clear the cart and order history from this device?')) return;
    state.cart = [];
    state.orders = [];
    state.analytics = clone(fallbackData.analytics);
    state.inventory = defaultInventory(state.products);
    storage.set(STORAGE.cart, []);
    storage.set(STORAGE.orders, []);
    storage.set(STORAGE.analytics, state.analytics);
    saveInventory();
    renderCart();
    renderOrdersAndTracking();
    renderAdmin();
    updateAnalytics();
    showToast('Local data cleared');
  });

  $('#openAdmin')?.addEventListener('click', () => {
    openAdminWorkspace();
  });

  $('#adminClose')?.addEventListener('click', () => {
    if (ADMIN_VIEW) {
      window.close();
      return;
    }
    closeModal('adminModal');
  });

  $('#adminLoginBtn')?.addEventListener('click', () => {
    const adminPass = $('#adminPass');
    if (adminPass && adminPass.value.trim() === 'admin') {
      $('#adminGate') && ($('#adminGate').style.display = 'none');
      $('#adminBoard') && ($('#adminBoard').style.display = 'grid');
      showToast('Admin unlocked');
      renderAdmin();
    } else {
      showToast('Wrong password', 'Try the demo password: admin');
    }
  });

  $('#adminInventorySearch')?.addEventListener('input', e => {
    state.inventorySearch = e.target.value || '';
    renderAdmin();
  });

  $('#adminInventoryFilter')?.addEventListener('change', e => {
    state.inventoryFilter = e.target.value || 'all';
    renderAdmin();
  });

  $('#adminInventoryCategory')?.addEventListener('change', e => {
    state.inventoryCategory = e.target.value || 'all';
    renderAdmin();
  });

  $('#adminInventorySort')?.addEventListener('change', e => {
    state.inventorySort = e.target.value || 'critical';
    renderAdmin();
  });

  $('#adminRestockLow')?.addEventListener('click', restockLowInventory);
  $('#adminRestockLowInline')?.addEventListener('click', restockLowInventory);
  $('#adminResetInventory')?.addEventListener('click', () => {
    if (!confirm('Reset all inventory counts to defaults?')) return;
    resetInventory();
  });
  $('#adminResetInventoryInline')?.addEventListener('click', () => {
    if (!confirm('Reset all inventory counts to defaults?')) return;
    resetInventory();
  });
  $('#adminExportInventory')?.addEventListener('click', exportInventoryCSV);

  $('#adminExport')?.addEventListener('click', () => {
    const data = { orders: state.orders, analytics: state.analytics, presets: state.presets, favorites: state.favorites, inventory: state.inventory };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `noir-roast-export-${Date.now()}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    showToast('Data exported');
  });

  document.addEventListener('keydown', e => {
    if (e.ctrlKey && e.altKey && e.key.toLowerCase() === 'a') {
      openAdminWorkspace();
      showToast('Admin shortcut opened', 'Opened in a dedicated tab');
    }
    if (e.key === 'Escape') {
      ['checkoutModal', 'adminModal'].forEach(id => closeModal(id));
    }
  });
}

function openAdminWorkspace() {
  const url = new URL(window.location.href);
  url.searchParams.set('view', 'admin');
  const opened = window.open(url.toString(), '_blank', 'noopener,noreferrer');
  if (!opened) {
    $('#adminModal')?.classList.add('open');
    showToast('Popup blocked', 'Opened admin in the current tab instead.');
  }
}

function exportInventoryCSV() {
  const rows = [
    ['id', 'name', 'category', 'stock', 'minStock', 'sold', 'reserved', 'active', 'updatedAt'],
    ...state.products.map(product => {
      const inv = getInventoryItem(product.id);
      return [
        product.id,
        product.name,
        product.category,
        inv.stock,
        inv.minStock,
        inv.sold,
        inv.reserved || 0,
        inv.active ? 'yes' : 'no',
        inv.updatedAt || ''
      ];
    })
  ];
  const csv = rows.map(row => row.map(cell => {
    const value = String(cell ?? '');
    return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  }).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `noir-roast-inventory-${Date.now()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  pushAudit('Inventory exported', 'CSV download generated');
  showToast('Inventory exported', 'CSV file generated');
}

function openAdminWorkspace() {
  const url = new URL(window.location.href);
  url.searchParams.set('view', 'admin');
  const opened = window.open(url.toString(), '_blank', 'noopener,noreferrer');
  if (!opened) {
    $('#adminModal')?.classList.add('open');
    showToast('Popup blocked', 'Opened admin in the current tab instead.');
  }
}

function exportInventoryCSV() {
  const rows = [
    ['id', 'name', 'category', 'stock', 'minStock', 'sold', 'reserved', 'active', 'updatedAt'],
    ...state.products.map(product => {
      const inv = getInventoryItem(product.id);
      return [
        product.id,
        product.name,
        product.category,
        inv.stock,
        inv.minStock,
        inv.sold,
        inv.reserved || 0,
        inv.active ? 'yes' : 'no',
        inv.updatedAt || ''
      ];
    })
  ];
  const csv = rows.map(row => row.map(cell => {
    const value = String(cell ?? '');
    return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  }).join(',')).join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `noir-roast-inventory-${Date.now()}.csv`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  pushAudit('Inventory exported', 'CSV download generated');
  showToast('Inventory exported', 'CSV file generated');
}

async function boot() {
  try {
    const [products, ingredients, orders, analytics] = await Promise.all([
      loadJSON('data/products.json', fallbackData.products),
      loadJSON('data/ingredients.json', fallbackData.ingredients),
      Promise.resolve(storage.get(STORAGE.orders, [])),
      Promise.resolve(storage.get(STORAGE.analytics, fallbackData.analytics))
    ]);

    state.products = products;
    state.ingredients = ingredients;
    state.orders = orders;
    state.analytics = analytics;
    state.favorites = storage.get(STORAGE.favorites, []);
    state.presets = storage.get(STORAGE.presets, []);
    state.inventory = storage.get(STORAGE.inventory, defaultInventory(products));
    state.auditLog = storage.get(STORAGE.adminLog, state.auditLog || []);
    syncAvailabilityFromInventory();
    loadCart();
    setTheme();
    saveInventory();

    renderFeatured();
    renderMenu();
    renderOptions();
    renderSavedRecipes();
    updateBuilder();
    renderCart();
    renderOrdersAndTracking();
    renderAdmin();
    updateAnalytics();
    attachEvents();

    if (ADMIN_VIEW) {
      document.body.classList.add('admin-view');
      const adminModal = $('#adminModal');
      if (adminModal) adminModal.classList.add('open');
    }

    const loadingEl = $('#loading');
    if (loadingEl) loadingEl.classList.add('done');

    showToast('Welcome to Noir Roast', 'Guest checkout is ready.');

    const obs = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('visible');
      });
    }, { threshold: 0.14 });

    $$('.reveal').forEach(el => obs.observe(el));
  } catch (error) {
    console.error('Boot error:', error);
    $('#loading')?.classList.add('done');
    showToast('App loaded with fallback data');
  }
}

function showOrderDetails(code) {
  const order = state.orders.find(o => o.code === code);
  if (!order) return;
  const items = (order.items || []).map(item => `${item.qty}× ${item.name}`).join(', ');
  showToast(`Order ${code}`, `${items || 'No items listed'} • ${money(order.total)}`);
}

window.addMenuToCart = addMenuToCart;
window.changeQty = changeQty;
window.removeItem = removeItem;
window.duplicateItem = duplicateItem;
window.moveItemUp = moveItemUp;
window.toggleAvailability = toggleAvailability;
window.adjustInventory = adjustInventory;
window.setInventoryStock = setInventoryStock;
window.setInventoryMin = setInventoryMin;
window.toggleInventoryActive = toggleInventoryActive;
window.topUpInventory = topUpInventory;
window.startTracking = startTracking;
window.openCheckout = openCheckout;
window.toggleFavorite = toggleFavorite;
window.setBuilderFromProduct = setBuilderFromProduct;
window.applyPreset = applyPreset;
window.duplicatePreset = duplicatePreset;
window.repeatOrder = repeatOrder;
window.showOrderDetails = showOrderDetails;
window.openAdminWorkspace = openAdminWorkspace;

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
