export type SiteType = 'PV' | 'EOLIEN' | 'BATTERIE' | 'DIESEL' | 'CHARGE';

// C'est l'interface pour les sites du réseau.
export interface Site {
  id: string;
  name: string;
  type: SiteType;
  x: number;
  y: number;
  capacityKw: number;
}


// C'est l'interface pour les arêtes du réseau.
export interface Edge {
  id: string;
  sourceId: string;
  targetId: string;
  weight: number;
  lengthKm: number;
}

// C'est l'interface pour le réseau.

export interface NetworkGraph {
  sites: Site[];
  edges: Edge[];
}


// C'est l'interface pour les résultats des composants.
export interface ComponentResult {
  componentCount: number;
  components: string[][];
  connected: boolean;
}

// C'est l'interface pour les résultats de l'ACM.

export interface MSTResult {
  algorithm: string;
  edges: Edge[];
  totalWeight: number;
  executionTimeNs: number;
}

// C'est l'interface pour les résultats de l'analyse.

export interface AnalysisResult {
  components: ComponentResult;
  kruskalMst: MSTResult;
  primMst: MSTResult;
  mstMatch: boolean;
}

// C'est l'interface pour les résultats de la simulation de panne.

export interface FailureSimulationResult {
  removedEdgeId: string;
  before: ComponentResult;
  after: ComponentResult;
  networkStillConnected: boolean;
}

// C'est l'interface pour les points du benchmark.

export interface BenchmarkPoint {
  nodeCount: number;
  edgeCount: number;
  kruskalTimeNs: number;
  primTimeNs: number;
}

// C'est l'interface pour les résultats du benchmark.

export interface BenchmarkResult {
  points: BenchmarkPoint[];
  kruskalComplexity: string;
  primComplexity: string;
  unionFindComplexity: string;
}
