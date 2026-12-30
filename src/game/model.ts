export type Need = 'step-free' | 'audible' | 'well-lit';
export type Point = [column: number, row: number];

export interface Resident {
  name: string;
  story: string;
  start: Point;
  needs: Need[];
  departure: number;
  deadline: number;
}

export interface Intervention {
  id: string;
  title: string;
  description: string;
  cost: number;
}

export interface Barrier {
  tile: string;
  label: string;
  blocks?: Need;
  closesAt?: number;
  intervention: Intervention;
}

export interface Level {
  id: string;
  title: string;
  brief: string;
  budget: number;
  clock: string;
  destination: { name: string; position: Point };
  grid: string[];
  residents: Resident[];
  barriers: Barrier[];
}

export const NEED_LABELS: Record<Need, string> = {
  'step-free': 'Percurso sem degraus',
  audible: 'Travessia com sinal sonoro',
  'well-lit': 'Percurso iluminado',
};
