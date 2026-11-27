// main.js — boots Deal Scout: reads the hash route, wires the controls,
// renders the list or a single deal. All state lives in the URL hash, so a
// filtered view or a deal page is a link you can share or screenshot.

import { CATEGORIES, DEALS, META, STORES, VERDICTS } from './data.js';
import { averageDiscount, bestDeal, defaultState, totalSavings, visibleDeals } from './filters.js';
import { detailView, listView, money } from './render.js';

const view = document.getElementById('view');
const searchInput = document.getElementById('search');
const catChips = document.getElementById('cat-chips');
const storeSelect = document.getElementById('store');
const minOffSelect = document.getElementById('min-off');
const verdictChips = document.getElementById('verdict-chips');
const sortSelect = document.getElementById('sort');
const controls = document.getElementById('controls');

// The last list view's hash, so a deal page's "back" link returns to the
// same filtered list instead of dropping the shopper's filters.
let lastListHash = '#/';

// Header stats, computed from the real data — never hard-coded.
document.getElementById('stat-deals').textContent = String(DEALS.length);
document.getElementById('stat-avg').textContent = averageDiscount() + '%';
document.getElementById('stat-save').textContent = money(Math.round(totalSavings()));
document.getElementById('stat-best').textContent =
  bestDeal().name + ' — ' + money(bestDeal().sale);
document.getElementById('checked-date').textContent = META.checkedDate;
document.getElementById('sale-window').textContent = META.saleWindow;

// Build the category and verdict chips once; the active one follows the hash.
function buildChips(container, items, key, labels) {
  container.innerHTML = items
    .map(
      (item) =>
        '<button type="button" data-' +
        key +
        '="' +
        item +
        '">' +
        (labels ? labels[item] : item) +
        '</button>',
    )
    .join('');
}
buildChips(catChips, ['All'].concat(CATEGORIES), 'cat');
buildChips(verdictChips, ['All'].concat(Object.keys(VERDICTS)), 'verdict', {
  All: 'All verdicts',
  'true-low': 'True lows',
  strong: 'Strong',
  good: 'Good',
  modest: 'Modest',
});
STORES.forEach((store) => {
  const option = document.createElement('option');
  option.value = store;
  option.textContent = store;
  storeSelect.appendChild(option);
});

// Parse "#/deal/<id>" or "#/?q=..&cat=..&store=..&min=..&verdict=..&sort=..".
function parseHash() {
  const raw = window.location.hash.replace(/^#\/?/, '');
  if (raw.startsWith('deal/')) return { view: 'detail', id: raw.slice(5) };
  const state = defaultState();
  if (raw.startsWith('?')) {
    const params = new URLSearchParams(raw.slice(1));
    state.q = params.get('q') || '';
    state.cat = params.get('cat') || 'All';
    state.store = params.get('store') || 'All';
    state.minOff = Number(params.get('min') || 0);
    state.verdict = params.get('verdict') || 'All';
    state.sort = params.get('sort') || 'best';
  }
  return { view: 'list', state };
}

function writeHash(state) {
  const params = new URLSearchParams();
  if (state.q) params.set('q', state.q);
  if (state.cat !== 'All') params.set('cat', state.cat);
  if (state.store !== 'All') params.set('store', state.store);
  if (state.minOff) params.set('min', String(state.minOff));
  if (state.verdict !== 'All') params.set('verdict', state.verdict);
  if (state.sort !== 'best') params.set('sort', state.sort);
  const query = params.toString();
  window.location.hash = query ? '/?' + query : '/';
}

function syncControls(state) {
  searchInput.value = state.q;
  storeSelect.value = state.store;
  minOffSelect.value = String(state.minOff);
  sortSelect.value = state.sort;
  catChips.querySelectorAll('button').forEach((button) => {
    button.classList.toggle('active', button.dataset.cat === state.cat);
  });
  verdictChips.querySelectorAll('button').forEach((button) => {
    button.classList.toggle('active', button.dataset.verdict === state.verdict);
  });
  controls.style.display = '';
}

function render() {
  const route = parseHash();
  if (route.view === 'detail') {
    const deal = DEALS.find((d) => d.id === route.id);
    controls.style.display = 'none';
    view.innerHTML = deal
      ? detailView(deal, lastListHash)
      : '<p class="empty">That deal is not on the list. <a href="#/">Back to all deals</a>.</p>';
    document.title = deal ? deal.name + ' — Deal Scout' : 'Deal Scout';
    window.scrollTo(0, 0);
    return;
  }
  lastListHash = window.location.hash || '#/';
  const state = route.state;
  syncControls(state);
  const shown = visibleDeals(state);
  view.innerHTML = listView(shown, DEALS.length, state);
  document.title = 'Deal Scout — Black Friday 2026 deals, checked';
}

searchInput.addEventListener('input', () => {
  const route = parseHash();
  const state = route.view === 'list' ? route.state : defaultState();
  state.q = searchInput.value;
  writeHash(state);
});
catChips.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-cat]');
  if (!button) return;
  const state = parseHash().state || defaultState();
  state.cat = button.dataset.cat;
  writeHash(state);
});
verdictChips.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-verdict]');
  if (!button) return;
  const state = parseHash().state || defaultState();
  state.verdict = button.dataset.verdict;
  writeHash(state);
});
storeSelect.addEventListener('change', () => {
  const state = parseHash().state || defaultState();
  state.store = storeSelect.value;
  writeHash(state);
});
minOffSelect.addEventListener('change', () => {
  const state = parseHash().state || defaultState();
  state.minOff = Number(minOffSelect.value);
  writeHash(state);
});
sortSelect.addEventListener('change', () => {
  const state = parseHash().state || defaultState();
  state.sort = sortSelect.value;
  writeHash(state);
});

window.addEventListener('hashchange', render);

render();
