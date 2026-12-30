import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { planCost, simulate } from '../src/game/engine.ts';

const level = JSON.parse(readFileSync(new URL('../levels/01-centro-cultural.json', import.meta.url), 'utf8'));
const [lia, davi] = level.residents;

test('o portão bloqueia a entrada no minuto em que fecha', () => {
  const arrivingAtClosing = { ...lia, departure: 4, deadline: 12 };
  assert.equal(simulate(level, arrivingAtClosing, new Set()).status, 'late');
  assert.equal(simulate(level, { ...arrivingAtClosing, departure: 3 }, new Set()).status, 'arrived');
});

test('a rota ignora a travessia sem sinal sonoro quando exigido', () => {
  assert.equal(simulate(level, davi, new Set()).status, 'late');
  const route = simulate(level, davi, new Set(['sinal']));
  assert.equal(route.status, 'arrived');
  assert.ok(route.path.some(([x, y]) => level.grid[y][x] === 'b'));
});

test('o plano de referência usa o orçamento e leva todos a tempo', () => {
  const plan = new Set(level.solution);
  assert.equal(planCost(level, plan), level.budget);
  assert.ok(level.residents.every(resident => simulate(level, resident, plan).status === 'arrived'));
});

test('o motor identifica uma barreira quando ela isola o destino', () => {
  const corridor = {
    ...level,
    grid: ['#####', '#.aC#', '#####'],
    destination: { name: 'Destino', position: [3, 1] },
    barriers: [level.barriers[0]],
  };
  const resident = { ...lia, start: [1, 1] };
  const route = simulate(corridor, resident, new Set());
  assert.equal(route.status, 'blocked');
  assert.deepEqual(route.point, [2, 1]);
  assert.deepEqual(route.path, [[1, 1]]);
});

test('o motor identifica um destino desconectado do ponto de partida', () => {
  const corridor = { ...level, grid: ['#####', '#.#C#', '#####'], destination: { name: 'Destino', position: [3, 1] } };
  assert.equal(simulate(corridor, { ...lia, start: [1, 1] }, new Set()).status, 'unreachable');
});
