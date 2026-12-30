import { Component, computed, signal } from '@angular/core';
import type { Level, Point } from '../game/model';
import { NEED_LABELS } from '../game/model';
import { isStreet, key, planCost, samePoint, simulate } from '../game/engine';
import catalog from '../game/catalog.generated.json';

const STORAGE_KEY = 'cidade-de-todo-mundo:completed:v1';
const COLORS = ['coral', 'violet', 'blue', 'amber', 'rose', 'green'];
const LEVELS = catalog as unknown as Level[];
const GITHUB = 'https://github.com/mauriciomikulski/cidade-de-todo-mundo';

function loadCompleted(): Set<string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    return new Set(LEVELS.filter(level => Array.isArray(saved) && saved.includes(level.id)).map(level => level.id));
  } catch {
    return new Set();
  }
}

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
})
export class App {
  protected readonly levels = LEVELS;
  protected readonly github = GITHUB;
  protected readonly colors = COLORS;
  protected readonly needLabels = NEED_LABELS;
  protected readonly phase = signal(0);
  protected readonly installed = signal<ReadonlySet<string>>(new Set());
  protected readonly completed = signal<ReadonlySet<string>>(loadCompleted());
  protected readonly residentIndex = signal(0);
  protected readonly tested = signal(false);
  protected readonly message = signal('');

  protected readonly level = computed(() => this.levels[this.phase()]);
  protected readonly remaining = computed(() => this.level().budget - planCost(this.level(), this.installed()));
  protected readonly results = computed(() => {
    const level = this.level();
    return level.residents.map(resident => simulate(level, resident, this.installed()));
  });
  protected readonly arrivals = computed(() => this.results().filter(result => result.status === 'arrived').length);
  protected readonly won = computed(() => this.tested() && this.arrivals() === this.level().residents.length);
  protected readonly currentResult = computed(() => this.results()[this.residentIndex()]);
  protected readonly routeKeys = computed(() => new Set(this.tested() ? this.currentResult().path.map(key) : []));
  protected readonly grid = computed(() => {
    const level = this.level();
    return level.grid.flatMap((row, y) => row.split('').map((tile, x) => {
      const position: Point = [x, y];
      const starts = level.residents
        .map((resident, index) => samePoint(resident.start, position) ? index : -1)
        .filter(index => index >= 0);
      return { tile, position, starts, street: isStreet(tile), key: key(position), barrier: level.barriers.find(item => item.tile === tile) };
    }));
  });

  protected switchPhase(index: number): void {
    if (index === this.phase()) return;
    this.phase.set(index);
    this.residentIndex.set(0);
    this.reset();
  }

  protected reset(): void {
    this.installed.set(new Set());
    this.tested.set(false);
    this.message.set('');
  }

  protected toggle(id: string): void {
    const option = this.level().barriers.find(barrier => barrier.intervention.id === id)!.intervention;
    const plan = new Set(this.installed());
    if (plan.has(id)) {
      plan.delete(id);
    } else {
      if (option.cost > this.remaining()) {
        const missing = option.cost - this.remaining();
        this.message.set(missing === 1
          ? 'Falta 1 crédito para incluir essa intervenção.'
          : `Faltam ${missing} créditos para incluir essa intervenção.`);
        return;
      }
      plan.add(id);
    }
    this.installed.set(plan);
    this.tested.set(false);
    this.message.set('');
  }

  protected testPlan(): void {
    const arrivals = this.arrivals();
    const total = this.level().residents.length;
    this.tested.set(true);
    if (arrivals < total) {
      this.residentIndex.set(this.results().findIndex(result => result.status !== 'arrived'));
      this.message.set(`${arrivals} de ${total} no destino. Selecione um morador para conferir seu trajeto.`);
      return;
    }
    const completed = new Set(this.completed());
    completed.add(this.level().id);
    this.completed.set(completed);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([...completed]));
    } catch {
      // O jogo continua disponível quando o navegador desabilita armazenamento.
    }
    this.message.set('Fase concluída. Todos chegaram a tempo!');
  }

  protected clock(offset: number): string {
    const [hour, minute] = this.level().clock.split(':').map(Number);
    const total = hour * 60 + minute + offset;
    return `${String(Math.floor(total / 60) % 24).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  protected blockedAt(point: Point): boolean {
    const result = this.currentResult();
    return this.tested() && result.status === 'blocked' && samePoint(result.point, point);
  }

  protected cellName([x, y]: Point): string {
    return `${String.fromCharCode(65 + x)}${y + 1}`;
  }

  protected describePath(path: Point[]): string {
    return path.map(point => this.cellName(point)).join(' → ');
  }
}
