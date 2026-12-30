import type { Barrier, Level, Point, Resident } from './model.ts';

export type Route =
  | { status: 'arrived'; path: Point[]; arrival: number }
  | { status: 'late'; path: Point[]; arrival: number }
  | { status: 'blocked'; path: Point[]; point: Point; barrier: Barrier }
  | { status: 'unreachable'; path: Point[] };

export const key = ([column, row]: Point): string => `${column},${row}`;
export const samePoint = (a: Point, b: Point): boolean => a[0] === b[0] && a[1] === b[1];
export const isStreet = (tile: string | undefined): boolean => !!tile && !'#TW'.includes(tile);

export function planCost(level: Level, installed: ReadonlySet<string>): number {
  return level.barriers.reduce((total, { intervention }) => (
    installed.has(intervention.id) ? total + intervention.cost : total
  ), 0);
}

function neighbors([column, row]: Point): Point[] {
  return [[column + 1, row], [column, row + 1], [column - 1, row], [column, row - 1]];
}

function routeMap(level: Level, start: Point, canEnter: (point: Point, steps: number) => boolean) {
  const queue: Point[] = [start];
  const visits = new Map<string, { previous?: Point; steps: number }>([[key(start), { steps: 0 }]]);
  for (const point of queue) {
    const steps = visits.get(key(point))!.steps + 1;
    for (const next of neighbors(point)) {
      const nextKey = key(next);
      if (visits.has(nextKey) || !isStreet(level.grid[next[1]]?.[next[0]]) || !canEnter(next, steps)) {
        continue;
      }
      visits.set(nextKey, { previous: point, steps });
      queue.push(next);
    }
  }
  return visits;
}

function pathTo(visits: ReturnType<typeof routeMap>, destination: Point): Point[] {
  const path: Point[] = [];
  for (let point: Point | undefined = destination; point; point = visits.get(key(point))?.previous) {
    path.push(point);
  }
  return path.reverse();
}

export function simulate(level: Level, resident: Resident, installed: ReadonlySet<string>): Route {
  const destination = level.destination.position;
  const barriersByTile = new Map(level.barriers.map(barrier => [barrier.tile, barrier]));
  const obstruction = (point: Point, arrival: number): Barrier | undefined => {
    const barrier = barriersByTile.get(level.grid[point[1]]?.[point[0]]);
    if (!barrier || installed.has(barrier.intervention.id)) return;
    if (barrier.blocks && resident.needs.includes(barrier.blocks)) return barrier;
    if (barrier.closesAt !== undefined && arrival >= barrier.closesAt) return barrier;
  };
  const visited = routeMap(level, resident.start, (point, steps) => !obstruction(point, resident.departure + steps));
  const end = visited.get(key(destination));
  if (end) {
    const arrival = resident.departure + end.steps;
    return { status: arrival <= resident.deadline ? 'arrived' : 'late', arrival, path: pathTo(visited, destination) };
  }

  // Encontre uma barreira alcançável em uma rota até o destino.
  const remaining = routeMap(level, destination, () => true);
  let closest: { from: Point; point: Point; barrier: Barrier; distance: number } | undefined;
  for (const [coordinate, { steps }] of visited) {
    const [column, row] = coordinate.split(',').map(Number);
    const from: Point = [column, row];
    for (const point of neighbors(from)) {
      const pointKey = key(point);
      const rest = remaining.get(pointKey);
      if (!rest || visited.has(pointKey)) continue;
      const barrier = obstruction(point, resident.departure + steps + 1);
      const distance = steps + 1 + rest.steps;
      if (barrier && (!closest || distance < closest.distance)) {
        closest = { from, point, barrier, distance };
      }
    }
  }
  if (closest) {
    return { status: 'blocked', path: pathTo(visited, closest.from), point: closest.point, barrier: closest.barrier };
  }
  return { status: 'unreachable', path: [resident.start] };
}
