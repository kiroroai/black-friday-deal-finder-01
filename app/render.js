// render.js — turns deals into HTML. No network, no templates from elsewhere:
// every string here is built from the deal data in data.js.

import { META, VERDICTS } from './data.js';
import { discountPct, dollarsSaved } from './filters.js';

export function money(n) {
  const text = Number.isInteger(n) ? String(n) : n.toFixed(2);
  return '$' + text;
}

// Dollars saved, rounded to cents and formatted once, for cards and detail pages alike.
export function savedText(deal) {
  return money(Math.round(dollarsSaved(deal) * 100) / 100);
}

function esc(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function verdictChip(verdict) {
  const v = VERDICTS[verdict];
  return '<span class="verdict verdict-' + verdict + '">' + v.label + '</span>';
}

export function dealCard(deal, rank) {
  const pct = discountPct(deal);
  const rankBadge =
    typeof rank === 'number'
      ? '<span class="rank">#' + rank + '</span> '
      : '';
  const alt = deal.alt
    ? '<p class="alt">Also ' +
      money(deal.alt.price) +
      ' at ' +
      esc(deal.alt.store) +
      ' — <a href="' +
      esc(deal.alt.url) +
      '" target="_blank" rel="noopener">check ' +
      esc(deal.alt.store) +
      '</a></p>'
    : '';
  return (
    '<article class="card">' +
    '<p class="eyebrow">' +
    rankBadge +
    esc(deal.category) +
    ' · ' +
    esc(deal.store) +
    '</p>' +
    '<h3><a href="#/deal/' +
    deal.id +
    '">' +
    esc(deal.name) +
    '</a></h3>' +
    '<p class="prices"><span class="sale">' +
    money(deal.sale) +
    '</span> <s class="usual">' +
    money(deal.usual) +
    '</s> <span class="off">−' +
    pct +
    '%</span></p>' +
    '<p class="save">You save ' +
    savedText(deal) +
    '</p>' +
    '<p class="verdict-line">' +
    verdictChip(deal.verdict) +
    ' <span class="verdict-why">' +
    esc(VERDICTS[deal.verdict].blurb) +
    '</span></p>' +
    '<p class="note">' +
    esc(deal.note) +
    '</p>' +
    alt +
    '<p class="checked">Checked ' +
    META.checkedDate +
    ' · Source: ' +
    esc(deal.source) +
    '</p>' +
    '<p class="actions"><a class="btn" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">View at ' +
    esc(deal.store) +
    ' →</a> <a class="btn ghost" href="#/deal/' +
    deal.id +
    '">Details</a></p>' +
    '</article>'
  );
}

export function listView(deals, total, state) {
  const cards = deals.map((deal, i) => dealCard(deal, i + 1)).join('\n');
  const empty =
    '<p class="empty">No deals match those filters. <a href="#/">Clear the filters</a> and try again.</p>';
  return (
    '<p class="count">Showing <strong>' +
    deals.length +
    '</strong> of ' +
    total +
    ' deals · sorted by ' +
    esc(sortLabel(state.sort)) +
    '</p>' +
    (deals.length ? '<div class="grid">' + cards + '</div>' : empty)
  );
}

function sortLabel(sort) {
  if (sort === 'pct') return 'biggest discount';
  if (sort === 'save') return 'most dollars saved';
  if (sort === 'price') return 'lowest price';
  return 'best deal first';
}

export function detailView(deal, backHref) {
  const pct = discountPct(deal);
  const back = backHref || '#/';
  const alt = deal.alt
    ? '<p class="alt big">Same product at ' +
      esc(deal.alt.store) +
      ': <strong>' +
      money(deal.alt.price) +
      '</strong> — <a href="' +
      esc(deal.alt.url) +
      '" target="_blank" rel="noopener">check ' +
      esc(deal.alt.store) +
      '</a></p>'
    : '<p class="alt big">We found this price at one store only. Compare it before you buy.</p>';
  return (
    '<p class="back"><a href="' +
    back +
    '">← All deals</a></p>' +
    '<article class="detail">' +
    '<p class="eyebrow">' +
    esc(deal.category) +
    ' · ' +
    esc(deal.store) +
    '</p>' +
    '<h2>' +
    esc(deal.name) +
    '</h2>' +
    '<p class="prices big"><span class="sale">' +
    money(deal.sale) +
    '</span> <s class="usual">' +
    money(deal.usual) +
    '</s> <span class="off">−' +
    pct +
    '%</span></p>' +
    '<p class="save big">You save ' +
    savedText(deal) +
    ' (' +
    pct +
    '% off the usual price)</p>' +
    '<p class="verdict-line">' +
    verdictChip(deal.verdict) +
    ' <span class="verdict-why">' +
    esc(VERDICTS[deal.verdict].blurb) +
    '</span></p>' +
    '<h3>Why we call it that</h3>' +
    '<p>' +
    esc(deal.note) +
    '</p>' +
    '<h3>How we checked it</h3>' +
    '<p>Price read on <strong>' +
    META.checkedDate +
    '</strong> from the store or the deals source named below. ' +
    'Prices move fast in Black Friday week — confirm the live price at the store before you buy.</p>' +
    '<p class="checked">Source: ' +
    esc(deal.source) +
    '</p>' +
    alt +
    '<p class="actions"><a class="btn" href="' +
    esc(deal.url) +
    '" target="_blank" rel="noopener">View at ' +
    esc(deal.store) +
    ' →</a></p>' +
    '</article>'
  );
}
