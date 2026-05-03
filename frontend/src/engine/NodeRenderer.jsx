import { InfoNode, QuizNode, TimelineNode, SimulationNode, CompletionNode } from '../nodes/NodeTypes';

// Node graph data (embedded; in production fetched from API)
import nodesData from '../data/nodes.json';

export function NodeRenderer({ nodeId, onNext, onNavigateModule }) {
  const node = nodesData.nodes[nodeId];

  if (!node) {
    return (
      <div className="card p-10 text-center text-gray-500">
        <div className="text-4xl mb-3">🔍</div>
        <p className="font-medium">Node not found: {nodeId}</p>
      </div>
    );
  }

  const props = { node, onNext, onNavigateModule };

  switch (node.type) {
    case 'info':      return <InfoNode {...props} />;
    case 'quiz':      return <QuizNode {...props} />;
    case 'timeline':  return <TimelineNode {...props} />;
    case 'simulation': return <SimulationNode {...props} />;
    case 'completion': return <CompletionNode {...props} />;
    default:
      return (
        <div className="card p-6 text-center text-gray-500">
          <p>Unknown node type: {node.type}</p>
          <button onClick={() => onNext(node.next?.[0])} className="btn-primary mt-4">Skip →</button>
        </div>
      );
  }
}
