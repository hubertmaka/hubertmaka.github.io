// Runs the Random Forest exported by scripts/export_forest.py.
// Node arrays are in depth-first order, so the left child is always the next node.

export interface Forest { roots: number[]; right: Uint16Array; threshold: Uint16Array; share: Uint16Array; feature: Uint8Array }
export interface Verdict {
  /** Probability of phishing, 0 to 1. */
  probability: number;
  /** The same for every tree. */
  trees: number[];
  /** Average answer before looking at the link. */
  base: number;
  /** How far each feature moved the answer; base plus all pushes is the probability. */
  pushes: number[];
}

const LEAF = 255;

export function readForest(buffer: ArrayBuffer): Forest {
  const treeCount = new DataView(buffer).getUint32(0, true);
  const sizes = new Uint32Array(buffer.slice(4, 4 + treeCount * 4));
  const roots: number[] = [];
  let nodes = 0;
  for (const size of sizes) { roots.push(nodes); nodes += size; }
  let offset = 4 + treeCount * 4;
  if (buffer.byteLength !== offset + nodes * 7) throw new Error('The model file is incomplete');
  const column = () => { const part = new Uint16Array(buffer.slice(offset, offset + nodes * 2)); offset += nodes * 2; return part; };
  const right = column(), threshold = column(), share = column();
  return { roots, right, threshold, share, feature: new Uint8Array(buffer.slice(offset, offset + nodes)) };
}

export function judge(forest: Forest, values: number[]): Verdict {
  const share = (node: number) => forest.share[node]! / 65535;
  const count = forest.roots.length;
  const pushes = new Array<number>(values.length).fill(0);
  let base = 0;
  const trees = forest.roots.map((root) => {
    let node = root;
    base += share(root) / count;
    while (forest.feature[node] !== LEAF) {
      const feature = forest.feature[node]!;
      const next = values[feature]! <= forest.threshold[node]! ? node + 1 : root + forest.right[node]!;
      pushes[feature]! += (share(next) - share(node)) / count;
      node = next;
    }
    return share(node);
  });
  return { probability: trees.reduce((sum, value) => sum + value, 0) / count, trees, base, pushes };
}

export async function loadForest(url: string): Promise<Forest> {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Model download failed: ${response.status}`);
  let data = await response.arrayBuffer();
  const start = new Uint8Array(data, 0, 2);
  // Some servers unpack gzip on their own, so check before unpacking.
  if (start[0] === 0x1f && start[1] === 0x8b) {
    data = await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
  }
  return readForest(data);
}
