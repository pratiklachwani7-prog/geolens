export type RailwayEdge = {
  from: string;
  to: string;
  distanceKm: number;
  bidirectional?: boolean;
};
export type RailwayGraph = {
  nodes: readonly string[];
  edges: readonly RailwayEdge[];
};
export type RailwayPath = { nodeIds: string[]; distanceKm: number };

/** Dijkstra for bounded test graphs only; no actual train/network routing claim. */
export function shortestPath(
  graph: RailwayGraph,
  from: string,
  to: string,
): RailwayPath | null {
  if (
    !graph ||
    !Array.isArray(graph.nodes) ||
    !Array.isArray(graph.edges) ||
    graph.nodes.length < 1 ||
    graph.nodes.length > 1000 ||
    graph.edges.length > 10_000
  )
    throw new Error('Synthetic graph exceeds its node/edge budget');
  if (
    graph.nodes.some(
      (node) => typeof node !== 'string' || !node.trim() || node.length > 160,
    ) ||
    new Set(graph.nodes).size !== graph.nodes.length
  )
    throw new Error('Graph nodes must have unique nonempty identifiers');
  const ordered = [...graph.nodes].sort();
  const adjacency = new Map(
    ordered.map((node) => [node, [] as { to: string; distanceKm: number }[]]),
  );
  if (!adjacency.has(from) || !adjacency.has(to))
    throw new Error('Unknown endpoint node');
  for (const edge of graph.edges) {
    if (!edge || !adjacency.has(edge.from) || !adjacency.has(edge.to))
      throw new Error('Edge references an unknown node');
    if (
      typeof edge.distanceKm !== 'number' ||
      !Number.isFinite(edge.distanceKm) ||
      edge.distanceKm < 0 ||
      edge.distanceKm > 1_000_000_000
    )
      throw new Error('Edge distances must be finite and nonnegative');
    if (
      edge.bidirectional !== undefined &&
      typeof edge.bidirectional !== 'boolean'
    )
      throw new Error('Invalid graph edge direction');
    adjacency
      .get(edge.from)!
      .push({ to: edge.to, distanceKm: edge.distanceKm });
    if (edge.bidirectional)
      adjacency
        .get(edge.to)!
        .push({ to: edge.from, distanceKm: edge.distanceKm });
  }
  const distances = new Map(
    ordered.map((node) => [node, node === from ? 0 : Infinity]),
  );
  const previous = new Map<string, string>();
  const settled = new Set<string>();
  while (settled.size < ordered.length) {
    let current: string | undefined;
    let minimum = Infinity;
    for (const node of ordered)
      if (!settled.has(node) && distances.get(node)! < minimum) {
        current = node;
        minimum = distances.get(node)!;
      }
    if (current === undefined) return null;
    if (current === to) {
      const nodeIds = [to];
      while (nodeIds[0] !== from) nodeIds.unshift(previous.get(nodeIds[0])!);
      return { nodeIds, distanceKm: minimum };
    }
    settled.add(current);
    for (const edge of adjacency.get(current)!) {
      const candidate = minimum + edge.distanceKm;
      if (!settled.has(edge.to) && candidate < distances.get(edge.to)!) {
        distances.set(edge.to, candidate);
        previous.set(edge.to, current);
      }
    }
  }
  return null;
}
