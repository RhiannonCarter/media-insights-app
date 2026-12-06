/* global d3, Metrics */
(function () {
  const DATA_URL = 'data/brand_campaign_media_sample.csv';
  const M = window.Metrics;

  const fmt = {
    money: (v) => (v == null ? '—' : '$' + d3.format('.3~s')(v).replace('G', 'B')),
    count: (v) => (v == null ? '—' : d3.format('.3~s')(v).replace('G', 'B')),
    roas: (v) => (v == null ? '—' : d3.format('.2f')(v) + 'x'),
    pct: (v) => (v == null ? '—' : d3.format('+.1%')(v)),
    dollars: d3.format('$,.0f'),
    cents: d3.format('$,.2f'),
    int: (v) => d3.format(',')(Math.round(v)),
  };
  const parseDay = d3.utcParse('%Y-%m-%d');
  const fmtWeek = d3.utcFormat('%b %-d');
  const fmtDate = d3.utcFormat('%b %-d, %Y');

  // Which direction counts as good for each headline metric (null = neutral).
  const METRICS = [
    { key: 'roas', label: 'ROAS', format: fmt.roas, upIsGood: true },
    { key: 'spend', label: 'Spend', format: fmt.money, upIsGood: null },
    { key: 'impressions', label: 'Impressions', format: fmt.count, upIsGood: true },
  ];

  const state = { rows: [], brand: '' };
  const $ = (sel) => document.querySelector(sel);

  function setText(el, text) {
    if (el) el.textContent = text;
  }

  function renderSummary(k) {
    const lede = $('#lede');
    lede.replaceChildren();
    if (!k) {
      lede.textContent = 'No data for this brand.';
      setText($('#period'), '—');
      return;
    }
    const b = (text) => Object.assign(document.createElement('b'), { textContent: text });
    const t = (text) => document.createTextNode(text);
    const dir = k.roas_chg == null ? 'unchanged' : Math.abs(k.roas_chg) < 0.005 ? 'flat' : k.roas_chg > 0 ? 'up' : 'down';
    lede.append(
      t(`In the last 4 weeks, ${state.brand || 'all brands'} returned `), b(fmt.roas(k.roas)),
      t(' in revenue per dollar on '), b(fmt.money(k.spend)),
      t(` of spend. ROAS is ${dir} `), b(fmt.pct(k.roas_chg)),
      t(' on the prior 4 weeks, and '), b(k.top_channel ?? '—'),
      t(' returned the most at '), b(fmt.roas(k.top_roas)), t('.')
    );
    const end = d3.utcDay.offset(parseDay(k.window_end), 6);
    setText($('#period'), `${fmtDate(parseDay(k.window_start))} – ${fmtDate(end)}`);
  }

  function renderCards(k) {
    for (const m of METRICS) {
      setText($(`[data-kpi="${m.key}"]`), k ? m.format(k[m.key]) : '—');
      const delta = $(`[data-delta="${m.key}"]`);
      const v = k ? k[`${m.key}_chg`] : null;
      setText(delta, fmt.pct(v));
      delta.classList.remove('good', 'bad', 'neutral');
      if (v == null || m.upIsGood == null || Math.abs(v) < 0.005) delta.classList.add('neutral');
      else delta.classList.add(v > 0 === m.upIsGood ? 'good' : 'bad');
    }

    // ROAS target: label from the single ROAS_TARGET constant, value green when met, red when missed.
    setText($('#roas-target'), `Target ${d3.format('.1f')(M.ROAS_TARGET)}x`);
    const roasValue = $('[data-kpi="roas"]');
    const hit = k ? M.meetsTarget(k.roas) : null;
    roasValue.classList.remove('good', 'bad');
    if (hit !== null) roasValue.classList.add(hit ? 'good' : 'bad');
  }

  function renderSparkline(el, data, m) {
    el.replaceChildren();
    const points = data.filter((d) => d[m.key] != null);
    if (!points.length) return;

    const W = Math.max(el.clientWidth, 140), H = 84, pad = { t: 6, r: 5, b: 20, l: 5 };
    const x = d3.scaleUtc(d3.extent(points, (d) => parseDay(d.week_start)), [pad.l, W - pad.r]);
    const [lo, hi] = d3.extent(points, (d) => d[m.key]);
    const padY = (hi - lo) * 0.15 || hi * 0.05 || 1;
    const y = d3.scaleLinear([lo - padY, hi + padY], [H - pad.b, pad.t]);
    const accent = 'var(--accent)';
    const first = points[0], last = points[points.length - 1];

    const svg = d3.select(el).append('svg')
      .attr('height', H).attr('viewBox', `0 0 ${W} ${H}`).attr('role', 'img')
      .attr('aria-label', `${m.label} by week, ${fmtWeek(parseDay(first.week_start))} to ${fmtWeek(parseDay(last.week_start))}: from ${m.format(first[m.key])} to ${m.format(last[m.key])}`);

    svg.append('line').attr('x1', pad.l).attr('x2', W - pad.r).attr('y1', H - pad.b).attr('y2', H - pad.b).style('stroke', 'var(--grid)');
    svg.append('path').datum(points)
      .attr('d', d3.area().x((d) => x(parseDay(d.week_start))).y0(H - pad.b).y1((d) => y(d[m.key])))
      .style('fill', accent).style('opacity', 0.12);
    svg.append('path').datum(points)
      .attr('d', d3.line().x((d) => x(parseDay(d.week_start))).y((d) => y(d[m.key])))
      .style('fill', 'none').style('stroke', accent).style('stroke-width', 2);
    svg.append('circle').attr('cx', x(parseDay(last.week_start))).attr('cy', y(last[m.key])).attr('r', 3.5).style('fill', accent);
    svg.append('text').attr('x', pad.l).attr('y', H - 4).attr('text-anchor', 'start').text(fmtWeek(parseDay(first.week_start)));
    svg.append('text').attr('x', W - pad.r).attr('y', H - 4).attr('text-anchor', 'end').text(fmtWeek(parseDay(last.week_start)));

    const focus = svg.append('circle').attr('r', 4).style('fill', 'var(--panel)').style('stroke', accent).style('stroke-width', 2).style('display', 'none');
    const tip = document.createElement('div');
    tip.className = 'bm-tip';
    tip.hidden = true;
    el.appendChild(tip);

    svg.append('rect').attr('width', W).attr('height', H).style('fill', 'transparent').style('cursor', 'crosshair')
      .on('pointermove pointerdown', (event) => {
        const t = x.invert(d3.pointer(event, svg.node())[0]);
        const d = points.reduce((a, c) => (Math.abs(parseDay(c.week_start) - t) < Math.abs(parseDay(a.week_start) - t) ? c : a));
        const cx = x(parseDay(d.week_start)), cy = y(d[m.key]);
        focus.attr('cx', cx).attr('cy', cy).style('display', null);
        const label = document.createElement('span');
        label.textContent = `Week of ${fmtWeek(parseDay(d.week_start))}  `;
        tip.replaceChildren(label, document.createTextNode(m.format(d[m.key])));
        tip.hidden = false;
        tip.style.left = Math.max(0, Math.min(W - tip.offsetWidth, cx - tip.offsetWidth / 2)) + 'px';
        tip.style.top = cy - 8 + 'px';
      })
      .on('pointerleave', () => { focus.style('display', 'none'); tip.hidden = true; });
  }

  function shareBar(value, total) {
    const bar = document.createElement('span');
    bar.className = 'bm-share';
    bar.style.width = Math.round(40 * (total ? value / total : 0)) + 'px';
    return bar;
  }

  function emptyRow(tbody, cols, text) {
    const td = tbody.insertRow().insertCell();
    td.colSpan = cols;
    td.textContent = text;
  }

  function renderCampaigns(rows) {
    const tbody = $('#campaign-rows');
    tbody.replaceChildren();
    if (!rows.length) return emptyRow(tbody, 5, 'No campaigns for this brand in the last 4 weeks.');
    const total = d3.sum(rows, (r) => r.spend);
    let prevBrand = null;
    for (const r of rows) {
      const tr = tbody.insertRow();
      const firstOfBrand = r.brand !== prevBrand;
      if (firstOfBrand && prevBrand !== null) tr.className = 'group';
      prevBrand = r.brand;
      const brand = tr.insertCell();
      brand.textContent = r.brand;
      if (!firstOfBrand) brand.className = 'muted';
      const campaign = tr.insertCell();
      campaign.textContent = r.campaign;
      campaign.className = 'left';
      tr.insertCell().textContent = fmt.roas(r.roas);
      const spend = tr.insertCell();
      spend.textContent = fmt.dollars(r.spend);
      spend.appendChild(shareBar(r.spend, total));
      tr.insertCell().textContent = fmt.int(r.impressions);
    }
  }

  function renderChannels(rows) {
    const tbody = $('#channel-rows');
    tbody.replaceChildren();
    if (!rows.length) return emptyRow(tbody, 6, 'No channel data for this brand in the last 4 weeks.');
    const total = d3.sum(rows, (r) => r.spend);
    for (const r of rows) {
      const tr = tbody.insertRow();
      tr.insertCell().textContent = r.channel;
      const spend = tr.insertCell();
      spend.textContent = fmt.dollars(r.spend);
      spend.appendChild(shareBar(r.spend, total));
      tr.insertCell().textContent = fmt.int(r.impressions);
      tr.insertCell().textContent = r.cpm == null ? '—' : fmt.cents(r.cpm);
      tr.insertCell().textContent = fmt.dollars(r.revenue);
      tr.insertCell().textContent = fmt.roas(r.roas);
    }
  }

  function render() {
    const rows = M.filterByBrand(state.rows, state.brand);
    const k = M.kpis(rows);
    const weekly = M.weekly(rows);
    renderSummary(k);
    renderCards(k);
    for (const m of METRICS) renderSparkline($(`[data-chart="${m.key}"]`), weekly, m);
    renderCampaigns(M.byCampaign(rows));
    renderChannels(M.byChannel(rows));
  }

  function showError(message) {
    const el = $('#error');
    el.textContent = message;
    el.hidden = false;
    setText($('#lede'), 'The media data could not be loaded.');
  }

  function readBrandFromUrl() {
    const brand = new URLSearchParams(location.search).get('brand') || '';
    const select = $('#brand-filter');
    if ([...select.options].some((o) => o.value === brand)) select.value = brand;
    return select.value;
  }

  function init() {
    const select = $('#brand-filter');
    state.brand = readBrandFromUrl();
    select.addEventListener('change', () => {
      state.brand = select.value;
      const url = new URL(location.href);
      if (state.brand) url.searchParams.set('brand', state.brand);
      else url.searchParams.delete('brand');
      history.replaceState(null, '', url);
      render();
    });

    let resizeTimer;
    window.addEventListener('resize', () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => state.rows.length && render(), 150);
    });

    d3.csv(DATA_URL)
      .then((raw) => {
        state.rows = M.normalize(raw);
        render();
      })
      .catch((err) => showError(`Could not load ${DATA_URL}: ${err.message}. Serve the folder over HTTP (see README).`));
  }

  init();
})();
