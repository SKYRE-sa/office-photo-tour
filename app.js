(function () { 'use strict';
// Sky Re office photo tour: path-traced pictures of the as-built, furnished office. Every piece in a picture carries a tag that opens its card.
const $ = (s) => document.querySelector(s);
const { SHOP, QUOTE, IMGS, ITEMS, SUGG, GHOST } = window.SKYRE;
const SHOTS = window.SKYRE_TOUR.shots;
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sar = (n) => 'SAR ' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const ALL = { ...ITEMS, ...SUGG, ...GHOST };
const LINES = Object.keys(ITEMS).length;
const prodUrl = (it) => it.url || SHOP + '/products/' + it.h + (it.v ? '?variant=' + it.v : '');
const shopName = (it) => it.src === 'oak' ? 'Oak House' : 'Al Rugaib';
const lineTotal = (it) => it.lt ?? Math.round(it.p * it.q * 100) / 100;
const IMGSET = IMGS instanceof Set ? IMGS : new Set(Array.isArray(IMGS) ? IMGS : String(IMGS).split(' '));
const imgs = (it) => [0, 1].map((k) => it.h + '__' + k).filter((n) => IMGSET.has(n)).map((n) => 'img/' + n + '.jpg');
const st = { seen: new Set(), tags: true, i: -1 };
const placed = [], MK = {};                    // the earlier page's card code looks these up; the tour has no 3D markers
let toastT = 0;
function toast(s) { const t = $('#toast'); t.textContent = s; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => { t.style.display = 'none'; }, 3200); }

// ------------------------------------------------------------------ cards, list and council (as in the walk-through)
const srcKind = (it) => it.ghost ? 'In Line Concept’s plan · still missing' : it.sugg ? 'Suggested plant · ' + sar(it.p) : it.src === 'oak' ? 'Oak House · ×' + it.q + ' · ' + sar(it.p) + ' each' : it.src === 'open' ? 'Not ordered yet' + (it.svc ? ' · service' : ' · ×' + it.q) : 'Al Rugaib quotation · ×' + it.q + ' · ' + sar(it.p) + ' each';
// ------------------------------------------------------------------ panel: item card, list, council
const panel = $('#panel'), pbody = $('#pbody');
const closePanel = () => { panel.classList.remove('open'); document.body.classList.remove('panel-open'); };
$('#pclose').onclick = closePanel;
function openPanel(title, html) { $('#ptitle').textContent = title; pbody.innerHTML = html; pbody.scrollTop = 0; panel.classList.add('open'); document.body.classList.add('panel-open'); }
function openItem(key, label) {
  const it = ALL[key]; if (!it) return;
  if (!it.sugg && !it.ghost && !st.seen.has(key)) {
    st.seen.add(key); updSeen();
    for (const p of placed) if (p.key === key && p.marker) p.marker.material = MK.seen;
    if (st.seen.size === LINES) setTimeout(() => toast(`All ${LINES} lines inspected`), 400);
  }
  const ph = imgs(it), s = it.src;
  const kind = it.ghost ? `<span class="k ghost">${srcKind(it)}</span>` : it.sugg ? '<span class="k sugg">Suggested by the design council · not ordered</span>' : s === 'oak' ? '<span class="k oak">Oak House</span>' : s === 'open' ? '<span class="k ghost">Not on the Al Rugaib quotation · not ordered yet</span>' : `<span class="k">On Al Rugaib’s quotation ${QUOTE.no}</span>`;
  const price = it.ghost ? `<dt>Needed</dt><dd class="num">${it.q}</dd>`
    : it.sugg ? `<dt>Price</dt><dd class="num">${esc(sar(it.p))} <span class="note">(seen 30 Nov)</span></dd>`
    : s === 'open' ? `<dt>Reference price</dt><dd class="num">${esc(sar(it.p))} <span class="note">(Al Rugaib website, 1 Dec)</span></dd>${it.svc ? '' : `<dt>Quantity</dt><dd class="num">${it.q}</dd>`}`
    : `<dt>${s === 'q' ? 'Quoted price' : 'Unit price'}</dt><dd class="num">${esc(sar(it.p))}${it.was ? ` <span class="note">(was ${esc(sar(it.was))})</span>` : ''}</dd><dt>Quantity</dt><dd class="num">${it.q}</dd><dt>Line total</dt><dd class="num">${esc(sar(lineTotal(it)))}</dd>${it.web && it.web !== it.p ? `<dt>Website price</dt><dd class="num">${esc(sar(it.web))} <span class="note">(1 Dec)</span></dd>` : ''}`;
  const links = it.h ? `<a class="p" href="${prodUrl(it)}" target="_blank" rel="noopener">Open on ${shopName(it)}</a>` : '';
  const foot = it.ghost ? it.note : it.sugg ? 'Shown to complete the planting plan; order it only if you want it.'
    : s === 'oak' ? 'Model is drawn to the size on Oak House’s sheet; the photos are Oak House’s. The price includes VAT and was read on 6 Dec 2026.'
    : s === 'open' ? `Shown from your earlier selection. It is not on quotation ${QUOTE.no}, so it still needs a supplier.`
    : `Quotation ${QUOTE.no} of ${QUOTE.date}: the price includes VAT, delivery is in 5 to 7 days and the wooden frame has a five-year warranty. The photo is Al Rugaib’s.`;
  openPanel(it.r, `
    ${ph.length ? `<img class="ph" id="ph" src="${ph[0]}" alt="${esc(it.n)}">` : ''}
    ${ph.length > 1 ? `<div class="thumbs">${ph.map((u, i) => `<button data-src="${u}" aria-label="Photo ${i + 1}"><img src="${u}" alt=""></button>`).join('')}</div>` : ''}
    ${kind}<h3>${esc(it.n)}</h3>
    ${it.ar ? `<div class="ar" dir="rtl" lang="ar">${esc(it.ar)}</div>` : ''}
    ${label && label !== it.n ? `<div class="note" style="margin:0 0 10px">${esc(label)}</div>` : ''}
    <div class="acts">${links}<button class="q" id="toList">All items</button></div>
    <dl>${it.sku ? `<dt>${s === 'oak' ? 'Model' : 'SKU'}</dt><dd>${esc(it.sku)}</dd>` : ''}${price}<dt>Size</dt><dd>${esc(it.dim)}</dd><dt>Finish</dt><dd>${esc(it.fin)}</dd><dt>Placed</dt><dd>${esc(it.at)}</dd>${it.tag ? `<dt>Availability</dt><dd>${esc(it.tag)}</dd>` : ''}</dl>
    ${it.alias ? `<p class="note">${esc(it.alias)}.</p>` : ''}
    <p class="note">${esc(foot)}</p>`);
  pbody.querySelectorAll('.thumbs button').forEach((b) => { b.onclick = () => { $('#ph').src = b.dataset.src; }; });
  $('#toList').onclick = showList;
}
function updSeen() { $('#seen').textContent = `Inspected ${st.seen.size} of ${LINES}`; const b = $('#bItems small'); if (b) b.textContent = `${st.seen.size} of ${LINES} inspected`; }
function showList() {
  const groups = {};
  for (const [k, it] of Object.entries(ALL)) (groups[it.r] = groups[it.r] || []).push([k, it]);
  const of = (s) => Object.values(ITEMS).filter((it) => it.src === s);
  const tot = (s) => of(s).reduce((a, it) => a + lineTotal(it), 0), pcs = (s) => of(s).reduce((a, it) => a + (it.svc ? 0 : it.q), 0);
  const meta = (it) => it.ghost ? 'needed ×' + it.q : it.sugg ? 'suggested · ' + esc(sar(it.p)) : it.src === 'open' ? (it.svc ? 'service' : '×' + it.q) + ' · not ordered yet' : '×' + it.q + ' · ' + esc(sar(lineTotal(it))) + ' · ' + shopName(it);
  openPanel('Furniture list', `<div class="list">
    <div class="tot"><span>Al Rugaib quotation ${QUOTE.no}</span><span class="num">${esc(sar(QUOTE.total))}</span></div>
    <div class="tot"><span>Oak House · ${pcs('oak')} pieces</span><span class="num">${esc(sar(tot('oak')))}</span></div>
    <div class="tot"><span>Not ordered yet</span><span class="num">${of('open').length} lines</span></div>
    <p class="note">The quotation total is as printed. It counts the meeting table’s seven parts twice (SAR 4,804.70 a group); with one group it is ${esc(sar(QUOTE.oneTable))}. A SAR 75 delivery fee comes on top.</p>
    ${Object.entries(groups).map(([g, rows]) => `<h4>${esc(g)}</h4>` + rows.map(([k, it]) => { const ph = imgs(it)[0]; return `<button class="li" data-k="${k}">${ph ? `<img src="${ph}" alt="">` : '<span></span>'}<span><span class="nm">${esc(it.n)}</span><br><span class="mt">${meta(it)}</span></span><span class="ck">${st.seen.has(k) ? '✓' : ''}</span></button>`; }).join('')).join('')}
    <p class="note">Al Rugaib prices are from quotation ${QUOTE.no} of ${QUOTE.date}; Oak House prices were read on 6 Dec 2026. All include VAT. Select a line to walk to it and open its card.</p></div>`);
  pbody.querySelectorAll('.li').forEach((b) => { b.onclick = () => { showMe(b.dataset.k); if (innerWidth >= 760) openItem(b.dataset.k); }; });
}
function showCouncil() {
  const oak = Object.values(ITEMS).filter((it) => it.src === 'oak'), oakTot = oak.reduce((t, it) => t + lineTotal(it), 0), oakPcs = oak.reduce((t, it) => t + it.q, 0);
  const open = Object.values(ITEMS).filter((it) => it.src === 'open').length, quoted = Object.values(ITEMS).filter((it) => it.src === 'q').length;
  openPanel('Design council', `<div class="council">
  <p class="note" style="margin-top:0">Workplace architect, furniture designer and stylist. On 6 Dec 2026 the walk-through was brought in line with Al Rugaib’s quotation ${QUOTE.no} of ${QUOTE.date} and your three Oak House choices, on Line Concept’s plan of 26 Nov. Only the built fit-out is kept; gold tags are on the quotation, blue tags are Oak House and grey tags are not ordered yet.</p>
  <h4>The pictures</h4><ul>
  <li>Each picture is path-traced in Blender Cycles from the as-built model: real glass reflections, soft shadows, light bounced between surfaces. Nothing is drawn live in the browser.</li>
  <li>The office is redrawn from the site photos and video of 6 Dec and Line Concept’s design set of 27 Aug: carpet tiles, the ceiling with its LED lines and slot diffusers, five linear pendants over the desks, the timber-slat rafts, the crescent film on the meeting-room glass, the navy panelling and the oak joinery.</li>
  <li>The furniture is modelled by hand from the suppliers’ photos at their listed sizes. It is close, not a scan: seams, stitching and exact proportions can differ from the delivered pieces.</li>
  <li>Reception desk: built with the tall cream counter towards the east wall and the oak worktop turning down at the west end, the mirror of the earlier model.</li>
  <li>North wall: a fire bell and a call point sit where one artwork was planned, about 2.7 m from the east wall, so that artwork is shown 1.1 m further west.</li>
  <li>The view through the glass is a generic Riyadh skyline with the two neighbouring towers roughed in. It is not a survey.</li></ul>
  <h4>Your changes of 6 Dec, as placed</h4><ol>
  <li>Nagham sofa (Oak House, 220 × 90 × 75 cm) in place of the three Rawcliffe chairs: along the planter counter, facing the reception desk, with the navy end towards the entrance.</li>
  <li>Two Hidn chairs (Oak House, 115 × 90 × 75 cm each) in place of the Iscaro pair: side by side on the north wall, on your right as you come in. The Korestone table and the Bluebond side table that stood with that pair are gone, as you asked; the side table moved to the sofa, because it comes with the Bluebond set.</li>
  <li>Two Sadafa chairs (Oak House, 85 × 80 × 72 cm each) in place of the Ats Chair: one at each end of the Dallas sofa, turned in towards the table. The Atrium green table and the Korestone rectangular table are out to make room; the Haileeton table and the marble drink table are on the quotation and stay.</li></ol>
  <h4>What the quotation changes</h4><ul>
  <li>${quoted} lines are on the quotation and carry its prices, VAT included. Its printed total is ${esc(sar(QUOTE.total))}. Delivery is in 5 to 7 days, a SAR 75 delivery fee comes on top, and the five-year warranty covers the wooden frame.</li>
  <li>Oak House: ${oakPcs} pieces, ${esc(sar(oakTot))} with VAT, delivery in Riyadh in 2 to 15 working days.</li>
  <li>One Medium back chair (CL19-PM) is quoted. It is the ninth chair at the meeting table, at the head; the reception desk has no chair, as you decided on 6 Dec.</li>
  <li>The Crown Lounge Chair is quoted and stays in the focus room, as you confirmed on 6 Dec.</li>
  <li>${open} lines of the earlier selection are not on the quotation and are not ordered yet: eight of the nine meeting-room chairs, the High Back Chair at the CEO desk, the Yarlow desk, one Korestone table, six vases and the painting service.</li></ul>
  <h4>Points to settle before ordering</h4><ol>
  <li>Oak House sofa listing: the page is titled as the navy Sadafa tub chair (model SO-0011-NV, 85 × 80 × 72 cm), but its photos, price and size sheet are the Nagham sofa (SO-0012-NV). Confirm with Oak House that this listing delivers the sofa.</li>
  <li>Meeting table: the quotation lists the Arc table as seven parts and repeats the whole group (lines 13 to 19 and 20 to 26), SAR 4,804.70 a group, both counted in its total. One group already matches the website price of the complete table (SAR 4,805.91). Ask Al Rugaib to remove the second group; the total is then ${esc(sar(QUOTE.oneTable))}.</li>
  <li>Meeting-room chairs: nine are kept, as you decided. One is on Al Rugaib’s quotation and eight await a quotation, to be sought later. If all nine are to come from one supplier, take the single chair off Al Rugaib’s quotation.</li>
  <li>The quoted chair: the quotation describes the CL19-PM as “SERMON – MB RED”. Confirm its colour, so that it matches the other eight.</li></ol>
  <h4>Still missing (grey see-through pieces)</h4><ul>
  <li>Two workstation desks: Line Concept marks them as missing items. The four Bordo doubles seat eight of the ten; the two task chairs shown there are on the quotation.</li></ul>
  <h4>Measured clearances</h4><ul>
  <li>Reception: 0.33 m between the sofa and the coffee table, 0.96 m between the coffee table and the reception desk, 1.07 m between the Hidn chairs and the reception desk, 0.89 m between the Hidn chairs and the sofa on the way to the workspace, and 1.06 m along the meeting-room glass.</li>
  <li>Huddle room (2.79 × 4.08 m): it is a tight fit. Each Sadafa chair has 8 cm to the sofa and 6 to 8 cm to the glass behind it. There is 0.90 m to walk in past the open door, 0.41 m between the sofa and the table, and 0.78 m between the table and the screen wall.</li>
  <li>Focus room (1.21 m wide): 0.45 m to pass the Crown chair on the way to the desk.</li></ul>
  <h4>Other placements</h4><ul>
  <li>Bluebond set: the coffee table stands in front of the ivory run of the sofa, one side table in front of the navy end and one at the south end.</li>
  <li>Huddle room: the display screen is on the west partition, opposite the Dallas sofa, as in Line Concept’s render.</li>
  <li>Artworks: Line Concept marks five locations. Only a Painting Installation Service (SAR 39) was selected and no artworks; the pictures shown are placeholders.</li>
  <li>Sizes not on Al Rugaib’s site: the CL19-PM and the Crown chair are modelled at typical sizes.</li></ul>
  <h4>Suggested plants (not ordered)</h4><ul>
  <li>Olive 225 cm in the CEO office and Hawaii palm 170 cm behind the reception desk; fiddle 150 cm and monstera 120 cm in the open workspace and meeting room; split philo 40 cm on the planter counter and the focus desk.</li></ul></div>`);
}

// ------------------------------------------------------------------ pictures and tags
const stage = $('#stage'), frame = $('#frame'), hot = $('#hot'), pics = [$('#phA'), $('#phB')], tag = $('#tag');
let flip = 0;
const kind = (it) => it.ghost ? 'ghost' : it.sugg ? 'sugg' : it.src === 'oak' ? 'oak' : it.src === 'open' ? 'open' : 'cart';
function drawTags() {
  if (st.i < 0) return;
  hot.innerHTML = SHOTS[st.i].tags.map((t) => `<button class="hs ${st.seen.has(t.k) ? 'seen' : kind(ALL[t.k])}" style="left:${(t.x * 100).toFixed(2)}%;top:${(t.y * 100).toFixed(2)}%" data-k="${t.k}" data-l="${esc(t.l)}" aria-label="${esc(t.l)}"></button>`).join('');
}
function go(i, key) {
  i = (i + SHOTS.length) % SHOTS.length;
  const s = SHOTS[i], same = i === st.i; st.i = i;
  if (!same) {
    const el = pics[flip], other = pics[1 - flip]; flip = 1 - flip;
    el.onload = () => { el.classList.add('on'); other.classList.remove('on'); };
    el.src = s.src; el.alt = `${s.n}: rendered picture of the furnished office`;
  }
  $('#where').textContent = `${s.n} · ${s.ar}`; drawTags();
  document.querySelectorAll('#rooms button').forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const t = key && s.tags.find((q) => q.k === key);
  requestAnimationFrame(() => { const over = frame.offsetWidth - stage.clientWidth; if (over > 0) stage.scrollLeft = Math.max(0, Math.min(over, (t ? t.x : 0.5) * frame.offsetWidth - stage.clientWidth / 2)); });
  new Image().src = SHOTS[(i + 1) % SHOTS.length].src;
}
function showMe(key) {
  const order = [st.i, ...SHOTS.keys()].filter((k) => k >= 0), k = order.find((j) => SHOTS[j].tags.some((t) => t.k === key));
  if (k == null) { toast('This piece is not in any of the pictures'); return; }
  go(k, key);
  const b = hot.querySelector(`.hs[data-k="${key}"]`); if (b) { b.classList.add('ping'); setTimeout(() => b.classList.remove('ping'), 1600); }
  if (innerWidth < 760) closePanel();
}
hot.addEventListener('click', (e) => { const b = e.target.closest('.hs'); if (b) openItem(b.dataset.k, b.dataset.l); });
hot.addEventListener('pointerover', (e) => {
  const b = e.target.closest('.hs'); if (!b || e.pointerType === 'touch') return;
  const it = ALL[b.dataset.k], r = b.getBoundingClientRect();
  tag.className = it.sugg ? 'sugg' : it.src === 'open' ? 'ghost' : it.src === 'oak' ? 'oak' : '';
  tag.innerHTML = `<b>${esc(b.dataset.l)}</b><span>${esc(srcKind(it))}</span>`;
  tag.style.left = (r.left + r.width / 2) + 'px'; tag.style.top = r.top + 'px'; tag.style.display = 'block';
});
hot.addEventListener('pointerout', (e) => { if (e.target.closest('.hs')) tag.style.display = 'none'; });
new MutationObserver(drawTags).observe($('#seen'), { childList: true, characterData: true, subtree: true });

// ------------------------------------------------------------------ film
const film = $('#film'), vid = $('#vid');
function openFilm() { if (!vid.getAttribute('src')) vid.src = 'film.mp4'; film.classList.add('open'); const p = vid.play(); if (p && p.catch) p.catch(() => {}); }
function closeFilm() { vid.pause(); film.classList.remove('open'); }
$('#filmx').onclick = closeFilm; film.addEventListener('click', (e) => { if (e.target === film) closeFilm(); });

// ------------------------------------------------------------------ dock and keys
$('#rooms').innerHTML = SHOTS.map((s, i) => `<button data-i="${i}" aria-pressed="false">${esc(s.n)}<small>${esc(s.ar)} · ${i + 1}</small></button>`).join('');
$('#rooms').querySelectorAll('button').forEach((b) => { b.onclick = () => go(+b.dataset.i); });
function enter() { $('#start').classList.add('hide'); $('#dock').classList.remove('hide'); if (st.i < 0) go(0); }
function toggleTags() { st.tags = !st.tags; document.body.classList.toggle('notags', !st.tags); $('#bTags').setAttribute('aria-pressed', st.tags); }
$('#sWalk').onclick = enter; $('#sBird').onclick = () => { enter(); openFilm(); };
$('#bFilm').onclick = openFilm; $('#bTags').onclick = toggleTags; $('#bItems').onclick = showList; $('#bCouncil').onclick = showCouncil;
$('#prev').onclick = () => go(st.i - 1); $('#next').onclick = () => go(st.i + 1);
addEventListener('keydown', (e) => {
  if (e.target.closest && e.target.closest('input,textarea')) return;
  if (e.code === 'Escape') { if (film.classList.contains('open')) closeFilm(); else closePanel(); return; }
  if (film.classList.contains('open')) return;
  if (e.code === 'ArrowRight') { enter(); go(st.i + 1); } else if (e.code === 'ArrowLeft') { enter(); go(st.i - 1); }
  const d = e.key >= '1' && e.key <= '9' ? +e.key : 0; if (d && d <= SHOTS.length) { enter(); go(d - 1); }
  if (e.code === 'KeyG') toggleTags(); if (e.code === 'KeyI') showList(); if (e.code === 'KeyC') showCouncil(); if (e.code === 'KeyF') openFilm();
});
pics[0].onload = () => pics[0].classList.add('on'); pics[0].src = SHOTS[0].src; flip = 1; st.i = 0; drawTags(); $('#where').textContent = `${SHOTS[0].n} · ${SHOTS[0].ar}`;
document.querySelector('#rooms button').setAttribute('aria-pressed', 'true');
updSeen();
window.__ready = true; window.__tour = { go, st, shots: SHOTS };
})();
