import React, { useCallback, useMemo } from 'react';
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  MarkerType,
  Position,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { Badge } from '../components/ui/badge';
import { Cpu, Database, BarChart3, TestTube, GitBranch } from 'lucide-react';

// Custom node styles
const nodeStyles = {
  model: {
    background: 'linear-gradient(135deg, #7c3aed 0%, #5b21b6 100%)',
    border: '2px solid #8b5cf6',
    color: 'white',
  },
  dataset: {
    background: 'linear-gradient(135deg, #2563eb 0%, #1d4ed8 100%)',
    border: '2px solid #3b82f6',
    color: 'white',
  },
  metric: {
    background: 'linear-gradient(135deg, #059669 0%, #047857 100%)',
    border: '2px solid #10b981',
    color: 'white',
  },
  test: {
    background: 'linear-gradient(135deg, #db2777 0%, #be185d 100%)',
    border: '2px solid #ec4899',
    color: 'white',
  },
};

// Custom Node Component
const CustomNode = ({ data }) => {
  const style = nodeStyles[data.type] || nodeStyles.model;
  const Icon = data.icon;
  
  return (
    <div
      style={{
        ...style,
        padding: '12px 16px',
        borderRadius: '12px',
        minWidth: '160px',
        boxShadow: '0 4px 12px rgba(0,0,0,0.3)',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
        {Icon && <Icon size={16} />}
        <span style={{ fontSize: '10px', opacity: 0.8, textTransform: 'uppercase' }}>
          {data.label}
        </span>
      </div>
      <div style={{ fontWeight: 600, fontSize: '14px' }}>{data.name}</div>
      {data.sublabel && (
        <div style={{ fontSize: '11px', opacity: 0.7, marginTop: '4px' }}>{data.sublabel}</div>
      )}
    </div>
  );
};

const nodeTypes = {
  custom: CustomNode,
};

export const RelationshipGraph = ({ system }) => {
  // Generate nodes and edges from system data
  const { nodes: initialNodes, edges: initialEdges } = useMemo(() => {
    if (!system) return { nodes: [], edges: [] };
    
    const nodes = [];
    const edges = [];
    let yOffset = 0;
    
    // Models (left column)
    const models = system.ai_models || [];
    models.forEach((model, idx) => {
      nodes.push({
        id: `model-${model.id}`,
        type: 'custom',
        position: { x: 50, y: 50 + idx * 120 },
        data: {
          type: 'model',
          label: 'Modelo',
          name: model.name,
          sublabel: model.provider || model.version,
          icon: Cpu,
        },
      });
    });
    
    // Datasets (center-left column)
    const datasets = system.datasets || [];
    datasets.forEach((dataset, idx) => {
      const purposeLabel = dataset.purpose === 'training' ? 'Entrenamiento' :
                          dataset.purpose === 'validation' ? 'Validación' : 'Prueba';
      nodes.push({
        id: `dataset-${dataset.id}`,
        type: 'custom',
        position: { x: 300, y: 50 + idx * 120 },
        data: {
          type: 'dataset',
          label: 'Dataset',
          name: dataset.name,
          sublabel: purposeLabel,
          icon: Database,
        },
      });
    });
    
    // Metrics (center-right column)
    const metrics = system.metrics || [];
    metrics.forEach((metric, idx) => {
      nodes.push({
        id: `metric-${metric.id}`,
        type: 'custom',
        position: { x: 550, y: 50 + idx * 120 },
        data: {
          type: 'metric',
          label: 'Métrica',
          name: metric.name,
          sublabel: metric.acceptance_threshold,
          icon: BarChart3,
        },
      });
    });
    
    // Tests (right column)
    const tests = system.tests || [];
    tests.forEach((test, idx) => {
      nodes.push({
        id: `test-${test.id}`,
        type: 'custom',
        position: { x: 800, y: 50 + idx * 120 },
        data: {
          type: 'test',
          label: 'Ensayo',
          name: test.name,
          sublabel: test.phase,
          icon: TestTube,
        },
      });
    });
    
    // Create edges for Model -> Dataset relationships
    models.forEach((model) => {
      (model.dataset_ids || []).forEach((datasetId) => {
        edges.push({
          id: `model-${model.id}-dataset-${datasetId}`,
          source: `model-${model.id}`,
          target: `dataset-${datasetId}`,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#8b5cf6', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#8b5cf6' },
          label: 'entrena con',
          labelStyle: { fill: '#a1a1aa', fontSize: 10 },
          labelBgStyle: { fill: '#18181b', fillOpacity: 0.8 },
        });
      });
    });
    
    // Create edges for Test -> Dataset relationships
    tests.forEach((test) => {
      (test.dataset_ids || []).forEach((datasetId) => {
        edges.push({
          id: `test-${test.id}-dataset-${datasetId}`,
          source: `dataset-${datasetId}`,
          target: `test-${test.id}`,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#3b82f6', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#3b82f6' },
          label: 'usado en',
          labelStyle: { fill: '#a1a1aa', fontSize: 10 },
          labelBgStyle: { fill: '#18181b', fillOpacity: 0.8 },
        });
      });
      
      // Create edges for Test -> Metric relationships
      (test.metric_ids || []).forEach((metricId) => {
        edges.push({
          id: `test-${test.id}-metric-${metricId}`,
          source: `metric-${metricId}`,
          target: `test-${test.id}`,
          type: 'smoothstep',
          animated: true,
          style: { stroke: '#10b981', strokeWidth: 2 },
          markerEnd: { type: MarkerType.ArrowClosed, color: '#10b981' },
          label: 'mide',
          labelStyle: { fill: '#a1a1aa', fontSize: 10 },
          labelBgStyle: { fill: '#18181b', fillOpacity: 0.8 },
        });
      });
    });
    
    return { nodes, edges };
  }, [system]);
  
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  
  // Check if we have any relationships to show
  const hasRelationships = initialEdges.length > 0;
  const hasEntities = initialNodes.length > 0;
  
  if (!hasEntities) {
    return (
      <Card className="bg-zinc-900/50 border-zinc-800">
        <CardContent className="py-16">
          <div className="text-center text-zinc-500">
            <GitBranch className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p>No hay entidades para visualizar.</p>
            <p className="text-sm mt-2">Añade modelos, datasets, métricas y pruebas para ver el grafo de relaciones.</p>
          </div>
        </CardContent>
      </Card>
    );
  }
  
  return (
    <Card className="bg-zinc-900/50 border-zinc-800">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg text-white font-[Manrope] flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-blue-500" />
          Grafo de Relaciones
        </CardTitle>
        <div className="flex items-center gap-4 mt-2">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-purple-500"></div>
            <span className="text-xs text-zinc-400">Modelos ({system?.ai_models?.length || 0})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <span className="text-xs text-zinc-400">Datasets ({system?.datasets?.length || 0})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-emerald-500"></div>
            <span className="text-xs text-zinc-400">Métricas ({system?.metrics?.length || 0})</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-pink-500"></div>
            <span className="text-xs text-zinc-400">Ensayos ({system?.tests?.length || 0})</span>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div style={{ height: '400px', background: '#0a0a0a', borderRadius: '8px' }}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            nodeTypes={nodeTypes}
            fitView
            attributionPosition="bottom-left"
            proOptions={{ hideAttribution: true }}
          >
            <Background color="#27272a" gap={20} />
            <Controls 
              style={{ 
                background: '#18181b', 
                border: '1px solid #27272a',
                borderRadius: '8px',
              }}
            />
          </ReactFlow>
        </div>
        {!hasRelationships && (
          <p className="text-center text-zinc-500 text-sm mt-4">
            Las entidades no tienen relaciones definidas. Vincula modelos a datasets y pruebas a métricas.
          </p>
        )}
      </CardContent>
    </Card>
  );
};

export default RelationshipGraph;
