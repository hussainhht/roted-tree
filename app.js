let nodeCounter = 1;
let currentTheme = 2; // 0: purple, 1: dark black, 2: plain (default - white mode)
let isFlipped = true; // Track tree orientation - starts flipped (root at bottom)
let isPointMode = false; // Track point/minimalist mode

// Add a child node to the tree
function addChild(button) {
  const node = button.closest(".node");
  const childrenContainer = node.querySelector(".children");

  // Limit the number of children per node
  if (childrenContainer.children.length >= 10) {
    showNotification("Maximum 10 children per node! 🌿");
    return;
  }

  // Create new node
  const newNode = document.createElement("div");
  newNode.classList.add("node");
  newNode.setAttribute("data-node-id", nodeCounter++);

  newNode.innerHTML = `
    <div class="node-content">
      <span class="node-label">Node ${newNode.getAttribute(
        "data-node-id"
      )}</span>
      <button class="add-btn" onclick="addChild(this)" title="Add child node">+</button>
      <button class="remove-btn" onclick="removeNode(this)" title="Remove node">×</button>
    </div>
    <div class="children"></div>
  `;

  childrenContainer.appendChild(newNode);

  // Trigger animation
  setTimeout(() => {
    newNode.style.opacity = "1";
  }, 10);

  // Update SVG lines
  setTimeout(drawAllLines, 100);
}

// Remove a node from the tree
function removeNode(button) {
  const node = button.closest(".node");

  // Don't allow removing the root node
  if (node.id === "root") {
    showNotification("Cannot remove the root node! 🌳");
    return;
  }

  // Animate removal
  node.style.animation = "nodeDisappear 0.3s ease-out";

  setTimeout(() => {
    node.remove();
    drawAllLines();
  }, 300);
}

// Reset the entire tree
function resetTree() {
  if (confirm("Are you sure you want to reset the tree? 🔄")) {
    const root = document.getElementById("root");
    const childrenContainer = root.querySelector(".children");
    childrenContainer.innerHTML = "";
    nodeCounter = 1;
    drawAllLines();
    showNotification("Tree reset! Start building again 🌱");
  }
}

// Toggle between themes (purple -> dark black -> plain -> purple)
function toggleTheme() {
  const body = document.body;
  const btn = event.target;

  // Remove all theme classes
  body.classList.remove("light-theme", "dark-theme", "plain-theme");

  // Cycle through themes
  currentTheme = (currentTheme + 1) % 3;

  switch (currentTheme) {
    case 0: // Purple (default)
      btn.textContent = "🌙 Theme";
      showNotification("Purple gradient theme activated! 💜");
      break;
    case 1: // Dark Black
      body.classList.add("dark-theme");
      btn.textContent = "🖤 Theme";
      showNotification("Dark black theme activated! 🖤");
      break;
    case 2: // Plain/Default (no CSS style)
      body.classList.add("plain-theme");
      btn.textContent = "⚪ Theme";
      showNotification("Plain theme activated! Like HTML without CSS 📄");
      break;
  }

  // Redraw lines with new colors
  setTimeout(drawAllLines, 50);
}

// Flip tree orientation (top-down <-> bottom-up)
function flipTree() {
  const treeContainer = document.getElementById("treeContainer");
  isFlipped = !isFlipped;

  if (isFlipped) {
    treeContainer.classList.add("flipped");
    showNotification("Tree flipped upside down! 🔃");
  } else {
    treeContainer.classList.remove("flipped");
    showNotification("Tree flipped to normal! 🔃");
  }

  // Redraw lines after flip animation
  setTimeout(drawAllLines, 650);
}

// Toggle point mode (minimalist dots view)
function togglePointMode() {
  const treeContainer = document.getElementById("treeContainer");
  isPointMode = !isPointMode;

  if (isPointMode) {
    treeContainer.classList.add("point-mode");
    showNotification("Point mode activated! Nodes as dots ⚫");
  } else {
    treeContainer.classList.remove("point-mode");
    showNotification("Normal mode activated! Full nodes 🔵");
  }

  // Redraw lines after transition
  setTimeout(drawAllLines, 450);
}

// Calculate tree value using the algorithm
function calculateTreeValue() {
  const treeStructure = buildTreeStructure();
  const result = computeTreeValue(treeStructure, 0);
  showMathematicalSolution(result, treeStructure);
}

// Build tree structure from DOM
function buildTreeStructure() {
  const tree = {};
  const nodes = document.querySelectorAll(".node");

  nodes.forEach((node) => {
    const nodeId = parseInt(node.getAttribute("data-node-id"));
    const childrenContainer = node.querySelector(".children");
    const children = Array.from(childrenContainer.children);

    if (children.length > 0) {
      tree[nodeId] = children.map((child) =>
        parseInt(child.getAttribute("data-node-id"))
      );
    }
  });

  return tree;
}

// Compute tree value (from algo.js)
function computeTreeValue(tree, root) {
  const memo = new Map();
  const visiting = new Set();

  function evalNode(node) {
    if (memo.has(node)) return memo.get(node);
    if (visiting.has(node)) throw new Error(`Cycle detected at node ${node}`);
    visiting.add(node);

    const children = Array.isArray(tree[node]) ? tree[node] : [];

    let value;
    if (children.length === 0) {
      value = 2;
    } else if (children.length === 1) {
      const childVal = evalNode(children[0]);
      value = childVal + 1;
    } else {
      value = 1;
      for (const c of children) {
        value *= evalNode(c);
      }
      value = value + 1;
    }

    memo.set(node, value);
    visiting.delete(node);
    return value;
  }

  return evalNode(root);
}

// Show mathematical solution popup
function showMathematicalSolution(result, treeStructure) {
  // Remove existing popup
  const existing = document.querySelector(".math-popup");
  if (existing) existing.remove();

  const popup = document.createElement("div");
  popup.className = "math-popup";

  // Get computation steps
  const steps = getComputationSteps(treeStructure, 0);

  popup.innerHTML = `
    <div class="math-popup-content">
      <div class="math-header">
        <h2>📊 Tree Computation Result</h2>
        <button class="close-popup" onclick="closeMathPopup()">×</button>
      </div>
      <div class="math-body">
        <div class="result-display">
          <div class="result-label">Final Value:</div>
          <div class="result-value">${result}</div>
        </div>
        <div class="computation-steps">
          <h3>Computation Steps:</h3>
          <div class="steps-container">
            ${steps}
            </div>
          </div>
        </div>
        <div class="rules-info">
          <h4>Rules Applied:</h4>
          <ul>
            <li>🍃 <strong>Leaf nodes</strong> (no children) = 2</li>
            <li>➕ <strong>One child</strong> = child value + 1</li>
            <li>✖️ <strong>Multiple children</strong> = (product of children values) + 1</li>
            <li>🎯 <strong>Final step</strong> = root value + 1</li>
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
}

// Get computation steps as HTML
function getComputationSteps(tree, root) {
  const steps = [];
  const memo = new Map();

  function evalNode(node, depth = 0) {
    if (memo.has(node)) return memo.get(node);

    const children = Array.isArray(tree[node]) ? tree[node] : [];
    const indent = "&nbsp;&nbsp;".repeat(depth);

    let value;
    let stepText;

    if (children.length === 0) {
      value = 2;
      stepText = `${indent}Node ${node}: <span class="leaf">leaf</span> = <strong>2</strong>`;
    } else if (children.length === 1) {
      const childVal = evalNode(children[0], depth + 1);
      value = childVal + 1;
      stepText = `${indent}Node ${node}: <span class="single">${childVal} + 1</span> = <strong>${value}</strong>`;
    } else {
      const childValues = children.map((c) => evalNode(c, depth + 1));
      const product = childValues.join(" × ");
      value = childValues.reduce((a, b) => a * b, 1);
      const productValue = value;
      value = value + 1;
      stepText = `${indent}Node ${node}: <span class="multiple">${product} + 1</span> = <strong>${value}</strong>`;
    }

    steps.push(
      `<div class="step" style="animation-delay: ${
        steps.length * 0.1
      }s">${stepText}</div>`
    );
    memo.set(node, value);
    return value;
  }

  const rootValue = evalNode(root);
  return steps.reverse().join("");
}

// Close math popup
function closeMathPopup() {
  const popup = document.querySelector(".math-popup");
  if (popup) {
    popup.classList.remove("show");
    setTimeout(() => popup.remove(), 300);
  }
}

// Draw SVG lines connecting nodes
function drawAllLines() {
  const svg = document.getElementById("linesCanvas");
  const container = document.querySelector(".canvas-container");

  // Set SVG dimensions
  svg.setAttribute("width", container.scrollWidth);
  svg.setAttribute("height", container.scrollHeight);

  // Clear existing lines
  svg.innerHTML = "";

  // Get all nodes
  const nodes = document.querySelectorAll(".node");

  nodes.forEach((node) => {
    const children = node.querySelector(".children")?.children;
    if (!children || children.length === 0) return;

    const parentContent = node.querySelector(".node-content");
    const parentRect = parentContent.getBoundingClientRect();
    const containerRect = container.getBoundingClientRect();

    const parentX =
      parentRect.left +
      parentRect.width / 2 -
      containerRect.left +
      container.scrollLeft;
    const parentY = parentRect.bottom - containerRect.top + container.scrollTop;

    Array.from(children).forEach((child) => {
      const childContent = child.querySelector(".node-content");
      const childRect = childContent.getBoundingClientRect();

      const childX =
        childRect.left +
        childRect.width / 2 -
        containerRect.left +
        container.scrollLeft;
      const childY = childRect.top - containerRect.top + container.scrollTop;

      // Create curved path
      const path = document.createElementNS(
        "http://www.w3.org/2000/svg",
        "path"
      );
      const midY = (parentY + childY) / 2;

      const d = `M ${parentX} ${parentY} 
                 C ${parentX} ${midY}, 
                   ${childX} ${midY}, 
                   ${childX} ${childY}`;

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

      svg.appendChild(path);
    });
  });
}

// Show notification message
function showNotification(message) {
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
}

// Add CSS animations for notifications
const style = document.createElement("style");
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }
  
  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }
  
  @keyframes nodeDisappear {
    from {
      opacity: 1;
      transform: scale(1);
    }
    to {
      opacity: 0;
      transform: scale(0.5) translateY(-20px);
    }
  }
  
  @keyframes popupAppear {
    from {
      opacity: 0;
      transform: scale(0.7) translateY(50px);
    }
    to {
      opacity: 1;
      transform: scale(1) translateY(0);
    }
  }
  
  @keyframes stepAppear {
    from {
      opacity: 0;
      transform: translateX(-20px);
    }
    to {
      opacity: 1;
      transform: translateX(0);
    }
  }
  
  .math-popup {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background: rgba(0, 0, 0, 0.7);
    backdrop-filter: blur(5px);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 2000;
    opacity: 0;
    transition: opacity 0.3s ease;
  }
  
  .math-popup.show {
    opacity: 1;
  }
  
  .math-popup-content {
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-radius: 20px;
    max-width: 600px;
    width: 90%;
    max-height: 80vh;
    overflow: hidden;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.5);
    animation: popupAppear 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
  }
  
  body.dark-theme .math-popup-content {
    background: linear-gradient(135deg, #1a1a1a 0%, #0a0a0a 100%);
    border: 2px solid #333;
  }
  
  body.light-theme .math-popup-content {
    background: linear-gradient(135deg, #ffffff 0%, #f0f0f0 100%);
    color: #333;
  }
  
  body.plain-theme .math-popup-content {
    background: white;
    color: #000000;
    border: 3px solid #000000;
  }
  
  body.plain-theme .math-popup {
    background: rgba(0, 0, 0, 0.5);
  }
  
  .math-header {
    padding: 25px 30px;
    border-bottom: 2px solid rgba(255, 255, 255, 0.2);
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  
  .math-header h2 {
    margin: 0;
    font-size: 24px;
    color: white;
  }
  
  body.light-theme .math-header h2 {
    color: #333;
  }
  
  body.plain-theme .math-header {
    border-bottom: 2px solid #000000;
  }
  
  body.plain-theme .math-header h2 {
    color: #000000;
  }
  
  .close-popup {
    background: rgba(255, 255, 255, 0.2);
    color: white;
    border: none;
    width: 40px;
    height: 40px;
    border-radius: 50%;
    font-size: 28px;
    cursor: pointer;
    transition: all 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: center;
    line-height: 1;
  }
  
  .close-popup:hover {
    background: rgba(255, 255, 255, 0.3);
    transform: rotate(90deg);
  }
  
  body.plain-theme .close-popup {
    background: white;
    color: #000000;
    border: 2px solid #000000;
  }
  
  body.plain-theme .close-popup:hover {
    background: #f0f0f0;
  }
  
  .math-body {
    padding: 30px;
    overflow-y: auto;
    max-height: calc(80vh - 100px);
    color: white;
  }
  
  body.light-theme .math-body {
    color: #333;
  }
  
  body.plain-theme .math-body {
    color: #000000;
  }
  
  .result-display {
    background: rgba(255, 255, 255, 0.1);
    border: 2px solid rgba(255, 255, 255, 0.3);
    border-radius: 15px;
    padding: 25px;
    text-align: center;
    margin-bottom: 25px;
  }
  
  body.dark-theme .result-display {
    background: rgba(255, 255, 255, 0.05);
    border-color: #444;
  }
  
  body.light-theme .result-display {
    background: rgba(0, 0, 0, 0.05);
    border-color: #ddd;
  }
  
  body.plain-theme .result-display {
    background: white;
    border: 2px solid #000000;
  }
  
  .result-label {
    font-size: 18px;
    margin-bottom: 10px;
    opacity: 0.9;
  }
  
  .result-value {
    font-size: 48px;
    font-weight: bold;
    color: #52c285;
    text-shadow: 0 2px 10px rgba(82, 194, 133, 0.5);
  }
  
  .computation-steps {
    margin-bottom: 25px;
  }
  
  .computation-steps h3 {
    font-size: 18px;
    margin-bottom: 15px;
    color: rgba(255, 255, 255, 0.95);
  }
  
  body.light-theme .computation-steps h3 {
    color: #333;
  }
  
  body.plain-theme .computation-steps h3 {
    color: #000000;
  }
  
  .steps-container {
    background: rgba(0, 0, 0, 0.2);
    border-radius: 10px;
    padding: 20px;
    font-family: 'Courier New', monospace;
  }
  
  
  body.light-theme .steps-container {
    background: rgba(0, 0, 0, 0.05);
  }
  
  body.plain-theme .steps-container {
    background: #f9f9f9;
    border: 1px solid #000000;
  }
  
  .step {
    padding: 8px 0;
    animation: stepAppear 0.5s ease-out forwards;
    opacity: 0;
  }
  
  .step.final-step {
    margin-top: 15px;
    padding-top: 15px;
    border-top: 2px solid rgba(82, 194, 133, 0.5);
    font-size: 16px;
    color: #52c285;
  }
  
  .step .leaf {
    color: #52c285;
    font-weight: 600;
  }
  
  .step .single {
    color: #f39c12;
    font-weight: 600;
  }
  
  .step .multiple {
    color: #e74c3c;
    font-weight: 600;
  }
  
  .step .final {
    color: #52c285;
    font-weight: 600;
  }
  
  .step strong {
    color: #52c285;
    font-size: 18px;
  }
  
  .rules-info {
    background: rgba(255, 255, 255, 0.1);
    border-radius: 10px;
    padding: 20px;
  }
  
  body.dark-theme .rules-info {
    background: rgba(255, 255, 255, 0.05);
  }
  
  body.light-theme .rules-info {
    background: rgba(0, 0, 0, 0.05);
  }
  
  body.plain-theme .rules-info {
    background: #f9f9f9;
    border: 1px solid #000000;
  }
  
  .rules-info h4 {
    margin-top: 0;
    margin-bottom: 15px;
    font-size: 16px;
  }
  
  .rules-info ul {
    list-style: none;
    padding: 0;
    margin: 0;
  }
  
  .rules-info li {
    padding: 8px 0;
    font-size: 14px;
  }
`;
document.head.appendChild(style);

// Redraw lines on window resize
window.addEventListener("resize", () => {
  setTimeout(drawAllLines, 100);
});

// Initial line drawing and theme setup
window.addEventListener("load", () => {
  // Apply default plain (white) theme on load
  document.body.classList.add("plain-theme");
  const themeBtn = document.querySelector(
    '.control-btn[onclick="toggleTheme()"]'
  );
  if (themeBtn) themeBtn.textContent = "⚪ Theme";

  setTimeout(drawAllLines, 100);
});

// Redraw lines on scroll
document.querySelector(".canvas-container")?.addEventListener("scroll", () => {
  requestAnimationFrame(drawAllLines);
});
