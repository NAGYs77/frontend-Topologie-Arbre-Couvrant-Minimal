import type {
  AnalysisResult,
  BenchmarkResult,
  FailureSimulationResult,
  NetworkGraph,
} from '../types';

const API_BASE = 'https://backend-topologie-arbre-couvrant-minimal.onrender.com/api';


// C'est une fonction pour faire une requête à l'API.
async function request<T>(path: string, init?: RequestInit): Promise<T> {
  // C'est la requête à l'API.
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...init,
  });
  if (!response.ok) {
    throw new Error(`Erreur API ${response.status}: ${path}`);
  }
  return response.json() as Promise<T>;
}



// C'est l'objet API pour les différentes requêtes à l'API.

export const api = {
  getDefaultDataset: () => request<NetworkGraph>('/dataset/default'),
  analyzeGraph: (graph: NetworkGraph) =>
    request<AnalysisResult>('/graph/analyze', {
      method: 'POST',
      body: JSON.stringify(graph),
    }),

    // C'est la requête pour simuler une panne de segment.
  simulateFailure: (graph: NetworkGraph, edgeId: string) =>
    request<FailureSimulationResult>(`/graph/simulate-failure/${edgeId}`, {
      method: 'POST',
      body: JSON.stringify(graph),
    }),

    // C'est la requête pour générer un graphique aléatoire.
  generateGraph: (nodes: number, seed = 123) =>
    request<NetworkGraph>(`/graph/generate?nodes=${nodes}&seed=${seed}`),
  runBenchmark: () => request<BenchmarkResult>('/benchmark'),
};
