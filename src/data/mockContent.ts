import { Problem, ExplanationSheet } from '@/types/physics';

export const mechanicsProblem: Problem = {
  id: 'mech-001',
  topicId: 'mechanics',
  title: 'Projectile Motion Analysis',
  content: `A ball is thrown from the top of a building at an angle of **30°** above the horizontal with an **initial velocity** of \\(v_0 = 25\\,\\text{m/s}\\).

The building is **45 m** tall. Assuming air resistance is negligible and \\(g = 9.8\\,\\text{m/s}^2\\):

**Find:**
1. The time taken for the ball to reach the ground
2. The horizontal distance traveled
3. The velocity of the ball just before hitting the ground

---

**Given quantities:**
- Initial velocity: \\(v_0 = 25\\,\\text{m/s}\\)
- Launch angle: \\(\\theta = 30°\\)
- Height of building: \\(h = 45\\,\\text{m}\\)
- Acceleration due to gravity: \\(g = 9.8\\,\\text{m/s}^2\\)`,
  difficulty: 'intermediate',
  hasHints: true,
  hints: [
    'Start by resolving the initial velocity into horizontal and vertical components using trigonometry.',
    'For vertical motion, use: $y = v_{0y}t - \\frac{1}{2}gt^2$, remembering the ball starts 45m above ground.',
    'The horizontal velocity remains constant throughout the motion.',
    'Use the Pythagorean theorem to find the final velocity magnitude from its components.'
  ],
  hasDiagram: true,
  diagramPlaceholder: 'Projectile trajectory from building top'
};

export const initialExplanations: ExplanationSheet[] = [];

export const sampleExplanations = {
  initialVelocity: {
    title: 'Initial Velocity in Projectile Motion',
    content: `## Understanding Initial Velocity (\\(v_0\\))

The **initial velocity** is the velocity at which an object begins its motion. In projectile motion, this velocity is typically given as a magnitude and direction.

### Resolving into Components

For projectile motion at an angle \\(\\theta\\):

$$v_{0x} = v_0 \\cos\\theta$$
$$v_{0y} = v_0 \\sin\\theta$$

### For this problem:
- \\(v_{0x} = 25 \\cos(30°) = 25 \\times 0.866 = 21.65\\,\\text{m/s}\\)
- \\(v_{0y} = 25 \\sin(30°) = 25 \\times 0.5 = 12.5\\,\\text{m/s}\\)

### Key Points:
1. The horizontal component \\(v_{0x}\\) **remains constant** throughout the motion (no air resistance)
2. The vertical component \\(v_{0y}\\) **changes** due to gravitational acceleration
3. The components are **independent** of each other`
  },
  kinematicEquations: {
    title: 'Kinematic Equations',
    content: `## The Four Kinematic Equations

These equations describe motion with **constant acceleration**:

### Equation 1: Velocity-Time
$$v = u + at$$

### Equation 2: Displacement-Time
$$s = ut + \\frac{1}{2}at^2$$

### Equation 3: Velocity-Displacement
$$v^2 = u^2 + 2as$$

### Equation 4: Average Velocity
$$s = \\frac{(u + v)}{2} \\times t$$

### Variable Definitions:
- \\(u\\) = initial velocity
- \\(v\\) = final velocity  
- \\(a\\) = acceleration
- \\(s\\) = displacement
- \\(t\\) = time

### When to use each:
| Known | Unknown | Use Equation |
|-------|---------|--------------|
| u, a, t | v | 1 |
| u, a, t | s | 2 |
| u, a, s | v | 3 |
| u, v, t | s | 4 |`
  },
  derivationBasic: {
    title: 'Derivation from First Principles',
    content: `## Deriving \\(v = u + at\\) from Basics

### Starting Point: Definition of Acceleration

Acceleration is the **rate of change of velocity**:

$$a = \\frac{dv}{dt}$$

### Step 1: Rearrange
$$dv = a \\cdot dt$$

### Step 2: Integrate both sides

For constant acceleration \\(a\\):

$$\\int_{u}^{v} dv = \\int_{0}^{t} a \\, dt$$

### Step 3: Evaluate

$$[v]_{u}^{v} = a[t]_{0}^{t}$$

$$v - u = at$$

### Final Result:
$$\\boxed{v = u + at}$$

This is the fundamental equation relating velocity change to acceleration over time.`
  },
  quizMCQ: {
    title: 'Quick Quiz: Projectile Motion',
    content: `## Test Your Understanding

**Question 1:** A ball is thrown horizontally from a cliff. Which statement is TRUE?

- A) Horizontal velocity increases during flight
- B) Vertical velocity remains constant
- C) Horizontal velocity remains constant ✓
- D) The path is a straight line

---

**Question 2:** At the highest point of a projectile's path:

- A) Both velocity components are zero
- B) Only horizontal velocity is zero
- C) Only vertical velocity is zero ✓
- D) Acceleration is zero

---

**Question 3:** Two balls are dropped from the same height. Ball A is dropped vertically, Ball B is thrown horizontally. Which hits the ground first?

- A) Ball A
- B) Ball B  
- C) They hit at the same time ✓
- D) Depends on the horizontal speed

---

**Question 4:** The range of a projectile is maximum when launched at:

- A) 30°
- B) 45° ✓
- C) 60°
- D) 90°`
  }
};

export const actionOptions = [
  { id: 'explain', label: 'Explain This', icon: 'BookOpen' },
  { id: 'basics', label: 'From Basics', icon: 'Layers' },
  { id: 'advanced', label: 'Go Advanced', icon: 'Zap' },
  { id: 'quiz', label: 'Quiz Me', icon: 'HelpCircle' },
  { id: 'hint', label: 'Give Hint', icon: 'Lightbulb' },
];

export const bottomActions = [
  { id: 'next-problem', label: 'Next Problem', icon: 'ArrowRight' },
  { id: 'different-topic', label: 'Different Topic', icon: 'Shuffle' },
  { id: 'show-theory', label: 'Show Theory', icon: 'FileText' },
  { id: 'similar-problem', label: 'Similar Problem', icon: 'Copy' },
];
