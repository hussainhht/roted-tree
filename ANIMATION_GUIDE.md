# 🎬 Animated Decomposition Visualizer - Guide

## Overview

The Interactive Graph & Tree Builder now features a **fully animated decomposition visualizer** that brings the mathematical evaluation to life! Watch as your graph is "cut" into pieces and evaluated step-by-step with beautiful animations.

## What's New in This Upgrade

### 🎨 Visual Animation System

When you click **Calculate**, you'll experience:

1. **Step 1: Identify S (the whole graph)**

   - The entire graph is introduced as "S"
   - Formula displayed: γ(S) = γ(S′) + Σ γ(I_S(child))

2. **Step 2: Show S′ (root in isolation)**

   - The graph dims slightly
   - Root node highlighted with orange glow
   - Shows: γ(S′) = 1 (base value)

3. **Step 3: Cut into subtrees**

   - For each child of the root:
     - Edge from root to child **pulses** (showing the "cut")
     - That entire subtree **lights up in blue**
     - Rest of graph dims
     - Subtree evaluates **bottom-up** with animations

4. **Step 4: Evaluate each subtree**

   - Nodes light up **one by one** from leaves to root
   - **Formula tooltip** shows calculation for each node
   - **Value labels** appear next to computed nodes
   - Original rules applied:
     - Leaf → 2
     - Single child → (child + 1)
     - Multiple children → (product + 1)

5. **Step 5: Final assembly**
   - All subtree values summed up
   - Final γ(S) calculated and displayed
   - Root node gets **final green highlight**

### 🎮 Animation Controls

During animation, you have full control:

| Button        | Action                                 |
| ------------- | -------------------------------------- |
| **⏸ Pause**   | Pause animation (becomes ▶ Resume)     |
| **⏩ Skip**   | Fast-forward to final result           |
| **✕ Close**   | Exit animation and return to editing   |
| **🔄 Replay** | Watch animation again (appears at end) |

### 📊 Live Algebra Panel

The popup shows a **synchronized algebra panel** that updates in real-time:

```
Computing: γ(S) = γ(S′) + Σ γ(I_S(child))

γ(S′): 1

Computing: γ(I_S(Node 1))...
  ├─ Node 3 (leaf) = 2
  ├─ Node 4 (leaf) = 2
  └─ Node 1 = (2 × 2) + 1 = 5
γ(I_S(Node 1)): 5 ✓

Computing: γ(I_S(Node 2))...
  └─ Node 2 (leaf) = 2
γ(I_S(Node 2)): 2 ✓

────────────────────
γ(S) = 1 + 5 + 2
γ(S) = 8
```

## The Decomposition Formula

### New Global Formula

Instead of computing the entire graph at once, we use **decomposition**:

**γ(S) = γ(S′) + Σ γ(I_S(child))**

Where:

- **S** = entire rooted graph
- **S′** = root node in isolation (currently set to 1)
- **I_S(child)** = subtree rooted at each direct child of root
- **Σ** = sum over all children

### Original Node Rules (Still Used)

For each node v in a subtree:

- **Leaf** (no children): γ(v) = **2**
- **One child**: γ(v) = **γ(child) + 1**
- **Multiple children**: γ(v) = **(γ(c₁) × γ(c₂) × ... × γ(cₙ)) + 1**

### Why This Matters

1. **Conceptual clarity**: See how complex graphs decompose
2. **Memoization**: Shared nodes computed once, used multiple times
3. **Educational**: Watch the math happen step-by-step
4. **DAG support**: Works perfectly with multiple parents

## Visual Effects Guide

### Node Highlight Colors

| Color               | Meaning                        |
| ------------------- | ------------------------------ |
| 🟢 **Green pulse**  | Graph S (introduction)         |
| 🟠 **Orange pulse** | S′ (root in isolation)         |
| 🔵 **Blue glow**    | Active subtree being evaluated |
| 🟡 **Yellow flash** | Node currently being computed  |
| 🟢 **Green final**  | Final result celebration       |

### Edge Effects

- **Green pulse on edge**: "Cutting" operation
- **Dashed edge** (optional): Conceptual separation
- **Normal edges**: Standard parent-child connections

### Value Labels

- Appear **next to nodes** after computation
- Show **= value** in green bubble
- Persist until animation closes
- Help track intermediate results

## Animation Timing

Default speeds (configurable):

- **Node highlight**: 800ms per node
- **Subtree transition**: 1000ms
- **Formula tooltip**: 400ms fade
- **Edge pulse**: 500ms
- **Final celebration**: 2000ms

**Fast-forward**: Skips all delays, shows final result instantly

## How to Use

### Basic Usage

1. **Build your graph** (add nodes, create links)
2. **Click Calculate** button
3. **Watch the animation** unfold
4. **Read the algebra panel** to understand each step
5. **Replay** as many times as you want

### Advanced Tips

💡 **Pause for study**: Pause at any step to examine the current state

💡 **Skip if familiar**: Use fast-forward when you just need the answer

💡 **Compare structures**: Build different graphs and see how decomposition differs

💡 **Shared subtrees**: Create DAGs with multiple parents to see memoization in action

## Examples to Try

### Example 1: Simple Chain

```
Root → A → B → C
```

- γ(S′) = 1
- γ(I_S(A)) = A contains B→C chain = 2+1=3, then A: 3+1=4
- γ(S) = 1 + 4 = 5

### Example 2: Binary Tree

```
      Root
     /    \
    A      B
   / \    / \
  C   D  E   F
```

- γ(S′) = 1
- γ(I_S(A)) = C(2) × D(2) + 1 = 5, then A: 5 + 1 = 6? (needs children)
- Actually: C=2, D=2, A=(2×2)+1=5
- E=2, F=2, B=(2×2)+1=5
- γ(S) = 1 + 5 + 5 = 11

### Example 3: Diamond DAG

```
    Root
   /    \
  A      B
   \    /
     C
```

- C is shared (has two parents)!
- C computed once, used in both A and B subtrees
- Watch how memoization works

## Technical Details

### Animation Engine

- **Frame-based**: Uses RAF and promises
- **Interruptible**: Can pause/resume/skip
- **Synchronized**: DOM and algebra panel stay in sync
- **Performant**: CSS animations + minimal DOM updates

### Evaluation Algorithm

1. **Topological order**: Bottom-up evaluation
2. **Memoization map**: Cache all computed values
3. **Subtree isolation**: Each child evaluated independently
4. **Final assembly**: Sum all contributions

### Performance

- **Small graphs** (<20 nodes): Smooth, detailed animation
- **Medium graphs** (20-50 nodes): Still fluid
- **Large graphs** (50+ nodes): Consider fast-forward

## Troubleshooting

**Q: Animation too fast/slow?**  
A: Adjust `AnimationEngine.animationSpeed` in console (e.g., `= 0.5` for half speed)

**Q: Popup blocks view of graph?**  
A: Popup is semi-transparent; graph visible behind. Use Pause to examine closely.

**Q: Values don't clear after animation?**  
A: Close popup to reset. Values intentionally persist for reference.

**Q: Can I skip to specific step?**  
A: Not currently, but you can Pause at any point or Replay from start.

**Q: Animation stuck/frozen?**  
A: Close popup and try again. Check browser console for errors.

## Keyboard Shortcuts (Future)

_Coming soon:_

- **Space**: Pause/Resume
- **Esc**: Close popup
- **→**: Next step
- **←**: Previous step
- **Enter**: Fast-forward

## Customization

Want to change γ(S′)?

Edit in `app.js`:

```javascript
gammaBaseForRoot() {
  return 1; // Change to 2, 0, or other value
}
```

## Accessibility

- **High contrast** modes supported
- **Text labels** for all visual cues
- **Keyboard control** (planned)
- **Screen reader** friendly (algebra panel is text)

---

## 🎉 Enjoy the Show!

The animated decomposition turns abstract math into a visual story. Build complex graphs and watch them come to life!

**Pro Tip**: Try creating increasingly complex structures to see how decomposition handles shared subtrees, deep hierarchies, and wide fan-outs!

---

_Animation system designed to make graph evaluation intuitive and engaging_  
_Perfect for education, demonstrations, and deeper understanding_
