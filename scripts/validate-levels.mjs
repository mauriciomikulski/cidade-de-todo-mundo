import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { isStreet, planCost, samePoint, simulate } from '../src/game/engine.ts';
import { NEED_LABELS } from '../src/game/model.ts';

const directory = new URL('../levels/', import.meta.url);
const files = readdirSync(directory).filter(file => file.endsWith('.json')).sort();
const levels = [];
const errors = [];
const filled = value => typeof value === 'string' && value.trim().length > 0;
const integer = (value, min, max) => Number.isInteger(value) && value >= min && value <= max;
const validId = value => typeof value === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);

for (const file of files) {
  try {
    const level = JSON.parse(readFileSync(new URL(file, directory), 'utf8'));
    const check = (condition, message) => {
      if (!condition) throw new Error(message);
    };
    check(validId(level?.id) && file === `${level.id}.json`, 'id precisa corresponder ao nome do arquivo');
    check(filled(level.title) && filled(level.brief), 'informe title e brief');
    check(integer(level.budget, 1, 99), 'budget precisa estar entre 1 e 99');
    check(typeof level.clock === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(level.clock), 'clock precisa usar HH:MM');

    const { grid, destination, residents, barriers, solution } = level;
    check(Array.isArray(grid) && integer(grid.length, 3, 13), 'grid precisa ter de 3 a 13 linhas');
    check(typeof grid[0] === 'string' && integer(grid[0].length, 3, 13), 'grid precisa ter de 3 a 13 colunas');
    check(grid.every(row => typeof row === 'string' && row.length === grid[0].length && /^[.#TWCa-z]+$/.test(row)),
      'grid precisa ser retangular e usar apenas os símbolos documentados');
    const validPoint = point => Array.isArray(point) && point.length === 2
      && integer(point[0], 0, grid[0].length - 1) && integer(point[1], 0, grid.length - 1);
    const tiles = grid.join('');
    check(filled(destination?.name) && validPoint(destination.position), 'informe o destino e a sua coordenada');
    check(tiles.split('C').length === 2 && grid[destination.position[1]][destination.position[0]] === 'C',
      'coloque exatamente um C na coordenada do destino');

    check(Array.isArray(residents) && integer(residents.length, 1, 6), 'use de 1 a 6 moradores');
    const names = new Set();
    for (const resident of residents) {
      check(filled(resident?.name) && !names.has(resident.name) && filled(resident.story), 'cada morador precisa de nome único e história');
      names.add(resident.name);
      check(validPoint(resident.start) && grid[resident.start[1]][resident.start[0]] === '.', `${resident.name} precisa partir de uma rua (.)`);
      check(Array.isArray(resident.needs) && new Set(resident.needs).size === resident.needs.length
        && resident.needs.every(need => typeof need === 'string' && Object.hasOwn(NEED_LABELS, need)),
      `necessidades inválidas para ${resident.name}`);
      check(integer(resident.departure, 0, 120) && integer(resident.deadline, resident.departure + 1, 120),
        `horários inválidos para ${resident.name}`);
    }

    check(Array.isArray(barriers) && integer(barriers.length, 1, 12), 'use de 1 a 12 barreiras');
    const usedTiles = new Set();
    const interventions = new Set();
    for (const barrier of barriers) {
      check(typeof barrier?.tile === 'string' && /^[a-z]$/.test(barrier.tile) && !usedTiles.has(barrier.tile)
        && tiles.split(barrier.tile).length === 2, 'cada barreira precisa de um símbolo único presente uma vez no tabuleiro');
      usedTiles.add(barrier.tile);
      const hasNeed = typeof barrier.blocks === 'string' && Object.hasOwn(NEED_LABELS, barrier.blocks);
      const hasClosing = integer(barrier.closesAt, 1, 120);
      check(filled(barrier.label) && ((hasNeed && barrier.closesAt === undefined) || (hasClosing && barrier.blocks === undefined)),
        `informe um rótulo e exatamente uma condição válida para ${barrier.tile}`);
      const item = barrier.intervention;
      check(validId(item?.id) && !interventions.has(item.id) && filled(item.title) && filled(item.description)
        && integer(item.cost, 1, 99), `intervenção inválida para ${barrier.tile}`);
      interventions.add(item.id);
    }
    check([...tiles].every(tile => !/[a-z]/.test(tile) || usedTiles.has(tile)), 'há barreira no tabuleiro sem definição');
    check(Array.isArray(solution) && solution.length > 0 && solution.every(id => interventions.has(id))
      && new Set(solution).size === solution.length, 'a solução precisa conter intervenções conhecidas e distintas');
    const plan = new Set(solution);
    check(planCost(level, plan) <= level.budget, 'a solução excede o orçamento');
    check(residents.some(resident => simulate(level, resident, new Set()).status !== 'arrived'), 'a fase já começa resolvida');
    for (const resident of residents) {
      const route = simulate(level, resident, plan);
      check(route.status === 'arrived' && samePoint(route.path.at(-1), destination.position)
        && route.path.every(([x, y]) => isStreet(grid[y][x])), `a solução não leva ${resident.name} ao destino a tempo (${route.status})`);
    }
    const { solution: referencePlan, ...playable } = level;
    levels.push(playable);
  } catch (error) {
    errors.push(`${file} — ${error.message}`);
  }
}
if (files.length === 0) errors.push('Adicione pelo menos uma fase à pasta levels.');
if (errors.length) {
  console.error(errors.join('\n'));
  process.exitCode = 1;
} else {
  if (process.argv.includes('--generate')) {
    writeFileSync(new URL('../src/game/catalog.generated.json', import.meta.url), JSON.stringify(levels));
  }
  console.log(`${levels.length} fase(s) validada(s) com solução dentro do orçamento.`);
}
