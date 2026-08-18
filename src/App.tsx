import { useCallback, useEffect, useState } from 'react';
import BenchmarkChart from './components/BenchmarkChart';
import NetworkGraphView from './components/NetworkGraphView';
import { api } from './services/api';
import type {
  AnalysisResult,
  BenchmarkResult,
  FailureSimulationResult,
  NetworkGraph,
} from './types';
import './App.css';

// C'est une fonction pour formater les millisecondes en millisecondes.

function formatMs(ns: number): string {
  return `${(ns / 1_000_000).toFixed(3)} ms`;
}

export default function App() {
  const [graph, setGraph] = useState<NetworkGraph | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [benchmark, setBenchmark] = useState<BenchmarkResult | null>(null);
  const [failure, setFailure] = useState<FailureSimulationResult | null>(null);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showMst, setShowMst] = useState(true);
  const [nodeCount, setNodeCount] = useState(30);

  const loadAndAnalyze = useCallback(async (dataset: NetworkGraph) => {
    setGraph(dataset);
    setSelectedEdgeId(null);
    setFailure(null);
    const result = await api.analyzeGraph(dataset);
    setAnalysis(result);
  }, []);



 // C'est un hook d'initialisation classique pour récupérer des données d'un serveur au démarrage de la page, 
 // faire une analyse initiale et gérer l'état de chargement/erreur pour l'interface utilisateur.
  useEffect(() => {
    async function init() {
      try {
        setLoading(true);
        const [dataset, bench] = await Promise.all([
          api.getDefaultDataset(),
          api.runBenchmark(),
        ]);
        await loadAndAnalyze(dataset);
        setBenchmark(bench);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Erreur inconnue');
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [loadAndAnalyze]);


  // C'est une fonction de clic sur une arête pour simuler une panne de segment.
  const handleEdgeClick = async (edgeId: string) => {
    if (!graph) return;
    setSelectedEdgeId(edgeId);
    const result = await api.simulateFailure(graph, edgeId);
    setFailure(result);
  };


  // C'est une fonction pour générer un nouveau réseau.
  const handleGenerate = async () => {
    try {
      setLoading(true);
      const generated = await api.generateGraph(nodeCount);
      await loadAndAnalyze(generated);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur génération');
    } finally {
      setLoading(false);
    }
  };

  // C'est une fonction pour recharger le dataset par défaut.

  const handleReloadDefault = async () => {
    try {
      setLoading(true);
      const dataset = await api.getDefaultDataset();
      await loadAndAnalyze(dataset);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erreur chargement');
    } finally {
      setLoading(false);
    }
  };


  // C'est une fonction pour relancer le benchmark.
  const handleRefreshBenchmark = async () => {
    const bench = await api.runBenchmark();
    setBenchmark(bench);
  };

  if (loading && !graph) {
    return <div className="app loading">Chargement du micro-réseau...</div>;
  }

  if (error) {
    return <div className="app error">Erreur : {error}</div>;
  }
  // C'est une fonction pour afficher les arêtes de l'ACM.

  const mstEdges = showMst && analysis ? analysis.kruskalMst.edges : [];

  return (
    <div className="app">
      <header className="header">
        <div>
          <h1>Micro-réseau hybride — Topologie &amp; Arbre Couvrant Minimal</h1>
          <p className="subtitle">
            ISSTM — Sujet 1 : modélisation graphe, Union-Find, Kruskal, Prim, simulation de pannes
          </p>
        </div>
        <div className="header-actions">
          <label>
            Nœuds :
            <select value={nodeCount} onChange={(e) => setNodeCount(Number(e.target.value))}>
              <option value={10}>10</option>
              <option value={30}>30</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
              <option value={500}>500</option>
            </select>
          </label>
          <button type="button" onClick={handleGenerate}>Générer réseau</button>
          <button type="button" onClick={handleReloadDefault}>Dataset 30 sites</button>
          <button type="button" onClick={handleRefreshBenchmark}>Relancer benchmark</button>
        </div>
      </header>

      // C'est le contenu principal de l'application.

      <main className="layout">
        <section className="panel graph-panel">
          <div className="panel-header">
            <h2>Topologie du réseau</h2>
            <label className="toggle">
              <input
                type="checkbox"
                checked={showMst}
                onChange={(e) => setShowMst(e.target.checked)}
              />
              Afficher l&apos;ACM
            </label>
          </div>
          {graph && (
            <NetworkGraphView
              graph={graph}
              highlightedEdges={mstEdges}
              selectedEdgeId={selectedEdgeId}
              onEdgeClick={handleEdgeClick}
            />
          )}
          <p className="hint">Cliquez sur une ligne pour simuler une panne de segment.</p>
        </section>

        // C'est le contenu secondaire de l'application.

        <aside className="sidebar">
          {analysis && (
            <>
              <section className="panel">
                <h2>Connectivité</h2>
                <ul className="stats">
                  <li><span>Sites</span><strong>{graph?.sites.length}</strong></li>
                  <li><span>Lignes</span><strong>{graph?.edges.length}</strong></li>
                  <li><span>Composantes</span><strong>{analysis.components.componentCount}</strong></li>
                  <li><span>Réseau connexe</span><strong>{analysis.components.connected ? 'Oui' : 'Non'}</strong></li>
                </ul>
              </section>

              <section className="panel">
                <h2>ACM — Kruskal</h2>
                <ul className="stats">
                  <li><span>Coût total</span><strong>{analysis.kruskalMst.totalWeight.toFixed(2)}</strong></li>
                  <li><span>Arêtes ACM</span><strong>{analysis.kruskalMst.edges.length}</strong></li>
                  <li><span>Temps</span><strong>{formatMs(analysis.kruskalMst.executionTimeNs)}</strong></li>
                </ul>
              </section>

              <section className="panel">
                <h2>ACM — Prim</h2>
                <ul className="stats">
                  <li><span>Coût total</span><strong>{analysis.primMst.totalWeight.toFixed(2)}</strong></li>
                  <li><span>Arêtes ACM</span><strong>{analysis.primMst.edges.length}</strong></li>
                  <li><span>Temps</span><strong>{formatMs(analysis.primMst.executionTimeNs)}</strong></li>
                  <li><span>Cohérence</span><strong>{analysis.mstMatch ? 'OK' : 'Différence'}</strong></li>
                </ul>
              </section>
            </>
          )}

          {failure && (
            <section className="panel failure-panel">
              <h2>Simulation de panne</h2>
              <p>Ligne retirée : <strong>{failure.removedEdgeId}</strong></p>
              <ul className="stats">
                <li><span>Avant</span><strong>{failure.before.componentCount} composante(s)</strong></li>
                <li><span>Après</span><strong>{failure.after.componentCount} composante(s)</strong></li>
                <li><span>Connexe</span><strong>{failure.networkStillConnected ? 'Oui' : 'Non'}</strong></li>
              </ul>
              {!failure.networkStillConnected && (
                <p className="warning">La panne a fragmenté le réseau.</p>
              )}
            </section>
          )}
        </aside>
      </main>

      {benchmark && (
        <section className="panel benchmark-panel">
          <h2>Benchmark empirique — Kruskal vs Prim</h2>
          <BenchmarkChart benchmark={benchmark} />
        </section>
      )}
    </div>
  );
}
