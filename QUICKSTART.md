# 🚀 Quick Start Guide - Interactive Graph & Tree Builder

## What's New?

Your Interactive Tree Builder has been transformed into a powerful **Interactive Graph & Tree Builder** with advanced features:

### ✨ New Features

1. **🔗 Link Button** - Create custom edges between any two nodes
2. **📊 γ(S) Display** - Real-time display of computed value in header
3. **🎯 Enhanced Calculation** - New γ(S) = 1 + Σ γ(children) formula
4. **🌐 DAG Support** - Nodes can have multiple parents (directed acyclic graph)
5. **🔒 Cycle Prevention** - Automatic detection prevents invalid connections
6. **📖 Decomposition View** - Detailed breakdown of γ(S) computation

## How to Use the Link Feature

### Creating a Graph Edge

1. **Select Source Node**

   - Click the 🔗 button on the node you want to link FROM
   - The node will pulse with a green border (link mode active)

2. **Select Target Node**

   - Click the 🔗 button on the node you want to link TO
   - The edge will be created automatically
   - Both nodes will return to normal state

3. **Cancel Linking**
   - Press `Esc` key, or
   - Click outside any node

### Important Rules

✅ **Allowed:**

- Linking any node to any other node
- Creating multiple parents for a node
- Building complex DAG structures

❌ **Not Allowed:**

- Creating cycles (A → B → C → A)
- Linking a node to itself
- Duplicate edges between same nodes

## Understanding γ(S)

### The New Formula

For any node v:

```
γ(v) = 1 + Σ γ(c) for all children c
```

**Examples:**

- **Leaf node** (no children): γ = 1
- **One child** with γ = 5: γ = 1 + 5 = 6
- **Three children** with γ = 2, 3, 4: γ = 1 + 2 + 3 + 4 = 10

### Reading the Decomposition

When you click **Calculate**, you'll see:

1. **Total γ(S)** - The final value for the entire graph
2. **Root Breakdown** - Shows: γ(Root) = 1 + γ(child₁) + γ(child₂) + ...
3. **Detailed Steps** - Per-node computation in hierarchical order
4. **Formula Reference** - Quick reminder of the rules

## Quick Tips

💡 **Building Your First Graph**

1. Add 2-3 children to root using **+**
2. Add children to those nodes
3. Use 🔗 to create a connection between two nodes at different levels
4. Click **Calculate** to see γ(S)

💡 **Experimenting**

- Try creating a node with multiple parents
- Compare γ(S) values for different structures
- Use **Reset** to start fresh anytime

💡 **Visualizing**

- Use **Flip** to see the graph upside down
- Try **Point mode** for a minimalist view
- Switch **Themes** for different visual styles

## Error Messages

| Message                                  | Meaning                            |
| ---------------------------------------- | ---------------------------------- |
| "Cannot link node to itself"             | You selected the same node twice   |
| "Edge already exists"                    | That connection is already present |
| "Cannot create edge: would form a cycle" | This would create a circular path  |
| "Cannot remove root node"                | Root must always exist             |
| "Maximum 10 children per node"           | Node limit reached for performance |

## Keyboard Shortcuts

- **Esc** - Cancel link mode
- _More shortcuts coming in future updates_

## Examples to Try

### Example 1: Simple Chain

```
Root → A → B → C
```

γ(S) = 1 + (1 + (1 + 1)) = 4

### Example 2: Binary Tree

```
      Root
     /    \
    A      B
   / \    / \
  C   D  E   F
```

γ(S) = 1 + (1 + 1 + 1) + (1 + 1 + 1) = 8

### Example 3: Diamond (DAG)

```
    Root
   /    \
  A      B
   \    /
     C
```

C has two parents! γ(C) computed once, used twice.

## Troubleshooting

**Problem:** Link button doesn't respond  
**Solution:** Make sure you're not in point mode

**Problem:** Can't see all nodes  
**Solution:** Scroll in the canvas area

**Problem:** Edges look weird  
**Solution:** Try Reset and rebuild, or Flip back and forth

**Problem:** γ(S) shows "?"  
**Solution:** Click Calculate to compute the value

## Advanced Usage

### Building Complex DAGs

1. Start with a tree structure (simple hierarchy)
2. Add cross-links using the 🔗 button
3. Create shared subtrees (nodes with multiple parents)
4. Observe how γ(S) changes with structure

### Performance Notes

- Maximum 10 children per node (UI limit)
- No limit on total nodes (memory dependent)
- SVG rendering updates automatically
- Memoization ensures efficient γ(S) computation

## Need Help?

Check the main README.md for:

- Complete architecture documentation
- Technical details
- File structure
- Future enhancements

---

**Happy Graph Building!** 🌳✨

If you encounter any issues or have suggestions, feel free to extend this application with your own features!
