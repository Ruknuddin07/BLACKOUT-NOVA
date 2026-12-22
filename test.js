const { test } = require('node:test');
const assert = require('node:assert/strict');
const game = require('./engine.js');
const create = () => game.newEvent(['A', 'B', 'C'], () => 0);

test('team setup trims names and rejects duplicates and an empty roster', () => {
  assert.equal(game.newEvent(['  Alpha  ', '']).teams[0].name, 'Alpha');
  for (const labels of [[' '], ['A', 'a'], ['x'.repeat(25)], Array.from({length:15}, (_,i) => String(i))])
    assert.throws(() => game.newEvent(labels));
});
test('a full campus event has room for fourteen teams', () => {
  assert.equal(game.newEvent(Array.from({length:14}, (_,i) => 'Team ' + i)).teams.length,14);
});
test('each signal contains five distinct valid letters', () => {
  for(let i=0; i<200; i++) {
    const p = game.sequence();
    assert.equal(new Set(p).size, 5);
    assert.ok(p.every(n => game.pads[n]));
  }
});
test('positions score once, regardless of later attempts', () => {
  const t = create().teams[0];
  const p = [0,1,2,3,4];
  assert.equal(game.recall(t,p,[0,1,2]), false);
  assert.equal(game.recall(t,p,[0,1,2,4,3]), true);
  assert.equal(game.recall(t,p,p), false);
  assert.equal(game.points(t),12);
});
test('a zero score is still a completed attempt', () => {
  const t = create().teams[0];
  const p = [0,1,2,3,4];
  game.recall(t,p,[1,2,3,4,0]);
  assert.equal(game.recall(t,p,p), false);
  assert.equal(t.signal,0);
});
test('stamps can be corrected independently of other teams', () => {
  const [a,b] = create().teams;
  game.stamp(a,0); game.stamp(a,3); game.stamp(a,3);
  assert.equal(game.stamp(a,4),false);
  assert.equal(game.points(a),10);
  assert.equal(game.points(b),0);
});
test('the hunt clock survives refresh, pause and expiry', () => {
  let { clock } = create();
  assert.equal(game.time(game.left(clock)),'90:00');
  game.toggle(clock,1000);
  clock = JSON.parse(JSON.stringify(clock));
  game.toggle(clock,61000);
  assert.equal(game.time(game.left(clock,110000)),'89:00');
  game.toggle(clock,200000);
  assert.equal(game.left(clock,5600000),0);
  game.toggle(clock,5600000);
  assert.equal(game.time(game.left(clock)),'00:00');
});
test('each case has a unique outfit and three distinct clues', () => {
  const ids = game.aliases.map((_,i)=>i);
  for(const f of [game.attributes,game.evidence]){
    assert.equal(new Set(ids.map(n=>f(n).join())).size,8);
    assert.ok(ids.every(n=>new Set(f(n)).size===3));
  }
});
test('a wrong accusation cannot be retried', () => {
  const t = create().teams[0];
  assert.equal(game.solve(t,9),false);
  assert.ok(game.solve(t,1));
  assert.equal(game.solve(t,0),false);
  assert.equal(game.points(t),0);
});
test('perfect play earns 100 points and ties retain equal rank', () => {
  const {teams} = create();
  for (const t of teams.slice(1)) {
    const p = game.sequence();
    game.recall(t,p,p);
    game.stops.forEach((_,i)=>game.stamp(t,i));
    game.solve(t,t.suspect);
  }
  const rows=game.ranking(teams);
  assert.deepEqual(rows.map(r=>r.score),[100,100,0]);
  assert.deepEqual(rows.map(r=>r.rank),[1,1,3]);
  assert.equal(teams[0].id,0);
});
