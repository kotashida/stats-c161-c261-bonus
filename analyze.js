'use strict';
// Zero dependencies. Default: new records; fallback only when BOTH CSVs are empty.
// Explicit paths: node analyze.js human.csv ai.csv
const fs = require('node:fs');
const path = require('node:path');
const games = ['water-sort', 'gem-match', '2048', 'retroban'];
const versions = ['original', 'modified'];
function csv(file) {
  const s = fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, '');
  const rows = []; let row = [], field = '', quoted = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '"') {
      if (quoted && s[i + 1] === '"') { field += '"'; i++; }
      else if (quoted || field === '') quoted = !quoted;
      else throw new Error(`${file}: malformed quote`);
    } else if (!quoted && (c === ',' || c === '\n' || c === '\r')) {
      row.push(field); field = '';
      if (c !== ',') { if (row.some(x => x.trim())) rows.push(row); row = []; if (c === '\r' && s[i + 1] === '\n') i++; }
    } else field += c;
  }
  if (quoted) throw new Error(`${file}: unterminated quoted field`);
  row.push(field); if (row.some(x => x.trim())) rows.push(row);
  const headers = (rows.shift() || []).map(x => x.trim());
  if (!headers.length || new Set(headers).size !== headers.length) throw new Error(`${file}: missing or duplicate headers`);
  return { headers, rows: rows.map((r, i) => {
    if (r.length !== headers.length) throw new Error(`${file}: row ${i + 2} has ${r.length} columns; expected ${headers.length}`);
    return Object.fromEntries(headers.map((h, j) => [h, r[j].trim()]));
  }) };
}
function run(args = process.argv.slice(2)) {
  if (args.length !== 0 && args.length !== 2) throw new Error('Usage: node analyze.js [human.csv ai.csv]');
  let hp = path.resolve(__dirname, args[0] || 'data/human_trials.csv');
  let ap = path.resolve(__dirname, args[1] || 'data/ai_trials.csv');
  let h = csv(hp), a = csv(ap), reference = false;
  if (!args.length && !h.rows.length && !a.rows.length) {
    reference = true;
    hp = path.join(__dirname, 'data/reference/human_trials.csv');
    ap = path.join(__dirname, 'data/reference/ai_trials.csv'); h = csv(hp); a = csv(ap);
  } else reference = [hp, ap].some(p => p.split(path.sep).includes('reference'));
  console.log(reference ? 'REFERENCE RUN — earlier experiment. Scores describe ONLY the earlier tested builds, not the rebuilt games here.' : 'CURRENT TRIAL RUN — no reference records mixed in.');
  console.log(`Human CSV: ${hp}\nAI CSV: ${ap}`);
  const errors = [], gaps = [], check = (ok, msg) => { if (!ok) errors.push(msg); };
  function normalize(table, kind) {
    const aliases = [['engagement', 'engagement_1_10'], ['functionality', 'functionality_1_10'], ['willingness_to_continue', 'willingness_1_10']];
    for (const name of ['game', 'version', ...(kind === 'human' ? ['participant_id'] : [])]) check(table.headers.includes(name), `${kind}: missing column ${name}`);
    for (const names of aliases) check(names.some(n => table.headers.includes(n)), `${kind}: missing rating column ${names.join('/')}`);
    if (kind === 'ai') check(['trial_number', 'trial'].some(n => table.headers.includes(n)), 'AI: missing trial number column');
    else check(['assigned_order', 'play_order'].some(n => table.headers.includes(n)), 'Human: missing order column');
    return table.rows.map((r, i) => {
      const label = `${kind} row ${i + 2}`;
      check(games.includes(r.game), `${label}: unknown game ${r.game}`);
      check(versions.includes(r.version), `${label}: unknown version ${r.version}`);
      const scores = aliases.map(names => {
        const raw = names.map(n => r[n]).find(v => v !== undefined);
        check(/^\d+$/.test(raw || '') && Number(raw) >= 1 && Number(raw) <= 10, `${label}: invalid ${names[0]} (${raw})`);
        return Number(raw);
      });
      const total = scores.reduce((x, y) => x + y, 0);
      if ('total_30' in r) check(/^\d+$/.test(r.total_30) && Number(r.total_30) === total, `${label}: incorrect total_30`);
      const trial = r.trial_number ?? r.trial;
      if (kind === 'ai') check(/^[1-5]$/.test(trial || ''), `${label}: expected trial number 1–5`);
      else check(/^P[1-6]$/.test(r.participant_id || ''), `${label}: expected participant ID P1–P6`);
      let order = r.assigned_order || r.play_order || '';
      order = order.toLowerCase().replace(/\s/g, '').replace(/→/g, '->');
      if (kind === 'human') check(['original->modified', 'modified->original'].includes(order), `${label}: unrecognized assigned order (${order})`);
      return { ...r, trial, order, scores: [...scores, total] };
    });
  }
  const humans = normalize(h, 'human'), ai = normalize(a, 'ai');
  check(humans.length === 48, `Expected 48 human rows; found ${humans.length}`);
  check(ai.length === 40, `Expected 40 AI rows; found ${ai.length}`);
  const sessions = ai.map(r => r.agent_session_id).filter(Boolean);
  check(new Set(sessions).size === sessions.length, 'Repeated AI session IDs');
  if (sessions.length < ai.length) gaps.push('Some AI session IDs are absent; independent sessions require transcript review.');
  for (const g of games) {
    for (const v of versions) {
      const group = ai.filter(r => r.game === g && r.version === v);
      check(group.length === 5 && new Set(group.map(r => r.trial)).size === 5, `${g}/${v}: expected five distinct AI trials 1–5; found ${group.length}`);
    }
    let originalFirst = 0, modifiedFirst = 0;
    for (let p = 1; p <= 6; p++) {
      const group = humans.filter(r => r.game === g && r.participant_id === `P${p}`);
      check(group.length === 2 && versions.every(v => group.filter(r => r.version === v).length === 1), `${g}/P${p}: expected one rating for each build`);
      check(group.length === 2 && group[0].order === group[1].order, `${g}/P${p}: inconsistent or missing order`);
      if (group[0]?.order === 'original->modified') originalFirst++;
      if (group[0]?.order === 'modified->original') modifiedFirst++;
    }
    check(originalFirst === 3 && modifiedFirst === 3, `${g}: order split ${originalFirst}–${modifiedFirst}, expected 3–3`);
  }
  const missing = [];
  for (const r of ai) {
    const file = r.transcript_path ? path.resolve(path.dirname(ap), r.transcript_path) : path.join(path.dirname(ap), 'ai_logs', `${r.game}_${r.version}_trial${r.trial}.md`);
    if (!fs.existsSync(file) || !fs.statSync(file).isFile() || !fs.statSync(file).size) missing.push(`${r.game}/${r.version}/trial${r.trial}: ${file}`);
  }
  console.log(`\nValidation: ${errors.length ? 'FAIL' : 'PASS'} (${humans.length} human rows, ${ai.length} AI rows)`);
  errors.forEach(e => console.log(`ERROR: ${e}`));
  console.log(`Missing AI transcripts: ${missing.length}/${ai.length}`); missing.forEach(x => console.log(`MISSING: ${x}`));
  gaps.forEach(x => console.log(`GAP: ${x}`));
  console.log('CSV balance cannot establish random assignment, participant eligibility, live play, or session independence.');
  for (const file of ['REPORT.md', 'REPRODUCTION.md']) console.log(`${file}: ${fs.existsSync(path.join(__dirname, file)) ? 'present (requires content review)' : 'MISSING'}`);
  if (errors.length) { console.log('Summary suppressed until invalid or incomplete records are corrected.'); return 1; }
  const mean = x => x.reduce((a, b) => a + b, 0) / x.length;
  const sd = x => Math.sqrt(x.reduce((s, v) => s + (v - mean(x)) ** 2, 0) / (x.length - 1));
  const fmt = x => x.toFixed(2), stat = x => `${fmt(mean(x))} (${fmt(sd(x))})`;
  const metrics = ['Engagement', 'Functionality', 'Willingness', 'Total /30'];
  for (const [label, rows] of [['HUMANS', humans], ['AI', ai]]) {
    console.log(`\n${label}: means (sample SD); all differences modified minus original`);
    console.log('| Game | Rating | Original | Modified | Difference | Paired SD | +/0/- | Participant differences P1–P6 |');
    console.log('|---|---|---|---|---|---|---|---|');
    for (const g of games) for (let m = 0; m < 4; m++) {
      const subset = v => rows.filter(r => r.game === g && r.version === v);
      const o = subset('original').map(r => r.scores[m]), b = subset('modified').map(r => r.scores[m]);
      const d = label === 'HUMANS' ? Array.from({length: 6}, (_, i) => subset('modified').find(r => r.participant_id === `P${i+1}`).scores[m] - subset('original').find(r => r.participant_id === `P${i+1}`).scores[m]) : null;
      console.log(`| ${g} | ${metrics[m]} | ${stat(o)} | ${stat(b)} | ${fmt(d ? mean(d) : mean(b)-mean(o))} | ${d ? fmt(sd(d)) : '—'} | ${d ? [d.filter(x=>x>0).length,d.filter(x=>x===0).length,d.filter(x=>x<0).length].join('/') : '—'} | ${d ? d.join(', ') : '—'} |`);
    }
    console.log('Overall means across all four games (each game equally weighted):');
    for (let m = 0; m < 4; m++) console.log(`${metrics[m]}: ${versions.map(v => `${v}=${fmt(mean(rows.filter(r=>r.version===v).map(r=>r.scores[m])))}`).join(', ')}`);
  }
  if (reference) console.log('\nREFERENCE RESULTS ONLY: this run does not validate observations for the rebuilt games. Package earlier scores only with the actual earlier tested source.');
  console.log('Transcript existence is checked; transcript content and matching tested source must be reviewed before packaging.');
  return 0;
}
if (require.main === module) { try { process.exitCode = run(); } catch (e) { console.error(`ERROR: ${e.message}`); process.exitCode = 1; } }
module.exports = { csv, run };
