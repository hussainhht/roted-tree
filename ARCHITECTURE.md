# 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                        USER INTERFACE                            │
│                         (index.html)                             │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Header: Title | γ(S) Display | Controls                   │ │
│  │  [Calculate] [Reset] [Theme] [Flip] [Points]               │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Canvas: SVG Layer (edges) + DOM Layer (nodes)            │ │
│  │                                                             │ │
│  │    Root                                                     │ │
│  │   /  |  \                                                   │ │
│  │  A   B   C    [+ 🔗 ×] buttons on each node               │ │
│  │     / \                                                     │ │
│  │    D   E                                                    │ │
│  └────────────────────────────────────────────────────────────┘ │
│                                                                   │
│  ┌────────────────────────────────────────────────────────────┐ │
│  │  Instructions & Credits                                     │ │
│  └────────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                     JAVASCRIPT MODULES                           │
│                         (app.js)                                 │
│                                                                   │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  GraphApp (Controller)                                    │  │
│  │  • User interaction handling                              │  │
│  │  • Event listeners                                        │  │
│  │  • Link mode state management                             │  │
│  │  • Theme/flip/point mode toggle                           │  │
│  │  • Notifications                                           │  │
│  └────────────────┬─────────────────────────────────────────┘  │
│                   │                                              │
│       ┌───────────┴───────────┐                                 │
│       ↓                       ↓                                 │
│  ┌─────────────────┐   ┌─────────────────┐                     │
│  │  GraphModel     │   │  Renderer       │                     │
│  │  (Data)         │   │  (View)         │                     │
│  │                 │   │                 │                     │
│  │ • Node storage  │   │ • DOM creation  │                     │
│  │ • Edge mgmt     │   │ • SVG drawing   │                     │
│  │ • Cycle detect  │   │ • Layout update │                     │
│  │ • γ(S) compute  │   │ • Display γ(S)  │                     │
│  │ • Decomposition │   │ • Animation     │                     │
│  └─────────────────┘   └─────────────────┘                     │
│                                                                   │
└─────────────────────────────────────────────────────────────────┘
                              ↓
┌─────────────────────────────────────────────────────────────────┐
│                      STYLING & THEMES                            │
│                        (style.css)                               │
│                                                                   │
│  • CSS Variables (theme colors)                                 │
│  • Node & Button Styles                                         │
│  • Animations (pulse, slide, popup)                             │
│  • Responsive Layout                                             │
│  • Theme Classes (.dark-theme, .plain-theme)                    │
│  • Modal/Popup Styles                                            │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. User Adds Child Node

```
User clicks [+]
    ↓
GraphApp.addChild()
    ↓
GraphModel.addNode()  ← Creates node in data structure
    ↓
Renderer.renderGraph()  ← Updates DOM
    ↓
Renderer.drawAllLines()  ← Draws edges
    ↓
User sees new node with animation
```

### 2. User Links Two Nodes

```
User clicks [🔗] on Node A
    ↓
GraphApp.startLinking()  ← Set linkMode.active = true
    ↓
Node A highlighted (pulsing animation)
    ↓
User clicks [🔗] on Node B
    ↓
GraphApp.startLinking()  ← Detect second click
    ↓
GraphModel.addEdge(A, B)
    ↓
GraphModel.wouldCreateCycle(A, B)?
    ├─ Yes → Show error, cancel
    └─ No → Add edge
           ↓
        Renderer.renderGraph()
           ↓
        New edge visible
```

### 3. User Calculates γ(S)

```
User clicks [Calculate]
    ↓
GraphApp.calculate()
    ↓
GraphModel.getDecomposition()
    ↓
GraphModel.computeGamma()  ← Recursive with memoization
    ↓
Build decomposition steps
    ↓
GraphApp.showDecompositionPopup(result)
    ↓
Renderer.updateGammaDisplay(result.total)
    ↓
User sees:
  • γ(S) = value in header
  • Popup with full breakdown
  • Root decomposition
  • Per-node steps
```

## Data Structure

### GraphModel.nodes (Map)

```javascript
Map {
  0 → {
    id: 0,
    label: "Root",
    parents: Set(),
    children: Set(1, 2, 3)
  },
  1 → {
    id: 1,
    label: "Node 1",
    parents: Set(0),
    children: Set(4, 5)
  },
  2 → {
    id: 2,
    label: "Node 2",
    parents: Set(0),
    children: Set(5)  ← Shared node!
  },
  5 → {
    id: 5,
    label: "Node 5",
    parents: Set(1, 2),  ← Multiple parents!
    children: Set()
  }
}
```

### γ(S) Computation Example

```
Graph:      Root
           /  |  \
          A   B   C
             / \
            D   E

Computation (bottom-up with memoization):
  γ(D) = 1           (leaf)
  γ(E) = 1           (leaf)
  γ(A) = 1           (leaf)
  γ(C) = 1           (leaf)
  γ(B) = 1 + 1 + 1 = 3   (has D and E)
  γ(Root) = 1 + 1 + 3 + 1 = 6  (has A, B, C)

Memoization ensures each node computed only once,
even if referenced by multiple parents!
```

## Component Interaction

```
┌─────────────┐
│   GraphApp  │  (Orchestrator)
└──────┬──────┘
       │
       ├──► manages ───┐
       │               ↓
       │          ┌─────────────┐
       │          │ GraphModel  │  (Truth)
       │          └──────┬──────┘
       │                 │
       │                 │ provides data to
       │                 ↓
       │          ┌─────────────┐
       └────────► │  Renderer   │  (Visualization)
                  └─────────────┘

Events flow:
  UI Event → GraphApp → GraphModel → Renderer → UI Update
```

## File Dependencies

```
index.html
    │
    ├─► app.js (GraphModel, Renderer, GraphApp)
    │
    └─► style.css (all styling)

algo.js (standalone, kept for reference)
```

## Key Design Patterns

### 1. **MVC-like Architecture**

- Model: GraphModel (data & logic)
- View: Renderer (DOM & SVG)
- Controller: GraphApp (user interaction)

### 2. **Observer Pattern**

- User actions → GraphApp methods
- GraphApp → triggers Model changes
- Model changes → trigger View updates

### 3. **Singleton Pattern**

- Each module is a single object
- Shared state within modules
- No class instantiation needed

### 4. **Strategy Pattern**

- Different rendering for tree vs graph
- Multiple theme strategies
- Flexible edge drawing

### 5. **Memoization Pattern**

- γ(S) computation caches results
- Prevents recomputation
- Essential for DAG efficiency

## State Management

```javascript
// GraphApp State
{
  currentTheme: 0,      // 0: purple, 1: dark, 2: plain
  isFlipped: false,     // vertical flip state
  isPointMode: false,   // minimalist view
  linkMode: {
    active: false,      // is linking in progress?
    sourceNodeId: null  // which node was clicked first?
  }
}

// GraphModel State
{
  nodes: Map<id, node>,  // all nodes
  rootId: 0,             // constant
  nodeCounter: 1         // next available ID
}

// Renderer State
{
  container: DOMElement,  // main container
  svg: SVGElement         // edge canvas
}
```

## Error Handling Flow

```
User Action
    ↓
Validation in GraphApp
    ├─ Valid → Continue
    └─ Invalid → Show notification, return
         ↓
GraphModel Operation
    ├─ Success → { success: true }
    └─ Failure → { success: false, error: "message" }
         ↓
GraphApp checks result
    ├─ Success → Update UI
    └─ Failure → Show notification with error
```

---

This architecture provides:
✅ **Separation of concerns**
✅ **Easy to test**
✅ **Easy to extend**
✅ **Clear data flow**
✅ **Maintainable code**
