import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { BenchmarkResult } from '../types';

// C'est l'interface pour les props du composant BenchmarkChart.

interface BenchmarkChartProps {
  benchmark: BenchmarkResult;
}

// C'est une fonction pour convertir les nanosecondes en millisecondes.

function nsToMs(ns: number): number {
  return Number((ns / 1_000_000).toFixed(3));
}

// C'est le composant BenchmarkChart.

export default function BenchmarkChart({ benchmark }: BenchmarkChartProps) {
  const data = benchmark.points.map((point) => ({
    nodes: point.nodeCount,
    edges: point.edgeCount,
    kruskal: nsToMs(point.kruskalTimeNs),
    prim: nsToMs(point.primTimeNs),
  }));

  // C'est le rendu du composant BenchmarkChart.

  return (
    <div className="benchmark-chart">
      <ResponsiveContainer width="100%" height={320}>
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis dataKey="nodes" label={{ value: 'Nombre de nœuds', position: 'insideBottom', offset: -5 }} />
          <YAxis label={{ value: 'Temps (ms)', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          <Line type="monotone" dataKey="kruskal" name="Kruskal O(E log E)" stroke="#2563eb" strokeWidth={2} dot />
          <Line type="monotone" dataKey="prim" name="Prim O(E log V)" stroke="#16a34a" strokeWidth={2} dot />
        </LineChart>
      </ResponsiveContainer>

      <div className="complexity-notes">
        <p><strong>Kruskal :</strong> {benchmark.kruskalComplexity}</p>
        <p><strong>Prim :</strong> {benchmark.primComplexity}</p>
        <p><strong>Union-Find :</strong> {benchmark.unionFindComplexity}</p>
      </div>
    </div>
  );
}
