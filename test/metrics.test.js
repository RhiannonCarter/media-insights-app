const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const M = require('../src/metrics.js');

function row(week, brand, campaign, channel, spend, revenue, impressions) {
  return { week_start: week, brand, campaign, channel, spend, revenue, impressions };
}

// 8 weeks, two brands, one channel each: easy numbers to check by hand.
const weeks = ['2026-01-05', '2026-01-12', '2026-01-19', '2026-01-26', '2026-02-02', '2026-02-09', '2026-02-16', '2026-02-23'];
const fixture = weeks.flatMap((w, i) => [
  row(w, 'Brand 1', 'Campaign 1', 'Meta', 100, i < 4 ? 200 : 300, 1000),
  row(w, 'Brand 2', 'Campaign 1', 'TikTok', 50, 50, 500),
]);

test('roas and change handle zero denominators', () => {
  assert.equal(M.roas(300, 100), 3);
  assert.equal(M.roas(10, 0), null);
  assert.equal(M.change(110, 100).toFixed(2), '0.10');
  assert.equal(M.change(5, 0), null);
});

test('meetsTarget is true at or above the 3.0x target, false below, null when missing', () => {
  assert.equal(M.ROAS_TARGET, 3);
  assert.equal(M.meetsTarget(3.5), true);
  assert.equal(M.meetsTarget(3.0), true);
  assert.equal(M.meetsTarget(2.99), false);
  assert.equal(M.meetsTarget(null), null);
  assert.equal(M.meetsTarget(NaN), null);
});

test('normalize converts CSV text to numbers and drops bad rows', () => {
  const rows = M.normalize([
    { week_start: '2026-01-05', brand: 'B', campaign: 'C', channel: 'X', spend: '10.5', revenue: '21', impressions: '100' },
    { week_start: '2026-01-05', brand: 'B', campaign: 'C', channel: 'X', spend: '', revenue: 'n/a', impressions: '1' },
  ]);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].spend, 10.5);
});

test('kpis compare the last 4 weeks with the 4 before', () => {
  const k = M.kpis(fixture);
  assert.equal(k.window_start, '2026-02-02');
  assert.equal(k.window_end, '2026-02-23');
  assert.equal(k.spend, 600); // (100 + 50) x 4
  assert.equal(k.revenue, 1400); // (300 + 50) x 4
  assert.equal(k.impressions, 6000);
  assert.ok(Math.abs(k.roas - 1400 / 600) < 1e-9);
  assert.equal(k.spend_chg, 0);
  assert.ok(Math.abs(k.roas_chg - (1400 / 600) / (1000 / 600) + 1) < 1e-9);
  assert.equal(k.top_channel, 'Meta');
  assert.equal(k.top_roas, 3);
});

test('brand filter narrows every view', () => {
  const rows = M.filterByBrand(fixture, 'Brand 2');
  assert.equal(M.kpis(rows).spend, 200);
  assert.deepEqual(M.byCampaign(rows).map((r) => r.brand), ['Brand 2']);
  assert.deepEqual(M.byChannel(rows).map((r) => r.channel), ['TikTok']);
  assert.equal(M.filterByBrand(fixture, '').length, fixture.length);
});

test('weekly totals are ordered and summed across brands', () => {
  const w = M.weekly(fixture);
  assert.equal(w.length, 8);
  assert.equal(w[0].week_start, '2026-01-05');
  assert.equal(w[7].spend, 150);
});

test('kpis returns null for no data', () => {
  assert.equal(M.kpis([]), null);
});

test('sample CSV has 3 brands x 3 campaigns and loads cleanly', () => {
  const text = fs.readFileSync(path.join(__dirname, '..', 'data', 'brand_campaign_media_sample.csv'), 'utf8').trim();
  const [header, ...lines] = text.split('\n');
  const cols = header.split(',');
  const rows = M.normalize(lines.map((l) => Object.fromEntries(l.split(',').map((v, i) => [cols[i], v]))));
  assert.equal(rows.length, lines.length);
  const campaigns = M.byCampaign(rows);
  assert.equal(campaigns.length, 9);
  assert.deepEqual([...new Set(campaigns.map((c) => c.brand))], ['Brand 1', 'Brand 2', 'Brand 3']);
});
