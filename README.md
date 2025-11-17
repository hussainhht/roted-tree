# � Interactive Graph & Multi-Root Forest Builder

An advanced web application for building and visualizing **multi-root forests** and **directed acyclic graphs (DAGs)** with animated mathematical evaluation γ(Forest).

## 🎯 Features

### 🌲 Multi-Root Forest Construction **NEW!**

- **Multiple roots**: Create unlimited independent root nodes
- **Forest structure**: Each root starts its own tree
- **Tree merging**: Link nodes across different trees to create connected graphs
- **Flexible removal**: Delete any node, including roots (orphaned children become new roots)
- **Dynamic layout**: Trees displayed horizontally with automatic spacing

### Graph Operations

- **Create nodes**: Add child nodes to any existing node
- **Link nodes**: Create custom edges between any two nodes across trees
- **Delete nodes**: Remove any node with automatic edge cleanup
- **Cycle prevention**: Automatic detection prevents cycles across entire forest
- **Multiple parents**: Nodes can have multiple incoming edges (shared subtrees)

### Visualization

- **Horizontal forest layout**: Multiple trees side-by-side
- **Dynamic edge rendering**: SVG-based curved edges that update automatically
- **Visual themes**: Toggle between Purple gradient, Dark mode, and Plain themes
- **Flip orientation**: Mirror the entire forest vertically
- **Point mode**: Minimalist view with nodes as dots

### γ(Forest) Evaluation ✨ **Animated Multi-Tree Visualization!**

The application computes γ(Forest) using **forest-wide decomposition** with stunning animations:

**Forest Formula:**

- **γ(Forest) = Σ γ(Tree_i)** for all trees in the forest
- Each tree evaluated independently using decomposition

**Per-Tree Decomposition Formula:**

- **γ(Tree) = γ(S′) + Σ γ(I_S(child))** where S′ is the root in isolation
- Each **I_S(child)** is a subtree rooted at a direct child of the root

**Node Evaluation Rules:**

- **Leaf** node: γ(v) = **2**
- **One child**: γ(v) = **γ(child) + 1**
- **Multiple children**: γ(v) = **(γ(c₁) × γ(c₂) × ... × γ(cₙ)) + 1**

**🎬 Forest Animation Features:**

- **Forest introduction**: All roots highlighted simultaneously
- **Tree-by-tree evaluation**: Each tree evaluated in sequence with focus dimming
- **Visual "cutting"**: Watch edges pulse as each tree decomposes
- **Bottom-up evaluation**: See nodes light up one-by-one from leaves to root
- **Formula tooltips**: Each node shows its computation formula
- **Live algebra panel**: Real-time breakdown for each tree and forest total
- **Animation controls**: Pause, skip, replay anytime
- **Progressive sum**: Watch forest total build up tree by tree

📖 **See [FOREST_GUIDE.md](FOREST_GUIDE.md) for complete forest mode documentation**  
📖 **See [ANIMATION_GUIDE.md](ANIMATION_GUIDE.md) for animation details**

## 🏗️ Architecture

The application is built with a modular architecture:

### 1. **Data Module (`GraphModel`)**

- Manages forest structure (multiple root nodes and edges)
- Node operations: add, remove, create roots
- Edge operations: add with cycle detection across forest
- Forest evaluation: getRoots(), evaluateForest(), computeTreeDecomposition()
- γ(S) computation with memoization
- Decomposition generation

### 2. **Rendering Module (`Renderer`)**

- DOM manipulation and node rendering
- SVG edge drawing with curved paths
- Dynamic layout updates
- γ(S) display updates

### 3. **Controller Module (`GraphApp`)**

- User interaction handling
- Link mode management
- Theme and view mode toggling
- Notification system
- Event listeners setup

### 4. **Animation Module (`AnimationEngine`)**

- Frame-based animation sequencing
- Pause, resume, and fast-forward controls
- Promise-based timing system
- Speed control for all animations

### 5. **Choreography Module (`AnimatedEvaluation`)**

- 4-step animated decomposition sequence
- Visual graph "cutting" with edge pulses
- Bottom-up subtree evaluation
- Live algebra panel updates
- Formula tooltips for each node
- Interactive controls (pause, skip, replay)

## 🎮 How to Use

### Basic Operations

1. **Create new root**: Click **➕ New Root** button to add independent tree roots
2. **Add a child**: Click the **+** button on any node
3. **Link nodes across trees**:
   - Click the **🔗** button on the source node
   - Click the **🔗** button on the target node (can be in different tree)
   - Press **Esc** to cancel linking
4. **Delete any node**: Click the **×** button (works on roots too!)

### Controls

- **➕ New Root**: Create new independent root node
- **🔢 Calculate**: Compute γ(Forest) and show animated evaluation
- **🔄 Reset**: Clear entire forest (removes all nodes)
- **🌙 Theme**: Cycle through visual themes
- **🔃 Flip**: Flip the entire forest upside down
- **⚫ Points**: Toggle minimalist dot view

### Forest Building

**Creating Multiple Trees:**

1. App starts with one root (Node 0)
2. Click ➕ New Root to add more independent roots
3. Build each tree by adding children
4. Trees are displayed horizontally

**Merging Trees:**

1. Use 🔗 Link mode to connect nodes from different trees
2. When linked, trees merge into a single connected graph
3. Cycle prevention still works across entire forest

### Link Mode

When in link mode:

- Source node's content pulses with green border
- Click on any target node's 🔗 button to complete the link
- Can link across different trees
- Cycle detection prevents invalid connections across entire forest
- Automatic error messages for invalid operations

## 📊 γ(Forest) Decomposition

Click **Calculate** to see the animated forest evaluation:

### Animation Sequence

1. **Forest Introduction**: All roots highlighted, shows total tree count
2. **Formula Display**: γ(Forest) = Σ γ(Tree_i)
3. **Per-Tree Evaluation** (for each tree in sequence):
   - Highlight and focus on current tree
   - Show S′ (root in isolation) with γ(S′) = 1
   - Cut into subtrees: Each child's edge pulses
   - Bottom-up evaluation: Nodes compute one-by-one with formula tooltips
   - Tree total displayed
4. **Final Forest Sum**: All tree values summed, final γ(Forest) shown

### Visual Feedback

- 🟢 **Green pulse**: Highlighting roots or S (the whole graph)
- 🟠 **Orange pulse**: Root S′ in isolation
- 🔵 **Blue glow**: Active subtree being evaluated
- 🟡 **Yellow flash**: Node currently computing
- **Dimming**: Inactive trees fade for focus
- **Value labels**: Green bubbles showing computed values
- **Formula tooltips**: Bottom-center showing node's computation

### Interactive Controls

- **⏸ Pause/▶ Resume**: Stop/continue animation
- **⏩ Skip**: Fast-forward to final forest result
- **✕ Close**: Exit and return to editing
- **🔄 Replay**: Watch entire forest animation again

### Algebra Panel

Live-updating panel shows:

```
🌲 Evaluating Multi-Root Forest
Forest contains 3 trees

🌲 Tree 1: Root
γ(Root) = 1 + (subtree values)
γ(Root) = 5 ✓

🌲 Tree 2: Root2
γ(Root2) = 1 + (subtree values)
γ(Root2) = 8 ✓

🌲 Tree 3: Root3
γ(Root3) = 1 + (subtree values)
γ(Root3) = 3 ✓

────────────────────
γ(Forest) = 5 + 8 + 3
γ(Forest) = 16 🎉
```

```
Computing: γ(S) = γ(S′) + Σ γ(I_S(child))

γ(S′): 1

Computing: γ(I_S(Node 1))...
  ├─ Node 3 (leaf) = 2
  └─ Node 1 = (3 + 1) = 4
γ(I_S(Node 1)): 4 ✓

────────────────────
γ(S) = 1 + 4 + ...
```

## 🎨 Visual Themes

### Purple Gradient (Default)

- Modern gradient background
- Vibrant node colors
- Smooth animations

### Dark Theme

- Dark background
- Muted colors
- Reduced contrast for extended use

### Plain Theme

- Minimalist white background
- Black borders
- HTML-style appearance

## 🔧 Technical Details

### Data Model

```javascript
{
  nodes: Map<nodeId, {
    id: number,
    label: string,
    parents: Set<nodeId>,
    children: Set<nodeId>
  }>
}
```

### Cycle Detection

Uses BFS to check if adding an edge from A → B would create a cycle by checking if there's already a path from B to A.

### γ(S) Algorithm

```javascript
// Decomposition formula
γ(S) = γ(S′) + Σ γ(I_S(child))

// Node evaluation rules
γ(leaf) = 2
γ(single_child) = γ(child) + 1
γ(multi_children) = (γ(c₁) × γ(c₂) × ... × γ(cₙ)) + 1
```

- **Decomposition**: Split graph at root into S′ and child subtrees
- **Bottom-up**: Evaluate leaves first, propagate upward
- **Memoization**: Each node computed once, reused if shared

## 📁 File Structure

```
roted-tree/
├── index.html             # Main HTML structure (forest-enabled)
├── app.js                 # Modular JavaScript (GraphModel with forest support, Renderer, AnimationEngine, AnimatedEvaluation, GraphApp)
├── style.css              # All styles including themes, forest layout, and 10+ animation keyframes
├── algo.js                # Original algorithm (kept for reference)
├── README.md              # This file
├── FOREST_GUIDE.md        # Complete forest mode documentation **NEW!**
└── ANIMATION_GUIDE.md     # Complete animation documentation
```

## 🚀 Getting Started

1. Open `index.html` in a modern web browser
2. Start building your graph by clicking **+** on the root node
3. Create custom connections with the **🔗** button
4. Click **Calculate** to see γ(S) computation

## 🎓 Credits

**Done by students:**

- **Hussain Ali**
- **Nawraa Sayed**

**University of Bahrain** 🎓

## 📝 Notes

- The application runs entirely client-side (no backend required)
- Graph state is not persisted (reloading resets to initial state)
- Maximum 10 children per node for UI performance
- Responsive design for desktop resolutions
- All animations use CSS for smooth performance

## 🔮 Future Enhancements

Possible improvements:

- ~~Animated decomposition visualization~~ ✅ **DONE!**
- ~~Multi-root forest support~~ ✅ **DONE!**
- Keyboard shortcuts (Space=pause, Esc=close, Ctrl+N=new root)
- Tree naming and coloring
- Export/import forest structure (JSON)
- Persistent storage (localStorage)
- Undo/redo functionality
- Custom node labels
- Graph layout algorithms (force-directed, auto-arrange)
- Additional evaluation functions
- Node search/filter capabilities
- Animation speed control in UI
- Side-by-side tree comparison mode

---

**Version**: 4.0 (Multi-Root Forest Builder with Animated Evaluation)  
**Last Updated**: November 2025
