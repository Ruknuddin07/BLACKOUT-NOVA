'use strict';
const $ = id => document.getElementById(id);
const key = 'nova-blackout-v1';
const rules = Blackout;
let game = rules.newEvent(['Team Alpha', 'Team Bravo', 'Team Charlie', 'Team Delta']);
try {
  const saved = JSON.parse(localStorage.getItem(key));
  if (saved?.teams?.[saved.active] && saved.clock && [0, 1, 2].includes(saved.round)) game = saved;
} catch { /* Storage may be unavailable when running from a file. */ }
let busy = false;
const current = () => game.teams[game.active];
function save() {
  try { localStorage.setItem(key, JSON.stringify(game)); }
  catch { $('status').textContent = 'Storage unavailable. Keep this tab open to retain scores.'; }
}
function element(tag, text, cls = '') {
  const el = document.createElement(tag);
  el.className = cls;
  el.textContent = text;
  return el;
}
function button(label, action, cls = '') {
  const b = element('button', label, cls);
  b.type = 'button';
  b.onclick = action;
  return b;
}
function select(id) {
  if (busy) return;
  game.active = id;
  render();
}
function leaderboard(node, interactive) {
  node.replaceChildren();
  for (const row of rules.ranking(game.teams)) {
    const item = interactive ? button('', () => select(row.id)) : element('div', '');
    item.className = 'rank' + (interactive && game.active === row.id ? ' selected' : '');
    if (interactive) item.disabled = busy;
    item.append(element('small', String(row.rank).padStart(2, '0')), element('span', row.name),
      element('strong', String(row.score)));
    node.append(item);
  }
}
function lock(value) {
  busy = value;
  document.querySelectorAll('nav button,header button,#next,#teams button').forEach(b => b.disabled = value);
}
function render(message = '') {
  lock(false);
  $('status').textContent = message;
  $('stage').replaceChildren();
  $('active').textContent = current().name;
  $('next').disabled = game.teams.length === 1;
  for (const b of document.querySelectorAll('[data-round]'))
    b.setAttribute('aria-pressed', String(Number(b.dataset.round) === game.round));
  leaderboard($('teams'), true);
  [signal, hunt, finale][game.round]($('stage'), current());
  save();
}
const delay = ms => new Promise(done => setTimeout(done, ms));
function signal(stage, team) {
  const text = element('p', 'Watch five lights. Repeat the sequence for up to 20 points.');
  const grid = element('div', '', 'pads');
  const answer = [];
  let pattern;
  const pads = rules.pads.map((label, index) => {
    const pad = button(label, () => {
      if (!busy || pad.disabled) return;
      answer.push(index);
      pad.classList.add('hit');
      pad.disabled = true;
      $('status').textContent = answer.map(i => rules.pads[i]).join('  ·  ');
      if (answer.length === 5) {
        rules.recall(team, pattern, answer);
        render('Order: ' + pattern.map(i => rules.pads[i]).join(' · ') + '   /   You: ' +
          answer.map(i => rules.pads[i]).join(' · '));
      }
    });
    pad.disabled = true;
    return pad;
  });
  grid.append(...pads);
  const start = button('Play sequence  ▶', async () => {
    if (busy) return;
    lock(true);
    start.disabled = true;
    pattern = rules.sequence();
    start.textContent = 'Watch the lights…';
    text.textContent = 'Remember the order of the five letters.';
    await delay(450);
    for (const index of pattern) {
      pads[index].classList.add('lit');
      await delay(720);
      pads[index].classList.remove('lit');
      await delay(190);
    }
    text.textContent = 'Your turn. Choose the five letters in order.';
    start.textContent = 'Tap five letters above';
    pads.forEach(b => b.disabled = false);
    pads[0].focus({ preventScroll: true });
  }, 'primary wide');
  if (team.signal !== null) {
    stage.append(element('h3', team.signal + ' / 20', 'big'), element('p', 'Signal recorded. Switch teams or move to the hunt.'));
  } else stage.append(text, grid, start);
}
function clockTick() {
  const clock = game.clock;
  const remaining = rules.left(clock);
  if (clock.deadline !== null && remaining === 0) {
    rules.toggle(clock);
    save();
  }
  if (!$('time')) return;
  $('time').textContent = rules.time(remaining);
  $('timer').disabled = remaining === 0;
  $('timer').textContent = !remaining ? 'Time up' : clock.deadline === null ?
    (remaining === 5400000 ? 'Start hunt' : 'Resume') : 'Pause';
}
function hunt(stage, team) {
  const clock = element('div', '', 'line');
  const time = element('strong', '', 'big');
  time.id = 'time';
  const toggle = button('Start hunt', () => { rules.toggle(game.clock); save(); clockTick(); }, 'primary');
  toggle.id = 'timer';
  clock.append(time, toggle);
  const list = element('div', '', 'places');
  rules.stops.forEach((name, i) => {
    const marked = Boolean(team.stamps & (1 << i));
    const b = button((marked ? '✓  ' : '+  ') + name, () => {
      rules.stamp(team, i);
      render(name + (marked ? ' · stamp removed' : ' · 10 points added'));
    });
    b.setAttribute('aria-pressed', String(marked));
    list.append(b);
  });
  stage.append(clock, element('p', 'Shared clock · Host, mark each verified stop for this team. Tap again to undo.'), list);
  clockTick();
}
function finale(stage, team) {
  if (team.choice !== null) {
    stage.append(element('h3', team.choice === team.suspect ? 'Solved · +40' : 'Missed · 0'),
      element('p', 'Your choice was ' + rules.aliases[team.choice] + '. The evidence points to ' + rules.aliases[team.suspect] + '.'));
    return;
  }
  stage.append(element('p', 'The coordinator is missing. Match all three clues to one suspect. You get one accusation.'));
  const clues = element('ol', '', 'clues');
  rules.evidence(team.suspect).forEach(s => clues.append(element('li', s)));
  const suspects = element('div', '', 'places');
  rules.aliases.forEach((name, id) => {
    const b = button(name, () => {
      if (window.confirm('Accuse ' + name + '? This ends the turn.')) {
        rules.solve(team, id);
        render();
      }
    });
    b.append(element('small', rules.attributes(id).join(' · ')));
    suspects.append(b);
  });
  stage.append(clues, suspects);
}
document.querySelectorAll('[data-round]').forEach(b => b.onclick = () => {
  if (!busy) { game.round = Number(b.dataset.round); render(); }
});
$('next').onclick = () => select((game.active + 1) % game.teams.length);
$('setup').onclick = () => {
  $('warning').textContent = '';
  $('names').value = game.teams.map(t => t.name).join('\n');
  $('settings').showModal();
};
$('roster').onsubmit = event => {
  event.preventDefault();
  try {
    const next = rules.newEvent($('names').value.split('\n'));
    if (!window.confirm('Clear this scorecard and start a new event?')) return;
    game = next;
    $('settings').close();
    render('New event started.');
  } catch (error) { $('warning').textContent = error.message; }
};
$('scores').onclick = () => {
  leaderboard($('results'), false);
  $('board').showModal();
};
document.querySelectorAll('[data-close]').forEach(b => b.onclick = () => b.closest('dialog').close());
$('export').onclick = () => {
  const text = rules.ranking(game.teams).map(r => r.rank + '. ' + r.name + ' — ' + r.score + ' / 100').join('\n');
  const link = document.createElement('a');
  link.download = 'blackout-scores.txt';
  link.href = URL.createObjectURL(new Blob(['BLACKOUT · NOVA\n\n' + text], { type: 'text/plain' }));
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
render();
setInterval(clockTick, 250);
