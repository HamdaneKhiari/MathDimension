# MathDimension

**MathDimension** is an interactive 3D mathematics learning experience for middle-school students. It turns abstract equations into manipulable objects: students can select a shape, change its variables, rotate it in 3D, and describe what they want to explore in everyday language.

> Hackathon track: **Education** — OpenAI Build Week 2026

## The problem

Mathematics becomes difficult when learners cannot connect an equation to a physical mental model. A hyperbolic paraboloid, a trigonometric wave, or a torus is often introduced as a static drawing or formula. MathDimension lets students see the consequence of changing a variable instantly.

## What the prototype does today

- Renders four interactive 3D mathematical objects in the browser: a saddle surface, a trigonometric wave, a double cone, and a torus (donut).
- Computes geometry locally in real time from the active variables `a` and `b`.
- Lets students rotate each object with pointer or touch drag.
- Offers solid and wireframe views to reveal a shape’s structure.
- Includes a guided lesson, a multiple-choice understanding check, and a solved-equation practice exercise for every supported shape.
- Includes a lightweight French natural-language prototype: prompts containing *tore*, *donut*, *selle*, *onde*, *vague*, or *cône* select the relevant object.
- Adapts its layout for mobile and desktop screens.

## Mathematical models

| Object | Model | Interactive variables |
| --- | --- | --- |
| Saddle surface | `z = x² / a − y² / b` | Curvature in the two directions |
| Wave | `z = sin(ax) · cos(by)` | Frequency along the two axes |
| Double cone | Two cones joined at their apex | Cone radius |
| Torus | A circular tube around a central radius | Tube thickness |

## How to use it

1. Open the site in a modern browser.
2. Choose a shape in **Choose a shape**.
3. Drag directly on the 3D model to rotate it.
4. Move variables `a` and `b` to see the equation update the model in real time.
5. Select **Wireframe mode** to inspect the generated mesh.
6. Type a request such as `Show me a donut`, `Afficher une selle`, or `Montre une onde` in the chat box.
7. Read the guided lesson below the model, answer its understanding check, then solve its numerical equation exercise. Switch shapes to unlock a new lesson and practice problem.

## Run locally

The prototype is a small React and Three.js front end.

```bash
pnpm install
pnpm dev
```

Then open the local address shown by the development server. A current version of Chrome, Edge, Firefox, or Safari is recommended. The project currently loads browser modules from the web, so the first run needs an internet connection.

## Technology

- **React** — application state and responsive user interface
- **Three.js** — client-side geometry generation and WebGL rendering
- **Vite** — local development and production build tooling
- **GPT-5.6 Terra** — secure server-side natural-language understanding and pedagogical explanations when `OPENAI_API_KEY` is configured

## Architecture

The current prototype is deliberately browser-first: each slider updates React state, React rebuilds the selected Three.js geometry, and WebGL renders the new mesh. No server round trip is required for variable changes, keeping interaction immediate.

```text
Student action → React state → Three.js geometry → WebGL canvas
Student prompt → intent parser → selected object + learning prompt
```

## GPT-5.6 tutor endpoint

The project includes a Vercel serverless route at `api/tutor.js`. When `OPENAI_API_KEY` is configured in the deployment environment, it sends the student’s message to GPT-5.6 Terra and requests structured JSON:

```json
{
  "shape": "torus",
  "parameters": { "a": 2.0, "b": 1.2 },
  "explanation": "A torus is formed by rotating a circle around an external axis.",
  "next_question": "What happens when the tube radius increases?"
}
```

The browser validates the returned object and parameter ranges before updating the scene. If the endpoint is not configured or unreachable, the app stays demoable by using its local keyword fallback. API credentials never enter browser code.

## What is still required before submission

- Add `OPENAI_API_KEY` to the production environment and test the GPT-5.6 tutor endpoint.
- Add at least one guided learning activity and a short knowledge check.
- Test the production build on a phone and desktop browser.
- Deploy a public demo URL.
- Create a public GitHub repository with this README and an appropriate license.
- Record a public demo video under three minutes explaining both the student experience and how Codex and GPT-5.6 were used.
- Submit the real `/feedback` Codex Session ID from the session where the main functionality was built.

## Suggested 3-minute demo flow

1. Introduce the learning problem: equations are hard to picture.
2. Ask MathDimension for a torus or select it from the catalogue.
3. Rotate the model, use wireframe mode, and change its parameters.
4. Switch to the saddle and show how `a` and `b` change its curvature.
5. Explain the GPT-5.6 extension: natural-language requests are converted into safe, structured scene instructions and short tutoring prompts.

## Project status

**Prototype in active development.** The 3D exploration experience works locally; GPT-5.6 API integration, testing, deployment, and final submission assets remain to be completed.
