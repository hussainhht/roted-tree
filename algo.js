/**
 * Compute value of a rooted tree with rules:
 * - Any leaf (node with no children) has value 2
 * - If a node has exactly one child, its value = (child value) + 1
 * - If a node has more than one child, its value = product of its children's values
 * - Finally, add 1 to the root's computed value
 *
 * Input:
 * - tree: object mapping nodeId -> array of child nodeIds
 *   Nodes that are not present as keys are treated as leaves (no children).
 * - root: the id of the root node to evaluate
 *
 * Returns a Number (may be large). If very large trees are expected, consider using BigInt.
 */
function computeTreeValue(tree, root) {
  const memo = new Map();
  const visiting = new Set();

  function evalNode(node) {
    if (memo.has(node)) return memo.get(node);
    if (visiting.has(node))
      throw new Error(
        `Cycle detected at node ${node} - input must be a rooted tree`
      );
    visiting.add(node);

    const children = Array.isArray(tree[node]) ? tree[node] : [];

    let value;
    if (children.length === 0) {
      // leaf
      value = 2;
    } else if (children.length === 1) {
      const childVal = evalNode(children[0]);
      value = childVal + 1;
    } else {
      // multiple children -> multiply their values
      value = 1;
      for (const c of children) {
        value *= evalNode(c);
      }
    }

    memo.set(node, value);
    visiting.delete(node);
    return value;
  }

  return evalNode(root);
}

// Simple example usage and tiny tests (run with `node algo.js`)
if (require && require.main === module) {
  const trees = [
    // Example 1: A has children B and C; B has child D; C and D are leaves
    {
      tree: { A: ["B", "C"], B: ["D"] },
      root: "A",
      // D -> leaf -> 2; B -> 2 + 1 = 3; C -> leaf -> 2; A -> 3 * 2 = 6; Final -> 6 + 1 = 7
      expected: 7,
      desc: "A(B(D), C) -> 7",
    },
    // Example 2: single node (not present in keys) => leaf -> 2, then +1 = 3
    {
      tree: {},
      root: "root",
      expected: 3,
      desc: "single node root (leaf) -> 3",
    },
    // Example 3: chain of length 3: x -> y -> z (z leaf)
    {
      tree: { x: ["y"], y: ["z"] },
      root: "x",
      // z=2, y = 2+1 =3, x = 3+1 = 4, Final -> 4 + 1 = 5
      expected: 5,
      desc: "chain x(y(z)) -> 5",
    },
  ];

  for (const { tree, root, expected, desc } of trees) {
    const out = computeTreeValue(tree, root);
    const pass = out === expected;
    console.log(
      `${desc}: got=${out} expected=${expected} -> ${pass ? "PASS" : "FAIL"}`
    );
  }
}

// export for use in other modules
module.exports = { computeTreeValue };
