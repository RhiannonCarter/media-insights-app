/**
 * Pure metric calculations for the Brand Media Performance dashboard.
 * Works in the browser (as window.Metrics) and in Node (module.exports),
 * so the same logic is shared by the page and the tests.
 *
 * Input rows match the CSV columns:
 *   week_start (YYYY-MM-DD), brand, campaign, channel, spend, revenue, impressions
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Metrics = api;
})(typeof self !== 'undefined' ? self : this, function () {
  const WINDOW_WEEKS = 4;
  /** The ROAS goal shown on the ROAS card. Change it here and the label and colours follow. */
  const ROAS_TARGET = 3.0;

  /** Convert CSV text cells to numbers; ignore rows with missing numbers. */
  function normalize(rows) {
    return rows
      .map((r) => ({
        week_start: String(r.week_start),
        brand: String(r.brand),
        campaign: String(r.campaign),
        channel: String(r.channel),
        spend: Number(r.spend),
        revenue: Number(r.revenue),
        impressions: Number(r.impressions),
      }))
      .filter((r) => [r.spend, r.revenue, r.impressions].every(Number.isFinite));
  }

  /** Keep one brand's rows; an empty brand means all brands. */
  function filterByBrand(rows, brand) {
    return brand ? rows.filter((r) => r.brand === brand) : rows;
  }

  function roas(revenue, spend) {
    return spend ? revenue / spend : null;
  }

  /** true when ROAS is at or above the target, false when below, null when there is no ROAS. */
  function meetsTarget(roas, target = ROAS_TARGET) {
    if (roas == null || !Number.isFinite(roas)) return null;
    return roas >= target;
  }

  function change(current, previous) {
    return previous ? current / previous - 1 : null;
  }

  function sortedWeeks(rows) {
    return [...new Set(rows.map((r) => r.week_start))].sort();
  }

  /** The latest N weeks and the N weeks before them. */
  function windows(rows, size = WINDOW_WEEKS) {
    const weeks = sortedWeeks(rows);
    return { current: weeks.slice(-size), previous: weeks.slice(-2 * size, -size) };
  }

  function totals(rows) {
    const t = rows.reduce(
      (acc, r) => {
        acc.spend += r.spend;
        acc.revenue += r.revenue;
        acc.impressions += r.impressions;
        return acc;
      },
      { spend: 0, revenue: 0, impressions: 0 }
    );
    t.roas = roas(t.revenue, t.spend);
    return t;
  }

  /** Group rows by key fields and total each group. */
  function groupTotals(rows, keys) {
    const groups = new Map();
    for (const r of rows) {
      const id = keys.map((k) => r[k]).join('\u0000');
      if (!groups.has(id)) groups.set(id, { key: Object.fromEntries(keys.map((k) => [k, r[k]])), rows: [] });
      groups.get(id).rows.push(r);
    }
    return [...groups.values()].map((g) => ({ ...g.key, ...totals(g.rows) }));
  }

  /** Headline figures: last 4 weeks vs the 4 weeks before, plus the top channel by ROAS. */
  function kpis(rows) {
    if (!rows.length) return null;
    const { current, previous } = windows(rows);
    const cur = totals(rows.filter((r) => current.includes(r.week_start)));
    const prev = totals(rows.filter((r) => previous.includes(r.week_start)));
    const channels = groupTotals(rows.filter((r) => current.includes(r.week_start)), ['channel']);
    const top = channels.reduce((best, c) => (c.roas != null && (!best || c.roas > best.roas) ? c : best), null);
    return {
      window_start: current[0],
      window_end: current[current.length - 1],
      ...cur,
      spend_chg: change(cur.spend, prev.spend),
      impressions_chg: change(cur.impressions, prev.impressions),
      roas_chg: previous.length ? change(cur.roas, prev.roas) : null,
      top_channel: top ? top.channel : null,
      top_roas: top ? top.roas : null,
    };
  }

  /** One row per week, summed across brands, campaigns and channels. */
  function weekly(rows) {
    return groupTotals(rows, ['week_start']).sort((a, b) => (a.week_start < b.week_start ? -1 : 1));
  }

  function lastWindow(rows) {
    const { current } = windows(rows);
    return rows.filter((r) => current.includes(r.week_start));
  }

  /** Channels over the last 4 weeks, highest spend first, with CPM. */
  function byChannel(rows) {
    return groupTotals(lastWindow(rows), ['channel'])
      .map((c) => ({ ...c, cpm: c.impressions ? (c.spend / c.impressions) * 1000 : null }))
      .sort((a, b) => b.spend - a.spend);
  }

  /** Campaigns per brand over the last 4 weeks, ordered by brand then campaign. */
  function byCampaign(rows) {
    return groupTotals(lastWindow(rows), ['brand', 'campaign']).sort(
      (a, b) => a.brand.localeCompare(b.brand) || a.campaign.localeCompare(b.campaign, undefined, { numeric: true })
    );
  }

  return { WINDOW_WEEKS, ROAS_TARGET, meetsTarget, normalize, filterByBrand, roas, change, windows, totals, kpis, weekly, byChannel, byCampaign };
});
