import { useMemo } from 'react';
import type { Edge, NetworkGraph, Site, SiteType } from '../types';

// C'est l'interface pour les props du composant NetworkGraphView.

interface NetworkGraphViewProps {
  graph: NetworkGraph;
  highlightedEdges?: Edge[];
  selectedEdgeId?: string | null;
  onEdgeClick?: (edgeId: string) => void;
}

// C'est le tableau des couleurs des types de sites.

const TYPE_COLORS: Record<SiteType, string> = {
  PV: '#f59e0b',
  EOLIEN: '#06b6d4',
  BATTERIE: '#8b5cf6',
  DIESEL: '#ef4444',
  CHARGE: '#22c55e',
};

// C'est le tableau des labels des types de sites.

const TYPE_LABELS: Record<SiteType, string> = {
  PV: 'PV',
  EOLIEN: 'Éolien',
  BATTERIE: 'Batterie',
  DIESEL: 'Diesel',
  CHARGE: 'Charge',
};

// C'est le composant NetworkGraphView.

export default function NetworkGraphView({
  graph,
  highlightedEdges = [],
  selectedEdgeId,
  onEdgeClick,
}: NetworkGraphViewProps) {
  const siteById = useMemo(() => {
    const map = new Map<string, Site>();
    graph.sites.forEach((site) => map.set(site.id, site));
    return map;
  }, [graph.sites]);


  // C'est le set des arêtes highlightées.
  const highlightedSet = useMemo(
    () => new Set(highlightedEdges.map((e) => e.id)),
    [highlightedEdges],
  );

  // C'est la vue de la boîte du graphique.

  const viewBox = '0 0 100 100';


  // C'est le rendu du composant NetworkGraphView.
  return (
    <div className="graph-container">
      <svg viewBox={viewBox} className="network-svg" role="img" aria-label="Topologie du micro-réseau">
        {graph.edges.map((edge) => {
          const source = siteById.get(edge.sourceId);
          const target = siteById.get(edge.targetId);
          if (!source || !target) return null;

          const isHighlighted = highlightedSet.has(edge.id);
          const isSelected = edge.id === selectedEdgeId;

          return (
            <g key={edge.id}>
              <line
                x1={source.x}
                y1={100 - source.y}
                x2={target.x}
                y2={100 - target.y}
                stroke={isSelected ? '#f97316' : isHighlighted ? '#2563eb' : '#94a3b8'}
                strokeWidth={isSelected ? 1.2 : isHighlighted ? 0.9 : 0.4}
                className="edge-line"
                onClick={() => onEdgeClick?.(edge.id)}
              />
              {!isHighlighted && (
                <title>{`${edge.id} — coût: ${edge.weight} — ${edge.lengthKm} km`}</title>
              )}
            </g>
          );
        })}

        {graph.sites.map((site) => (
          <g key={site.id} transform={`translate(${site.x}, ${100 - site.y})`}>
            <circle
              r={2.2}
              fill={TYPE_COLORS[site.type]}
              stroke="#0f172a"
              strokeWidth={0.3}
            />
            <text y={-3.2} textAnchor="middle" className="node-label">
              {site.id}
            </text>
            <title>{`${site.name} (${TYPE_LABELS[site.type]}) — ${site.capacityKw} kW`}</title>
          </g>
        ))}
      </svg>

      <div className="legend">
        {(Object.keys(TYPE_COLORS) as SiteType[]).map((type) => (
          <span key={type} className="legend-item">
            <span className="legend-dot" style={{ background: TYPE_COLORS[type] }} />
            {TYPE_LABELS[type]}
          </span>
        ))}
        <span className="legend-item">
          <span className="legend-line mst" /> ACM (Kruskal/Prim)
        </span>
        <span className="legend-item">
          <span className="legend-line failure" /> Ligne en panne
        </span>
      </div>
    </div>
  );
}
