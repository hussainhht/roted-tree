// ============================================================================
// DATA MODULE: Graph Model (Forest Support)
// ============================================================================
const GraphModel = {
  nodes: new Map(), // nodeId -> { id, label, parents: Set, children: Set, value: null }
  nodeCounter: 1,

  init() {
    this.nodes.clear();
    // Create initial root node
    this.nodes.set(0, {
      id: 0,
      label: "Root",
      parents: new Set(),
      children: new Set(),
      value: null,
    });
    this.nodeCounter = 1;
  },

  // Get all root nodes (nodes with no parents)
  getRoots() {
    const roots = [];
    for (const node of this.nodes.values()) {
      if (node.parents.size === 0) {
        roots.push(node.id);
      }
    }
    return roots;
  },

  // Create a new independent root node
  createRoot(label = null) {
    const nodeId = this.nodeCounter++;
    const nodeLabel = label || `Root ${nodeId}`;

    this.nodes.set(nodeId, {
      id: nodeId,
      label: nodeLabel,
      parents: new Set(),
      children: new Set(),
      value: null,
    });

    return nodeId;
  },

  addNode(parentId, label = null) {
    const nodeId = this.nodeCounter++;
    const nodeLabel = label || `Node ${nodeId}`;

    this.nodes.set(nodeId, {
      id: nodeId,
      label: nodeLabel,
      parents: new Set([parentId]),
      children: new Set(),
      value: null,
    });

    // Add to parent's children
    const parent = this.nodes.get(parentId);
    if (parent) {
      parent.children.add(nodeId);
    }

    return nodeId;
  },

  clearValues() {
    for (const node of this.nodes.values()) {
      node.value = null;
    }
  },

  removeNode(nodeId) {
    // Allow removing any node now (including roots)
    const node = this.nodes.get(nodeId);
    if (!node) {
      return { success: false, error: "Node not found" };
    }

    // Remove from all parents' children lists
    for (const parentId of node.parents) {
      const parent = this.nodes.get(parentId);
      if (parent) {
        parent.children.delete(nodeId);
      }
    }

    // Handle children: they become orphaned (roots) or get removed
    for (const childId of node.children) {
      const child = this.nodes.get(childId);
      if (child) {
        child.parents.delete(nodeId);
        // If child has no more parents, it becomes a root (keep it)
        // Only remove if explicitly requested or if cascade is desired
      }
    }

    this.nodes.delete(nodeId);
    return { success: true };
  },

  addEdge(fromId, toId) {
    const fromNode = this.nodes.get(fromId);
    const toNode = this.nodes.get(toId);

    if (!fromNode || !toNode) {
      return { success: false, error: "Node not found" };
    }

    if (fromId === toId) {
      return { success: false, error: "Cannot link node to itself" };
    }

    // Check if edge already exists
    if (fromNode.children.has(toId)) {
      return { success: false, error: "Edge already exists" };
    }

    // Check for cycles using DFS
    if (this.wouldCreateCycle(fromId, toId)) {
      return {
        success: false,
        error: "Cannot create edge: would form a cycle",
      };
    }

    // Add edge
    fromNode.children.add(toId);
    toNode.parents.add(fromId);

    return { success: true };
  },

  wouldCreateCycle(fromId, toId) {
    // Check if adding edge from->to would create a cycle
    // This happens if there's already a path from 'to' to 'from'
    const visited = new Set();
    const queue = [toId];

    while (queue.length > 0) {
      const current = queue.shift();
      if (current === fromId) {
        return true; // Found path from 'to' to 'from'
      }

      if (visited.has(current)) continue;
      visited.add(current);

      const node = this.nodes.get(current);
      if (node) {
        for (const childId of node.children) {
          queue.push(childId);
        }
      }
    }

    return false;
  },

  // Helper: γ(S′) - base value for root considered in isolation
  gammaBaseForRoot() {
    return 1; // Configurable: could be 1, 2, or other logic
  },

  // Compute γ_node(v) using original rules: leaf=2, single=(child+1), multi=(prod+1)
  computeNodeValue(nodeId, memo = new Map()) {
    if (memo.has(nodeId)) {
      return memo.get(nodeId);
    }

    const node = this.nodes.get(nodeId);
    if (!node) return 2; // Shouldn't happen

    const children = Array.from(node.children);
    let value;

    if (children.length === 0) {
      // Leaf node
      value = 2;
    } else if (children.length === 1) {
      // Single child: child_value + 1
      const childValue = this.computeNodeValue(children[0], memo);
      value = childValue + 1;
    } else {
      // Multiple children: product(children) + 1
      let product = 1;
      for (const childId of children) {
        product *= this.computeNodeValue(childId, memo);
      }
      value = product + 1;
    }

    memo.set(nodeId, value);
    return value;
  },

  // NEW: Compute γ(S) for a single tree rooted at rootId
  computeTreeDecomposition(rootId) {
    const root = this.nodes.get(rootId);
    if (!root) {
      return { total: 0, gammaPrime: 0, subtrees: [] };
    }

    // γ(S′) - base term
    const gammaPrime = this.gammaBaseForRoot();

    // Compute γ(I_S(c)) for each direct child
    const subtrees = [];
    const memo = new Map();

    for (const childId of root.children) {
      const subtreeValue = this.computeNodeValue(childId, memo);
      const childNode = this.nodes.get(childId);
      subtrees.push({
        rootId: childId,
        label: childNode ? childNode.label : `Node ${childId}`,
        value: subtreeValue,
        memo: new Map(memo), // Copy memo state
      });
    }

    // Total: γ(S) = γ(S′) + Σ γ(I_S(child))
    const sumSubtrees = subtrees.reduce((sum, st) => sum + st.value, 0);
    const total = gammaPrime + sumSubtrees;

    return {
      total,
      gammaPrime,
      subtrees,
      nodeValues: memo, // All computed node values
    };
  },

  // NEW: Evaluate entire forest (all trees)
  evaluateForest() {
    const roots = this.getRoots();

    if (roots.length === 0) {
      return {
        forestTotal: 0,
        trees: [],
        isEmpty: true,
      };
    }

    const trees = [];
    let forestTotal = 0;

    for (const rootId of roots) {
      const treeData = this.computeTreeDecomposition(rootId);
      const rootNode = this.nodes.get(rootId);

      trees.push({
        rootId,
        rootLabel: rootNode ? rootNode.label : `Node ${rootId}`,
        ...treeData,
      });

      forestTotal += treeData.total;
    }

    return {
      forestTotal,
      trees,
      isEmpty: false,
    };
  },

  // DEPRECATED: Use evaluateForest() instead
  computeGammaDecomposition() {
    // Fallback for single root scenario
    const roots = this.getRoots();
    if (roots.length === 0) {
      return { total: 0, gammaPrime: 0, subtrees: [] };
    }
    return this.computeTreeDecomposition(roots[0]);
  },

  // Get all nodes reachable from a given node (for subtree highlighting)
  getSubtreeNodes(startNodeId) {
    const reachable = new Set();
    const queue = [startNodeId];

    while (queue.length > 0) {
      const current = queue.shift();
      if (reachable.has(current)) continue;
      reachable.add(current);

      const node = this.nodes.get(current);
      if (node) {
        for (const childId of node.children) {
          queue.push(childId);
        }
      }
    }

    return reachable;
  },

  // Get evaluation order (bottom-up) for a subtree
  getEvaluationOrder(startNodeId) {
    const order = [];
    const visited = new Set();

    const dfs = (nodeId) => {
      if (visited.has(nodeId)) return;
      visited.add(nodeId);

      const node = this.nodes.get(nodeId);
      if (node) {
        // Visit children first (post-order)
        for (const childId of node.children) {
          dfs(childId);
        }
      }
      order.push(nodeId);
    };

    dfs(startNodeId);
    return order;
  },
};

// ============================================================================
// ANIMATION ENGINE MODULE
// ============================================================================
const AnimationEngine = {
  isAnimating: false,
  animationSpeed: 1.0, // Multiplier for delays
  currentStep: 0,
  totalSteps: 0,
  isPaused: false,
  isFastForward: false,
  onStepCallback: null,
  onCompleteCallback: null,

  reset() {
    this.isAnimating = false;
    this.currentStep = 0;
    this.totalSteps = 0;
    this.isPaused = false;
    this.isFastForward = false;
  },

  async delay(ms) {
    if (this.isFastForward) return Promise.resolve();
    return new Promise((resolve) => {
      setTimeout(resolve, ms / this.animationSpeed);
    });
  },

  async runSequence(steps) {
    this.isAnimating = true;
    this.totalSteps = steps.length;

    for (let i = 0; i < steps.length && !this.isFastForward; i++) {
      this.currentStep = i + 1;

      if (this.onStepCallback) {
        this.onStepCallback(i, steps[i]);
      }

      await steps[i]();

      while (this.isPaused && !this.isFastForward) {
        await this.delay(100);
      }
    }

    // Fast forward: execute remaining steps instantly
    if (this.isFastForward) {
      for (let i = this.currentStep; i < steps.length; i++) {
        await steps[i]();
      }
    }

    this.isAnimating = false;
    if (this.onCompleteCallback) {
      this.onCompleteCallback();
    }
  },

  pause() {
    this.isPaused = true;
  },

  resume() {
    this.isPaused = false;
  },

  fastForward() {
    this.isFastForward = true;
    this.isPaused = false;
  },
};

// ============================================================================
// RENDERING MODULE
// ============================================================================
const Renderer = {
  container: null,
  svg: null,

  init() {
    this.container = document.getElementById("treeContainer");
    this.svg = document.getElementById("linesCanvas");
  },

  renderGraph() {
    // Clear the entire container
    this.container.innerHTML = "";

    // Get all root nodes
    const roots = GraphModel.getRoots();

    if (roots.length === 0) {
      this.container.innerHTML =
        '<div class="empty-forest">Empty Forest - Click + to create a root</div>';
      this.svg.innerHTML = "";
      return;
    }

    // Render each root tree
    const rendered = new Set();
    roots.forEach((rootId, index) => {
      const rootElement = this.createRootElement(rootId);
      if (rootElement) {
        this.container.appendChild(rootElement);
        this.renderNode(rootId, rootElement, rendered);
      }
    });

    // Draw all edges
    setTimeout(() => this.drawAllLines(), 100);
  },

  createRootElement(nodeId) {
    const node = GraphModel.nodes.get(nodeId);
    if (!node) return null;

    const rootElement = document.createElement("div");
    rootElement.classList.add("tree-root");
    rootElement.id = `root-${nodeId}`;
    rootElement.setAttribute("data-node-id", nodeId);

    rootElement.innerHTML = `
      <div class="node-content root-content">
        <span class="node-label">${node.label}</span>
        <button class="add-btn" onclick="GraphApp.addChild(this)" title="Add child node">+</button>
        <button class="link-btn" onclick="GraphApp.startLinking(this)" title="Link to another node">🔗</button>
        <button class="remove-btn" onclick="GraphApp.removeNode(this)" title="Remove this root">×</button>
      </div>
      <div class="children"></div>
    `;

    return rootElement;
  },

  renderNode(nodeId, parentElement, rendered) {
    if (rendered.has(nodeId)) return null;
    rendered.add(nodeId);

    const node = GraphModel.nodes.get(nodeId);
    if (!node) return null;

    // Get children container
    const childrenContainer = parentElement.querySelector(".children");
    if (!childrenContainer) return null;

    // Render children
    for (const childId of node.children) {
      const childElement = this.createNodeElement(childId);
      if (childElement) {
        childrenContainer.appendChild(childElement);
        this.renderNode(childId, childElement, rendered);
      }
    }

    return parentElement;
  },

  createNodeElement(nodeId) {
    const node = GraphModel.nodes.get(nodeId);
    if (!node) return null;

    const nodeElement = document.createElement("div");
    nodeElement.classList.add("node");
    nodeElement.setAttribute("data-node-id", nodeId);

    nodeElement.innerHTML = `
      <div class="line"></div>
      <div class="node-content">
        <span class="node-label">${node.label}</span>
        <button class="add-btn" onclick="GraphApp.addChild(this)" title="Add child node">+</button>
        <button class="link-btn" onclick="GraphApp.startLinking(this)" title="Link to another node">🔗</button>
        <button class="remove-btn" onclick="GraphApp.removeNode(this)" title="Remove node">×</button>
      </div>
      <div class="children"></div>
    `;

    // Render children recursively
    const childrenContainer = nodeElement.querySelector(".children");
    for (const childId of node.children) {
      // Check if child has already been rendered (shared node)
      const existingChild = document.querySelector(
        `[data-node-id="${childId}"]`
      );
      if (!existingChild) {
        const childElement = this.createNodeElement(childId);
        if (childElement) {
          childrenContainer.appendChild(childElement);
        }
      }
    }

    // Trigger animation
    setTimeout(() => {
      nodeElement.style.opacity = "1";
    }, 10);

    return nodeElement;
  },

  // Animation-specific methods
  highlightNode(nodeId, className = "highlight") {
    const elements = document.querySelectorAll(`[data-node-id="${nodeId}"]`);
    elements.forEach((el) => {
      const content = el.querySelector(".node-content");
      if (content) content.classList.add(className);
    });
  },

  unhighlightNode(nodeId, className = "highlight") {
    const elements = document.querySelectorAll(`[data-node-id="${nodeId}"]`);
    elements.forEach((el) => {
      const content = el.querySelector(".node-content");
      if (content) content.classList.remove(className);
    });
  },

  highlightSubtree(nodeIds, className = "subtree-highlight") {
    nodeIds.forEach((nodeId) => this.highlightNode(nodeId, className));
  },

  unhighlightSubtree(nodeIds, className = "subtree-highlight") {
    nodeIds.forEach((nodeId) => this.unhighlightNode(nodeId, className));
  },

  showNodeValue(nodeId, value) {
    const elements = document.querySelectorAll(`[data-node-id="${nodeId}"]`);
    elements.forEach((el) => {
      let valueLabel = el.querySelector(".node-value");
      if (!valueLabel) {
        valueLabel = document.createElement("div");
        valueLabel.className = "node-value";
        const content = el.querySelector(".node-content");
        if (content) content.appendChild(valueLabel);
      }
      valueLabel.textContent = `= ${value}`;
      valueLabel.classList.add("show");
    });
  },

  hideAllNodeValues() {
    const valueLabels = document.querySelectorAll(".node-value");
    valueLabels.forEach((label) => label.remove());
  },

  pulseEdge(fromId, toId) {
    // Find the edge SVG path and animate it
    const container = document.querySelector(".canvas-container");
    if (!this.svg || !container) return;

    const parentElements = document.querySelectorAll(
      `[data-node-id="${fromId}"]`
    );
    const childElements = document.querySelectorAll(`[data-node-id="${toId}"]`);

    if (parentElements.length > 0 && childElements.length > 0) {
      const parentContent = parentElements[0].querySelector(".node-content");
      const childContent = childElements[0].querySelector(".node-content");

      if (parentContent && childContent) {
        const parentRect = parentContent.getBoundingClientRect();
        const childRect = childContent.getBoundingClientRect();
        const containerRect = container.getBoundingClientRect();

        const x1 =
          parentRect.left +
          parentRect.width / 2 -
          containerRect.left +
          container.scrollLeft;
        const y1 = parentRect.bottom - containerRect.top + container.scrollTop;
        const x2 =
          childRect.left +
          childRect.width / 2 -
          containerRect.left +
          container.scrollLeft;
        const y2 = childRect.top - containerRect.top + container.scrollTop;

        const path = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path"
        );
        const midY = (y1 + y2) / 2;
        const d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;

        path.setAttribute("d", d);
        path.setAttribute("stroke", "#52c285");
        path.setAttribute("stroke-width", "6");
        path.setAttribute("fill", "none");
        path.setAttribute("stroke-linecap", "round");
        path.setAttribute("class", "pulse-edge");

        this.svg.appendChild(path);

        // Remove after animation
        setTimeout(() => path.remove(), 1000);
      }
    }
  },

  dimGraph() {
    const container = document.getElementById("treeContainer");
    if (container) container.classList.add("dimmed");
  },

  undimGraph() {
    const container = document.getElementById("treeContainer");
    if (container) container.classList.remove("dimmed");
  },

  drawAllLines() {
    const container = document.querySelector(".canvas-container");
    if (!this.svg || !container) return;

    // Set SVG dimensions
    this.svg.setAttribute("width", container.scrollWidth);
    this.svg.setAttribute("height", container.scrollHeight);

    // Clear existing lines
    this.svg.innerHTML = "";

    // Draw edges for all nodes
    for (const [nodeId, node] of GraphModel.nodes) {
      this.drawNodeEdges(nodeId, node, container);
    }
  },

  drawNodeEdges(nodeId, node, container) {
    const nodeElements = document.querySelectorAll(
      `[data-node-id="${nodeId}"]`
    );

    // For each instance of this node in the DOM
    nodeElements.forEach((parentElement) => {
      const parentContent = parentElement.querySelector(".node-content");
      if (!parentContent) return;

      const parentRect = parentContent.getBoundingClientRect();
      const containerRect = container.getBoundingClientRect();

      const parentX =
        parentRect.left +
        parentRect.width / 2 -
        containerRect.left +
        container.scrollLeft;
      const parentY =
        parentRect.bottom - containerRect.top + container.scrollTop;

      // Draw line to each child
      for (const childId of node.children) {
        const childElements = document.querySelectorAll(
          `[data-node-id="${childId}"]`
        );

        childElements.forEach((childElement) => {
          const childContent = childElement.querySelector(".node-content");
          if (!childContent) return;

          const childRect = childContent.getBoundingClientRect();

          const childX =
            childRect.left +
            childRect.width / 2 -
            containerRect.left +
            container.scrollLeft;
          const childY =
            childRect.top - containerRect.top + container.scrollTop;

          // Create curved path
          this.drawEdge(parentX, parentY, childX, childY);
        });
      }
    });
  },

  drawEdge(x1, y1, x2, y2) {
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    const midY = (y1 + y2) / 2;

    const d = `M ${x1} ${y1} 
               C ${x1} ${midY}, 
                 ${x2} ${midY}, 
                 ${x2} ${y2}`;

    path.setAttribute("d", d);
    path.setAttribute(
      "stroke",
      getComputedStyle(document.documentElement).getPropertyValue(
        "--line-color"
      )
    );
    path.setAttribute("stroke-width", "3");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke-linecap", "round");

    this.svg.appendChild(path);
  },

  updateGammaDisplay(value = "?") {
    const display = document.getElementById("gammaDisplay");
    if (display) {
      display.textContent = `γ(S) = ${value}`;
    }
  },
};

// ============================================================================
// ANIMATED EVALUATION MODULE
// ============================================================================
const AnimatedEvaluation = {
  popup: null,
  algebraPanel: null,
  forestResult: null,

  async start() {
    // Disable editing during animation
    this.disableEditing();

    // Clear any previous values
    GraphModel.clearValues();
    Renderer.hideAllNodeValues();

    // Compute forest evaluation
    this.forestResult = GraphModel.evaluateForest();

    if (this.forestResult.isEmpty) {
      GraphApp.showNotification(
        "Forest is empty! Add some roots and nodes first. 🌲"
      );
      this.enableEditing();
      return;
    }

    // Create and show popup
    this.createPopup();

    // Build animation sequence for forest
    const steps = [() => this.animateStep_IntroduceForest()];

    // Add steps for each tree
    this.forestResult.trees.forEach((tree, treeIndex) => {
      steps.push(() => this.animateTree(tree, treeIndex));
    });

    // Final forest sum
    steps.push(() => this.animateStep_FinalForestSum());

    AnimationEngine.onCompleteCallback = () => {
      this.onAnimationComplete();
    };

    await AnimationEngine.runSequence(steps);
  },

  async animateStep_IntroduceForest() {
    // Introduce the forest
    const treeCount = this.forestResult.trees.length;
    const plural = treeCount > 1 ? "trees" : "tree";

    this.updateAlgebraPanel(`
      <div class="algebra-line animate-in">
        <span class="formula-label">🌲 Evaluating Multi-Root Forest</span>
      </div>
      <div class="algebra-line animate-in">
        Forest contains <strong>${treeCount}</strong> ${plural}
      </div>
      <div class="algebra-line animate-in">
        <span class="formula-label">Formula:</span> γ(Forest) = Σ γ(Tree<sub>i</sub>)
      </div>
    `);

    // Highlight all roots
    const roots = GraphModel.getRoots();
    for (const rootId of roots) {
      Renderer.highlightNode(rootId, "highlight-s");
    }

    await AnimationEngine.delay(2000);

    for (const rootId of roots) {
      Renderer.unhighlightNode(rootId, "highlight-s");
    }
  },

  async animateTree(tree, treeIndex) {
    // Step 1: Highlight this tree's root
    this.updateAlgebraPanel(`
      <div class="algebra-line">
        <span class="formula-label">🌲 Forest Evaluation</span>
      </div>
      <div class="algebra-line">
        Forest contains <strong>${this.forestResult.trees.length}</strong> ${
      this.forestResult.trees.length > 1 ? "trees" : "tree"
    }
      </div>
      <div class="algebra-line separator"></div>
      <div class="algebra-line animate-in highlight-current">
        <span class="step-label">Evaluating Tree ${treeIndex + 1}:</span> ${
      tree.rootLabel
    }
      </div>
    `);

    Renderer.dimGraph();
    const allTreeNodes = GraphModel.getSubtreeNodes(tree.rootId);
    allTreeNodes.add(tree.rootId);
    Renderer.highlightSubtree(Array.from(allTreeNodes), "subtree-active");
    Renderer.highlightNode(tree.rootId, "highlight-sprime");

    await AnimationEngine.delay(1500);

    Renderer.unhighlightNode(tree.rootId, "highlight-sprime");

    // Step 2: Show S′ for this root
    this.updateAlgebraPanel(`
      <div class="algebra-line">
        <span class="formula-label">🌲 Tree ${treeIndex + 1}:</span> ${
      tree.rootLabel
    }
      </div>
      <div class="algebra-line">
        γ(${tree.rootLabel}) = γ(${tree.rootLabel}′) + Σ γ(I<sub>S</sub>(child))
      </div>
      <div class="algebra-line animate-in">
        <span class="step-label">γ(${tree.rootLabel}′):</span> ${
      tree.gammaPrime
    } 
        <span class="note">(root in isolation)</span>
      </div>
    `);

    await AnimationEngine.delay(1500);

    // Step 3: Evaluate each subtree
    for (let i = 0; i < tree.subtrees.length; i++) {
      await this.animateSubtree(tree, tree.subtrees[i], i, treeIndex);
    }

    // Step 4: Show tree total
    Renderer.unhighlightSubtree(Array.from(allTreeNodes), "subtree-active");
    Renderer.highlightNode(tree.rootId, "final-highlight");

    const subtreeSum =
      tree.subtrees.length > 0
        ? tree.subtrees.map((st) => st.value).join(" + ")
        : "0";

    this.updateAlgebraPanel(`
      <div class="algebra-line">
        <span class="formula-label">🌲 Tree ${treeIndex + 1}:</span> ${
      tree.rootLabel
    }
      </div>
      <div class="algebra-line">
        γ(${tree.rootLabel}) = ${tree.gammaPrime}${
      tree.subtrees.length > 0 ? " + " + subtreeSum : ""
    }
      </div>
      <div class="algebra-line result animate-in">
        <strong>γ(${tree.rootLabel}) = ${tree.total}</strong> ✓
      </div>
    `);

    Renderer.showNodeValue(tree.rootId, tree.total);

    await AnimationEngine.delay(2000);

    Renderer.unhighlightNode(tree.rootId, "final-highlight");
    Renderer.undimGraph();
  },

  async animateSubtree(tree, subtree, subtreeIndex, treeIndex) {
    // Pulse edge
    Renderer.pulseEdge(tree.rootId, subtree.rootId);
    await AnimationEngine.delay(500);

    // Get all nodes in this subtree
    const subtreeNodes = GraphModel.getSubtreeNodes(subtree.rootId);

    // Highlight subtree
    Renderer.dimGraph();
    Renderer.highlightSubtree(Array.from(subtreeNodes), "node-evaluating");

    this.updateAlgebraPanel(`
      <div class="algebra-line">
        <span class="formula-label">🌲 Tree ${treeIndex + 1}:</span> ${
      tree.rootLabel
    }
      </div>
      <div class="algebra-line">
        <span class="step-label">γ(${tree.rootLabel}′):</span> ${
      tree.gammaPrime
    }
      </div>
      <div class="algebra-line animate-in highlight-current">
        <span class="step-label">Computing:</span> γ(I<sub>S</sub>(${
          subtree.label
        }))...
      </div>
    `);

    await AnimationEngine.delay(800);

    // Evaluate bottom-up
    const evalOrder = GraphModel.getEvaluationOrder(subtree.rootId);
    const memo = new Map();

    for (const nodeId of evalOrder) {
      const node = GraphModel.nodes.get(nodeId);
      if (!node) continue;

      Renderer.highlightNode(nodeId, "node-evaluating");

      const children = Array.from(node.children);
      let value;
      let formula;

      if (children.length === 0) {
        value = 2;
        formula = `${node.label} (leaf) = 2`;
      } else if (children.length === 1) {
        const childValue = memo.get(children[0]) || 2;
        value = childValue + 1;
        formula = `${node.label} = ${childValue} + 1 = ${value}`;
      } else {
        const childValues = children.map((cid) => memo.get(cid) || 2);
        const product = childValues.reduce((a, b) => a * b, 1);
        value = product + 1;
        formula = `${node.label} = (${childValues.join(" × ")}) + 1 = ${value}`;
      }

      memo.set(nodeId, value);
      node.value = value;

      this.showFormulaTooltip(nodeId, formula);

      await AnimationEngine.delay(600);

      Renderer.showNodeValue(nodeId, value);
      Renderer.unhighlightNode(nodeId, "node-evaluating");
      this.hideFormulaTooltip();

      await AnimationEngine.delay(300);
    }

    // Subtree complete
    Renderer.unhighlightSubtree(Array.from(subtreeNodes), "node-evaluating");
    Renderer.undimGraph();

    await AnimationEngine.delay(500);
  },

  async animateStep_FinalForestSum() {
    // Show final forest sum
    Renderer.dimGraph();

    const treeLines = this.forestResult.trees
      .map(
        (tree, i) => `
      <div class="algebra-line">
        <span class="step-label">Tree ${i + 1} (${
          tree.rootLabel
        }):</span> γ = ${tree.total}
      </div>
    `
      )
      .join("");

    const treeValues = this.forestResult.trees.map((t) => t.total).join(" + ");

    this.updateAlgebraPanel(`
      <div class="algebra-line">
        <span class="formula-label">🌲 Final Forest Calculation</span>
      </div>
      <div class="algebra-line separator"></div>
      ${treeLines}
      <div class="algebra-line separator"></div>
      <div class="algebra-line animate-in">
        γ(Forest) = ${treeValues}
      </div>
      <div class="algebra-line result animate-in">
        <strong>γ(Forest) = ${this.forestResult.forestTotal}</strong> 🎉
      </div>
    `);

    // Highlight all roots
    const roots = GraphModel.getRoots();
    for (const rootId of roots) {
      Renderer.highlightNode(rootId, "final-highlight");
    }

    Renderer.updateGammaDisplay(this.forestResult.forestTotal);

    await AnimationEngine.delay(2500);

    for (const rootId of roots) {
      Renderer.unhighlightNode(rootId, "final-highlight");
    }
    Renderer.undimGraph();
  },

  createPopup() {
    // Remove existing popup
    if (this.popup) this.popup.remove();

    this.popup = document.createElement("div");
    this.popup.className = "animation-popup";
    this.popup.innerHTML = `
      <div class="animation-popup-content">
        <div class="animation-header">
          <h2>🎬 Animated Decomposition</h2>
          <div class="animation-controls">
            <button class="control-btn-small" onclick="AnimatedEvaluation.pause()">⏸ Pause</button>
            <button class="control-btn-small" onclick="AnimatedEvaluation.fastForward()">⏩ Skip</button>
            <button class="control-btn-small" onclick="AnimatedEvaluation.close()">✕ Close</button>
          </div>
        </div>
        <div class="animation-body">
          <div class="algebra-panel" id="algebraPanel">
            <div class="algebra-line">Initializing...</div>
          </div>
          <div class="formula-tooltip" id="formulaTooltip" style="display: none;"></div>
        </div>
      </div>
    `;

    document.body.appendChild(this.popup);
    this.algebraPanel = document.getElementById("algebraPanel");

    setTimeout(() => this.popup.classList.add("show"), 10);
  },

  updateAlgebraPanel(html) {
    if (this.algebraPanel) {
      this.algebraPanel.innerHTML = html;
    }
  },

  showFormulaTooltip(nodeId, formula) {
    const tooltip = document.getElementById("formulaTooltip");
    if (tooltip) {
      tooltip.textContent = formula;
      tooltip.style.display = "block";
    }
  },

  hideFormulaTooltip() {
    const tooltip = document.getElementById("formulaTooltip");
    if (tooltip) {
      tooltip.style.display = "none";
    }
  },

  disableEditing() {
    const buttons = document.querySelectorAll(
      ".add-btn, .remove-btn, .link-btn"
    );
    buttons.forEach((btn) => (btn.disabled = true));

    const controls = document.querySelectorAll(".control-btn");
    controls.forEach((btn) => {
      if (!btn.textContent.includes("Calculate")) {
        btn.disabled = true;
      }
    });
  },

  enableEditing() {
    const buttons = document.querySelectorAll(
      ".add-btn, .remove-btn, .link-btn"
    );
    buttons.forEach((btn) => (btn.disabled = false));

    const controls = document.querySelectorAll(".control-btn");
    controls.forEach((btn) => (btn.disabled = false));
  },

  onAnimationComplete() {
    // Add replay button
    if (this.algebraPanel) {
      const replayBtn = document.createElement("button");
      replayBtn.className = "replay-btn";
      replayBtn.textContent = "🔄 Replay Animation";
      replayBtn.onclick = () => {
        AnimationEngine.reset();
        this.start();
      };
      this.algebraPanel.appendChild(replayBtn);
    }

    this.enableEditing();
  },

  pause() {
    if (AnimationEngine.isPaused) {
      AnimationEngine.resume();
      const btn = event.target;
      btn.textContent = "⏸ Pause";
    } else {
      AnimationEngine.pause();
      const btn = event.target;
      btn.textContent = "▶ Resume";
    }
  },

  fastForward() {
    AnimationEngine.fastForward();
  },

  close() {
    if (this.popup) {
      this.popup.classList.remove("show");
      setTimeout(() => {
        if (this.popup) this.popup.remove();
        this.popup = null;
      }, 300);
    }
    AnimationEngine.reset();
    this.enableEditing();
    Renderer.undimGraph();
    Renderer.hideAllNodeValues();
  },
};

// ============================================================================
// INTERACTION MODULE (Controller)
// ============================================================================
const GraphApp = {
  currentTheme: 0,
  isFlipped: false,
  isPointMode: false,
  linkMode: {
    active: false,
    sourceNodeId: null,
  },

  init() {
    GraphModel.init();
    Renderer.init();
    this.setupEventListeners();
    Renderer.renderGraph();
    console.log("Graph & Tree Builder initialized!");
  },

  setupEventListeners() {
    // Window resize
    window.addEventListener("resize", () => {
      setTimeout(() => Renderer.drawAllLines(), 100);
    });

    // Canvas scroll
    const container = document.querySelector(".canvas-container");
    if (container) {
      container.addEventListener("scroll", () => {
        requestAnimationFrame(() => Renderer.drawAllLines());
      });
    }

    // Escape key to cancel link mode
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && this.linkMode.active) {
        this.cancelLinking();
      }
    });

    // Click outside to cancel link mode
    document.addEventListener("click", (e) => {
      if (
        this.linkMode.active &&
        !e.target.closest(".link-btn") &&
        !e.target.closest(".node-content")
      ) {
        this.cancelLinking();
      }
    });
  },

  addChild(button) {
    const nodeElement = button.closest("[data-node-id]");
    if (!nodeElement) return;

    const parentId = parseInt(nodeElement.getAttribute("data-node-id"));

    // Limit children per node
    const parent = GraphModel.nodes.get(parentId);
    if (parent && parent.children.size >= 10) {
      this.showNotification("Maximum 10 children per node! 🌿");
      return;
    }

    // Add node to model
    const newNodeId = GraphModel.addNode(parentId);

    // Re-render
    Renderer.renderGraph();
    this.showNotification(`Added Node ${newNodeId}! ✨`);
  },

  createNewRoot() {
    // Create a new independent root node
    const newRootId = GraphModel.createRoot();

    // Re-render
    Renderer.renderGraph();
    this.showNotification(`Created new root tree! 🌲`);
  },

  removeNode(button) {
    const nodeElement = button.closest("[data-node-id]");
    if (!nodeElement) return;

    const nodeId = parseInt(nodeElement.getAttribute("data-node-id"));

    const result = GraphModel.removeNode(nodeId);

    if (!result.success) {
      this.showNotification(result.error + " 🌳");
      return;
    }

    // Animate removal
    nodeElement.style.animation = "nodeDisappear 0.3s ease-out";

    setTimeout(() => {
      Renderer.renderGraph();
      this.showNotification("Node removed! 🗑️");
    }, 300);
  },

  startLinking(button) {
    const nodeElement = button.closest("[data-node-id]");
    if (!nodeElement) return;

    const nodeId = parseInt(nodeElement.getAttribute("data-node-id"));

    if (!this.linkMode.active) {
      // Start link mode
      this.linkMode.active = true;
      this.linkMode.sourceNodeId = nodeId;

      // Highlight source node
      const nodeContent = nodeElement.querySelector(".node-content");
      if (nodeContent) nodeContent.classList.add("link-source");
      button.classList.add("active");

      this.showNotification(
        "Link mode: Click 🔗 on target node or press Esc to cancel"
      );
    } else {
      // Complete the link
      const targetNodeId = nodeId;
      const result = GraphModel.addEdge(
        this.linkMode.sourceNodeId,
        targetNodeId
      );

      if (!result.success) {
        this.showNotification("❌ " + result.error);
      } else {
        this.showNotification("✅ Nodes linked successfully!");
        Renderer.renderGraph();
      }

      this.cancelLinking();
    }
  },

  cancelLinking() {
    if (this.linkMode.active) {
      // Remove highlights
      const sourceElements = document.querySelectorAll(".link-source");
      sourceElements.forEach((el) => el.classList.remove("link-source"));

      const activeButtons = document.querySelectorAll(".link-btn.active");
      activeButtons.forEach((btn) => btn.classList.remove("active"));

      this.linkMode.active = false;
      this.linkMode.sourceNodeId = null;
    }
  },

  reset() {
    if (confirm("Are you sure you want to reset the graph? 🔄")) {
      GraphModel.init();
      Renderer.renderGraph();
      Renderer.updateGammaDisplay("?");
      this.showNotification("Graph reset! Start building again 🌱");
    }
  },

  calculate() {
    try {
      // Start animated evaluation
      AnimatedEvaluation.start();
    } catch (error) {
      this.showNotification("Error calculating γ(S): " + error.message);
      console.error(error);
      AnimatedEvaluation.enableEditing();
    }
  },

  // Keep old static popup as fallback (can be accessed via Shift+Click or removed)
  showDecompositionPopup_OLD(result) {
    // Remove existing popup
    const existing = document.querySelector(".math-popup");
    if (existing) existing.remove();

    const popup = document.createElement("div");
    popup.className = "math-popup";

    // Build steps HTML
    let stepsHTML = "";
    result.steps.forEach((step, index) => {
      const typeClass = step.type || "";
      stepsHTML += `
        <div class="step ${typeClass}" style="animation-delay: ${
        index * 0.05
      }s">
          ${step.text}
          ${
            step.expansion
              ? `<div class="step-expansion">${step.expansion}</div>`
              : ""
          }
          ${
            step.value !== undefined
              ? `<span class="step-value"> = <strong>${step.value}</strong></span>`
              : ""
          }
        </div>
      `;
    });

    // Build root explanation
    const rootNode = GraphModel.nodes.get(GraphModel.rootId);
    const childrenArray = Array.from(rootNode.children);
    const childLabels = childrenArray
      .map((cid) => {
        const child = GraphModel.nodes.get(cid);
        return child ? child.label : "?";
      })
      .join(", ");

    popup.innerHTML = `
      <div class="math-popup-content">
        <div class="math-header">
          <h2>📊 γ(S) Decomposition</h2>
          <button class="close-popup" onclick="GraphApp.closePopup()">×</button>
        </div>
        <div class="math-body">
          <div class="result-display">
            <div class="result-label">Total γ(S):</div>
            <div class="result-value">${result.total}</div>
          </div>
          
          <div class="formula-explanation">
            <h3>Formula:</h3>
            <div class="formula-box">
              <div>γ(Root) = γ(S′) + Σ γ(I(child))</div>
              <div class="formula-note">where S′ is the root without children</div>
            </div>
          </div>

          <div class="computation-steps">
            <h3>Detailed Computation:</h3>
            ${
              childrenArray.length > 0
                ? `
              <div class="root-breakdown">
                <strong>γ(Root) = 1 (γ(S′))</strong>
                ${childrenArray
                  .map((cid) => {
                    const child = GraphModel.nodes.get(cid);
                    const childGamma = result.steps.find((s) =>
                      s.text.includes(`γ(${child?.label})`)
                    )?.value;
                    return `<div>+ γ(${child?.label}) = ${
                      childGamma || "?"
                    }</div>`;
                  })
                  .join("")}
                <div class="total-line">= <strong>${result.total}</strong></div>
              </div>
            `
                : '<div class="root-breakdown">γ(Root) = 1 (no children)</div>'
            }
            <div class="steps-container">
              ${stepsHTML}
            </div>
          </div>

          <div class="rules-info">
            <h4>γ(S) Definition:</h4>
            <ul>
              <li>🌱 For any node v: <strong>γ(v) = 1 + Σ γ(c)</strong> for all children c</li>
              <li>🍃 Leaf nodes (no children): <strong>γ(leaf) = 1</strong></li>
              <li>🎯 Shared nodes (multiple parents) are computed once (memoization)</li>
              <li>🔁 Prevents exponential recomputation in DAGs</li>
            </ul>
          </div>
        </div>
      </div>
    `;

    document.body.appendChild(popup);

    // Trigger animation
    setTimeout(() => {
      popup.classList.add("show");
    }, 10);
  },

  closePopup() {
    const popup = document.querySelector(".math-popup");
    if (popup) {
      popup.classList.remove("show");
      setTimeout(() => popup.remove(), 300);
    }
  },

  toggleTheme() {
    const body = document.body;

    // Remove all theme classes
    body.classList.remove("dark-theme", "plain-theme");

    // Cycle through themes
    this.currentTheme = (this.currentTheme + 1) % 3;

    const btn = event.target;

    switch (this.currentTheme) {
      case 0: // Purple (default)
        btn.textContent = "🌙 Theme";
        this.showNotification("Purple gradient theme activated! 💜");
        break;
      case 1: // Dark Black
        body.classList.add("dark-theme");
        btn.textContent = "🖤 Theme";
        this.showNotification("Dark black theme activated! 🖤");
        break;
      case 2: // Plain/Default
        body.classList.add("plain-theme");
        btn.textContent = "⚪ Theme";
        this.showNotification("Plain theme activated! 📄");
        break;
    }

    // Redraw lines with new colors
    setTimeout(() => Renderer.drawAllLines(), 50);
  },

  flipTree() {
    const treeContainer = document.getElementById("treeContainer");
    this.isFlipped = !this.isFlipped;

    if (this.isFlipped) {
      treeContainer.classList.add("flipped");
      this.showNotification("Graph flipped upside down! 🔃");
    } else {
      treeContainer.classList.remove("flipped");
      this.showNotification("Graph flipped to normal! 🔃");
    }

    // Redraw lines after flip animation
    setTimeout(() => Renderer.drawAllLines(), 650);
  },

  togglePointMode() {
    const treeContainer = document.getElementById("treeContainer");
    this.isPointMode = !this.isPointMode;

    if (this.isPointMode) {
      treeContainer.classList.add("point-mode");
      this.showNotification("Point mode activated! Nodes as dots ⚫");
    } else {
      treeContainer.classList.remove("point-mode");
      this.showNotification("Normal mode activated! Full nodes 🔵");
    }

    // Redraw lines after transition
    setTimeout(() => Renderer.drawAllLines(), 450);
  },

  showNotification(message) {
    // Remove existing notification
    const existing = document.querySelector(".notification");
    if (existing) existing.remove();

    const notification = document.createElement("div");
    notification.className = "notification";
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 15px 25px;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
      z-index: 1000;
      animation: slideIn 0.3s ease-out;
      font-size: 14px;
      backdrop-filter: blur(10px);
    `;

    document.body.appendChild(notification);

    setTimeout(() => {
      notification.style.animation = "slideOut 0.3s ease-out";
      setTimeout(() => notification.remove(), 300);
    }, 2500);
  },
};

// ============================================================================
// INITIALIZATION
// ============================================================================
window.addEventListener("load", () => {
  GraphApp.init();
});

// Add CSS animations
const style = document.createElement("style");
style.textContent = `
  @keyframes slideIn {
    from { transform: translateX(400px); opacity: 0; }
    to { transform: translateX(0); opacity: 1; }
  }
  
  @keyframes slideOut {
    from { transform: translateX(0); opacity: 1; }
    to { transform: translateX(400px); opacity: 0; }
  }
  
  @keyframes nodeDisappear {
    from { opacity: 1; transform: scale(1); }
    to { opacity: 0; transform: scale(0.5) translateY(-20px); }
  }
  
  @keyframes popupAppear {
    from { opacity: 0; transform: scale(0.7) translateY(50px); }
    to { opacity: 1; transform: scale(1) translateY(0); }
  }
  
  @keyframes stepAppear {
    from { opacity: 0; transform: translateX(-20px); }
    to { opacity: 1; transform: translateX(0); }
  }

  @keyframes pulse {
    0%, 100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(82, 194, 133, 0.7); }
    50% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(82, 194, 133, 0); }
  }
  
  /* Link mode styles */
  .link-source {
    position: relative;
  }
  
  .link-source .node-content {
    animation: pulse 1.5s ease-in-out infinite;
    border: 3px solid #52c285;
  }
  
  .link-btn.active {
    background: #52c285 !important;
    color: white !important;
    transform: scale(1.2);
  }
`;
document.head.appendChild(style);
