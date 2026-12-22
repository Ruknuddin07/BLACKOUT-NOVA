// BLACKOUT · The Final Protocol
// The rules are shared by the browser and the Node test runner.
const Blackout = (() => {
  const pads = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'];
  const stops = ['Gate', 'Library', 'Workshop', 'Auditorium'];
  const aliases = ['Aster', 'Rook', 'Ember', 'Drift', 'Echo', 'Nova', 'Onyx', 'Kite'];
  const traits = [['Blue jacket', 'Black hoodie'], ['Silver ring', 'Black watch'], ['Backpack', 'Briefcase']];
  const clues = [
    ['A blue sleeve caught on the gate.', 'The witness saw a dark hood.'],
    ['A silver band glinted on one finger.', 'A black dial was visible at the wrist.'],
    ['Two straps left marks on the shoulders.', 'A rigid case was carried by its handle.']
  ];
  const attributes = id => traits.map((pair, bit) => pair[(id >> bit) & 1]);
  const evidence = id => clues.map((pair, bit) => pair[(id >> bit) & 1]);

  function newEvent(names, random = Math.random) {
    const labels = names.map(s => s.trim()).filter(Boolean);
    if (!labels.length || labels.length > 14 || labels.some(s => s.length > 24))
      throw Error('Enter 1 to 14 names, up to 24 characters each.');
    if (new Set(labels.map(s => s.toLowerCase())).size !== labels.length)
      throw Error('Use a different name for each team.');
    return {
      teams: labels.map((name, id) => ({
        name, id, signal: null, stamps: 0, choice: null, suspect: Math.floor(random() * aliases.length)
      })),
      active: 0, round: 0, clock: { remaining: 5400000, deadline: null }
    };
  }
  function sequence(random = Math.random) {
    const options = pads.map((_, i) => i);
    return Array.from({ length: 5 }, () => options.splice(Math.floor(random() * options.length), 1)[0]);
  }
  function recall(team, pattern, answer) {
    if (team.signal !== null || pattern.length !== 5 || answer.length !== 5) return false;
    team.signal = answer.filter((value, i) => value === pattern[i]).length * 4;
    return true;
  }
  function stamp(team, i) {
    if (!Number.isInteger(i) || i < 0 || i >= stops.length) return false;
    team.stamps ^= 1 << i;
    return true;
  }
  function solve(team, id) {
    if (team.choice !== null || !Number.isInteger(id) || !aliases[id]) return false;
    team.choice = id;
    return true;
  }
  function points(team) {
    const hunt = stops.reduce((n, _, i) => n + ((team.stamps >> i) & 1) * 10, 0);
    return (team.signal || 0) + hunt + (team.choice === team.suspect ? 40 : 0);
  }
  function ranking(teams) {
    const rows = teams.map(t => ({ id: t.id, name: t.name, score: points(t) }))
      .sort((a, b) => b.score - a.score || a.id - b.id);
    let rank = 1;
    return rows.map((r, i) => {
      if (i && rows[i - 1].score !== r.score) rank = i + 1;
      return { ...r, rank };
    });
  }
  function left(clock, now = Date.now()) {
    return clock.deadline === null ? clock.remaining : Math.max(0, clock.deadline - now);
  }
  function toggle(clock, now = Date.now()) {
    if (clock.deadline === null) {
      if (clock.remaining > 0) clock.deadline = now + clock.remaining;
    } else {
      clock.remaining = left(clock, now);
      clock.deadline = null;
    }
  }
  function time(ms) {
    const s = Math.ceil(ms / 1000);
    return [Math.floor(s / 60), s % 60].map(n => String(n).padStart(2, '0')).join(':');
  }
  return { newEvent, sequence, recall, stamp, solve, points, ranking, left, toggle, time,
    aliases, attributes, evidence, stops, pads };
})();
if (typeof module !== 'undefined') module.exports = Blackout;
