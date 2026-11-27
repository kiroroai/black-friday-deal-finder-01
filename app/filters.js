// filters.js — pure search / filter / sort logic for Deal Scout.
// Kept separate from rendering so the rules are testable on their own.

import { DEALS } from './data.js';

export const VERDICT_ORDER = ['true-low', 'strong', 'good', 'modest'];

export function discountPct(deal) {
  return Math.round((1 - deal.sale / deal.usual) * 100);
}

export function dollarsSaved(deal) {
  return deal.usual - deal.sale;
}

export function defaultState() {
  return { q: '', cat: 'All', store: 'All', minOff: 0, verdict: 'All', sort: 'best' };
}

// One pass over the deals: text search, then category, store, discount and verdict.
export function filterDeals(deals, state) {
  const q = state.q.trim().toLowerCase();
  return deals.filter((deal) => {
    if (q) {
      const hay = (deal.name + ' ' + deal.category + ' ' + deal.store).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    if (state.cat !== 'All' && deal.category !== state.cat) return false;
    if (state.store !== 'All' && deal.store !== state.store) return false;
    if (state.minOff > 0 && discountPct(deal) < state.minOff) return false;
    if (state.verdict !== 'All' && deal.verdict !== state.verdict) return false;
    return true;
  });
}

// Sorting: best first is verdict strength, then discount depth, then dollars saved.
export function sortDeals(deals, sort) {
  const list = deals.slice();
  if (sort === 'pct') {
    list.sort((a, b) => discountPct(b) - discountPct(a) || dollarsSaved(b) - dollarsSaved(a));
  } else if (sort === 'save') {
    list.sort((a, b) => dollarsSaved(b) - dollarsSaved(a) || discountPct(b) - discountPct(a));
  } else if (sort === 'price') {
    list.sort((a, b) => a.sale - b.sale || discountPct(b) - discountPct(a));
  } else {
    list.sort(
      (a, b) =>
        VERDICT_ORDER.indexOf(a.verdict) - VERDICT_ORDER.indexOf(b.verdict) ||
        discountPct(b) - discountPct(a),
    );
  }
  return list;
}

export function visibleDeals(state) {
  return sortDeals(filterDeals(DEALS, state), state.sort);
}

export function bestDeal() {
  return sortDeals(DEALS, 'best')[0];
}

export function averageDiscount() {
  const total = DEALS.reduce((sum, deal) => sum + discountPct(deal), 0);
  return Math.round(total / DEALS.length);
}

export function totalSavings() {
  return DEALS.reduce((sum, deal) => sum + dollarsSaved(deal), 0);
}
