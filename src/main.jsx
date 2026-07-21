import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import * as THREE from 'three';
import './styles.css';

const SHAPES = {
  saddle: { label: 'Saddle', icon: '⌁', hint: 'A surface that rises in one direction and falls in the other.' },
  wave: { label: 'Wave', icon: '∿', hint: 'A trigonometric wave whose frequency you control.' },
  cone: { label: 'Double cone', icon: '◇', hint: 'Two cones joined at their shared apex.' },
  torus: { label: 'Torus', icon: '◉', hint: 'A ring shape: a mathematical donut.' },
};

const LESSONS = {
  saddle: {
    title: 'Lesson: the saddle surface', objective: 'Understand how two variables can bend one surface in opposite directions.',
    equation: 'z = x² / a − y² / b', explanation: 'At the centre, the surface curves upward along x and downward along y. This is why it resembles a horse saddle.',
    deepDive: 'The two terms have opposite signs. The positive x term pulls the surface up, while the negative y term pulls it down. Changing a or b changes how quickly each curve bends.',
    question: 'What happens when variable a increases?', options: ['The surface becomes flatter along x.', 'The surface disappears.', 'The surface becomes a sphere.'], answer: 0,
    success: 'Exactly. A larger denominator makes x² / a grow more slowly, so the curve flattens.',
    exercise: { prompt: 'For a = 4, b = 2, x = 2 and y = 2, calculate z.', hint: 'Substitute the values into z = x²/a − y²/b.', answer: -1, solution: 'z = 2²/4 − 2²/2 = 4/4 − 4/2 = 1 − 2 = −1.' }
  },
  wave: {
    title: 'Lesson: trigonometric waves', objective: 'See how sine and cosine create a repeating pattern.',
    equation: 'z = sin(ax) · cos(by)', explanation: 'The sine and cosine functions make the surface rise and fall repeatedly. Variables a and b control how tightly the waves repeat.',
    deepDive: 'Sine changes along the x axis and cosine changes along the y axis. When either function is zero, the height z is zero, which creates a line across the wave.',
    question: 'What happens when a increases?', options: ['The waves repeat more frequently along x.', 'Every wave becomes flat.', 'The model stops rotating.'], answer: 0,
    success: 'Correct. Increasing a increases the frequency of the waves along the x direction.',
    exercise: { prompt: 'For x = 0, what is z, whatever the values of a, b and y?', hint: 'Remember that sin(0) = 0.', answer: 0, solution: 'z = sin(a · 0) · cos(by) = sin(0) · cos(by) = 0.' }
  },
  cone: {
    title: 'Lesson: the double cone', objective: 'Identify how a 3D graph can have two symmetric parts.',
    equation: 'x² + y² = (a² / 16)z²', explanation: 'A double cone has an upper and lower cone that meet at one point. Its circular cross-sections get wider farther from the apex.',
    deepDive: 'The squared z term makes the radius depend on distance from the centre in both directions. Positive and negative z produce the same radius, which creates two symmetric cones.',
    question: 'Where do the two cones meet?', options: ['At one shared apex.', 'Along a square.', 'They never meet.'], answer: 0,
    success: 'Correct. The two identical cones touch at their single shared apex.',
    exercise: { prompt: 'For a = 4 and z = 2, what is the radius of the circular cross-section?', hint: 'Use r² = x² + y² = (a²/16)z², then find r.', answer: 2, solution: 'r² = (4²/16) · 2² = 1 · 4 = 4, so r = 2.' }
  },
  torus: {
    title: 'Lesson: the torus', objective: 'Understand a 3D surface made by rotating a circle around an axis.',
    equation: 'x = (R + r cos v)cos u; z = r sin v', explanation: 'A torus is formed by moving a small circle around a larger circle. The large radius sets the hole; the small radius sets the tube thickness.',
    deepDive: 'The angle u moves around the large ring and v moves around the small tube. In this visual model, r = 0.18b, so b directly controls the tube thickness.',
    question: 'What changes when variable b increases?', options: ['The tube becomes thicker.', 'The torus becomes a cube.', 'The central hole vanishes immediately.'], answer: 0,
    success: 'Correct. In this model, b controls the radius of the tube.',
    exercise: { prompt: 'In this model r = 0.18b. If b = 3, what is the tube radius r?', hint: 'Multiply 0.18 by 3.', answer: 0.54, solution: 'r = 0.18 × 3 = 0.54.' }
  }
};

function detectShape(text) {
  const value = text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (value.includes('tore') || value.includes('torus') || value.includes('donut')) return 'torus';
  if (value.includes('cone')) return 'cone';
  if (value.includes('vague') || value.includes('onde') || value.includes('wave') || value.includes('sinus')) return 'wave';
  if (value.includes('selle') || value.includes('saddle') || value.includes('cheval') || value.includes('parabolo')) return 'saddle';
  return null;
}

function demoTutor(text) {
  const shape = detectShape(text);
  if (shape) return { shape, explanation: `${SHAPES[shape].label} displayed. ${SHAPES[shape].hint}`, nextQuestion: 'What do you notice when you move the sliders?' };
  return { shape: null, explanation: 'I can explore a saddle, wave, double cone, and torus. Try: “show me a donut”!', nextQuestion: 'Which shape would you like to observe?' };
}

function geometryFor(shape, a, b) {
  if (shape === 'torus') return new THREE.TorusGeometry(2.35, Math.max(.18, b * .18), 38, 110);
  if (shape === 'cone') return new THREE.ConeGeometry(Math.max(.35, a), 4.6, 48, 1, true);
  const segments = shape === 'wave' ? 72 : 48;
  const g = new THREE.BufferGeometry();
  const positions = [], indices = [];
  for (let iy = 0; iy <= segments; iy++) for (let ix = 0; ix <= segments; ix++) {
    const x = (ix / segments - .5) * 6;
    const y = (iy / segments - .5) * 6;
    const z = shape === 'wave' ? Math.sin(a * x) * Math.cos(b * y) * .68 : (x*x) / (a * 2.1) - (y*y) / (b * 2.1);
    positions.push(x, z, y);
  }
  for (let iy = 0; iy < segments; iy++) for (let ix = 0; ix < segments; ix++) {
    const p = iy * (segments + 1) + ix;
    indices.push(p, p + 1, p + segments + 1, p + 1, p + segments + 2, p + segments + 1);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices); g.computeVertexNormals(); return g;
}

function Scene({ shape, a, b, wireframe }) {
  const host = useRef(null);
  const model = useRef(null);
  const state = useRef({});
  useEffect(() => {
    const el = host.current;
    const scene = new THREE.Scene(); scene.background = new THREE.Color('#08101f');
    const camera = new THREE.PerspectiveCamera(42, 1, .1, 100); camera.position.set(7.4, 5.4, 8.5);
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false }); renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); el.appendChild(renderer.domElement);
    const group = new THREE.Group(); scene.add(group); model.current = group;
    scene.add(new THREE.HemisphereLight(0xb8dcff, 0x061226, 1.6));
    const key = new THREE.DirectionalLight(0xffffff, 2.4); key.position.set(6, 8, 5); scene.add(key);
    const grid = new THREE.GridHelper(12, 12, 0x31506d, 0x18324e); grid.position.y = -3.15; scene.add(grid);
    const resize = () => { const { width, height } = el.getBoundingClientRect(); renderer.setSize(width, height, false); camera.aspect = width / height; camera.updateProjectionMatrix(); };
    const observer = new ResizeObserver(resize); observer.observe(el); resize();
    let down = false, last = [0, 0], azimuth = .58, elevation = .42;
    const move = e => { if (!down) return; azimuth += (e.clientX-last[0])*.012; elevation = Math.max(-.45, Math.min(1.05, elevation+(e.clientY-last[1])*.012)); last=[e.clientX,e.clientY]; };
    const start = e => { down=true; last=[e.clientX,e.clientY]; }; const stop = () => down=false;
    el.addEventListener('pointerdown', start); window.addEventListener('pointermove', move); window.addEventListener('pointerup', stop);
    let frame; const render = () => { frame=requestAnimationFrame(render); camera.position.set(11*Math.cos(elevation)*Math.cos(azimuth), 11*Math.sin(elevation)+2, 11*Math.cos(elevation)*Math.sin(azimuth)); camera.lookAt(0,0,0); renderer.render(scene,camera); }; render();
    state.current = { scene, renderer, observer, frame, cleanup: () => { observer.disconnect(); cancelAnimationFrame(frame); el.removeEventListener('pointerdown', start); window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', stop); renderer.dispose(); el.replaceChildren(); } };
    return () => state.current.cleanup();
  }, []);
  useEffect(() => {
    if (!model.current) return;
    const group = model.current; while (group.children.length) { const child=group.children.pop(); child.geometry?.dispose(); child.material?.dispose(); }
    const material = new THREE.MeshStandardMaterial({ color: '#52c6ff', roughness: .24, metalness: .12, wireframe, side: THREE.DoubleSide });
    if (shape === 'cone') { const top = new THREE.Mesh(geometryFor(shape,a,b), material); top.position.y=2.3; const bottom = top.clone(); bottom.rotation.x=Math.PI; group.add(top,bottom); }
    else group.add(new THREE.Mesh(geometryFor(shape,a,b), material));
  }, [shape,a,b,wireframe]);
  return <div className="scene" ref={host} aria-label="Interactive 3D visualisation. Drag to rotate the shape." />;
}

function App() {
  const [shape, setShape] = useState('saddle'); const [a, setA] = useState(2); const [b, setB] = useState(2); const [wireframe, setWireframe] = useState(false); const [prompt, setPrompt] = useState(''); const [sending, setSending] = useState(false); const [selectedAnswer, setSelectedAnswer] = useState(null); const [exerciseAnswer, setExerciseAnswer] = useState(''); const [exerciseResult, setExerciseResult] = useState(null);
  const [messages, setMessages] = useState([{ from:'ai', text:'Hi! Describe a shape: “show me a torus”, “a saddle”, or “a wave”.' }]);
  const resetLearning = () => { setSelectedAnswer(null); setExerciseAnswer(''); setExerciseResult(null); };
  const select = key => { setShape(key); resetLearning(); setMessages(m => [...m, {from:'ai', text:`${SHAPES[key].label} displayed. ${SHAPES[key].hint}`}]); };
  const applyTutorResult = result => {
    if (result.shape && SHAPES[result.shape]) { setShape(result.shape); resetLearning(); }
    if (Number.isFinite(result.a) && result.a >= .5 && result.a <= 5) setA(result.a);
    if (Number.isFinite(result.b) && result.b >= .5 && result.b <= 5) setB(result.b);
    setMessages(m => [...m, { from:'ai', text: `${result.explanation} ${result.nextQuestion || ''}` }]);
  };
  const send = async e => {
    e.preventDefault(); const text = prompt.trim(); if (!text || sending) return;
    setMessages(m => [...m, { from:'user', text }]); setPrompt(''); setSending(true);
    try {
      const response = await fetch('/api/tutor', { method:'POST', headers:{ 'Content-Type':'application/json' }, body:JSON.stringify({ prompt:text }) });
      if (!response.ok) throw new Error('Tutor unavailable');
      applyTutorResult(await response.json());
    } catch { applyTutorResult(demoTutor(text)); } finally { setSending(false); }
  };
  return <main><header><div className="brand"><span className="mark">M</span><div><strong>MathDimension</strong><small>Explore mathematics in 3D</small></div></div><span className="badge">Beta · Education</span></header>
    <section className="hero"><div><p className="eyebrow">MANIPULATE. OBSERVE. UNDERSTAND.</p><h1>Math steps off the page.</h1><p className="intro">Visualise surfaces and solids. Change the variables. Learn by touching equations.</p></div><div className="progress">Exploration <b>1 / 4</b><div><i /></div></div></section>
    <section className="workspace"><div className="viewer"><div className="viewer-top"><span className="live"><i/> INTERACTIVE 3D MODEL</span><button onClick={()=>setWireframe(!wireframe)}>{wireframe ? 'Solid view' : 'Wireframe view'}</button></div><Scene shape={shape} a={a} b={b} wireframe={wireframe}/><div className="formula">{shape==='saddle' ? 'z = x² / a − y² / b' : shape==='wave' ? 'z = sin(ax) · cos(by)' : shape==='torus' ? 'x = (R + r cos v)cos u' : 'x² + y² = (a² / 16)z²'}</div><p className="drag">↻ Drag to rotate</p></div>
      <aside className="controls"><h2>Choose a shape</h2><div className="shapes">{Object.entries(SHAPES).map(([key,item])=><button key={key} onClick={()=>select(key)} className={shape===key?'selected':''}><span>{item.icon}</span>{item.label}</button>)}</div><div className="explain"><b>{SHAPES[shape].label}</b><p>{SHAPES[shape].hint}</p></div><label>Variable a <output>{a.toFixed(1)}</output><input type="range" min=".5" max="5" step=".1" value={a} onChange={e=>setA(+e.target.value)}/></label><label>Variable b <output>{b.toFixed(1)}</output><input type="range" min=".5" max="5" step=".1" value={b} onChange={e=>setB(+e.target.value)}/></label></aside></section>
    <section className="learning"><article className="lesson"><p className="eyebrow">GUIDED LESSON</p><h2>{LESSONS[shape].title}</h2><p className="objective"><b>Learning goal:</b> {LESSONS[shape].objective}</p><div className="lesson-equation">{LESSONS[shape].equation}</div><p>{LESSONS[shape].explanation}</p><p>{LESSONS[shape].deepDive}</p><p className="lesson-tip">Try it now: adjust the sliders above and watch the model change.</p></article><article className="quiz"><p className="eyebrow">CHECK YOUR UNDERSTANDING</p><h2>{LESSONS[shape].question}</h2><div className="answers">{LESSONS[shape].options.map((option, index)=><button key={option} onClick={()=>setSelectedAnswer(index)} className={selectedAnswer===index ? (index===LESSONS[shape].answer ? 'correct' : 'incorrect') : ''}>{option}</button>)}</div>{selectedAnswer !== null && <p className={selectedAnswer===LESSONS[shape].answer ? 'feedback good' : 'feedback retry'}>{selectedAnswer===LESSONS[shape].answer ? `✓ ${LESSONS[shape].success}` : 'Not quite. Change the model above, observe it, then try again.'}</p>}</article><article className="practice"><p className="eyebrow">SOLVE THE EQUATION</p><h2>{LESSONS[shape].exercise.prompt}</h2><p className="exercise-hint">Hint: {LESSONS[shape].exercise.hint}</p><div className="answer-form"><input value={exerciseAnswer} onChange={event=>{setExerciseAnswer(event.target.value);setExerciseResult(null)}} inputMode="decimal" placeholder="Your answer"/><button onClick={()=>{const value=exerciseAnswer.trim();setExerciseResult(value !== '' && Math.abs(Number(value.replace(',','.')) - LESSONS[shape].exercise.answer) < .01)}}>Check</button></div>{exerciseResult !== null && <p className={exerciseResult ? 'feedback good' : 'feedback retry'}>{exerciseResult ? `✓ Correct. ${LESSONS[shape].exercise.solution}` : 'Not quite. Re-read the hint and try again.'}</p>}</article></section>
    <section className="challenge"><span>TODAY'S MISSION</span><div><b>Turn the torus into a thin ring</b><p>Choose the torus, then reduce variable b. Watch the tube thickness change.</p></div><button onClick={()=>select('torus')}>Start →</button></section>
    <section className="chat"><div className="chat-head"><div><span>✦</span><b>Mathi, your guide</b></div><small>{sending ? 'Thinking…' : 'Ready to help'}</small></div><div className="messages">{messages.slice(-3).map((m,i)=><p key={i} className={m.from}>{m.text}</p>)}</div><form onSubmit={send}><input value={prompt} onChange={e=>setPrompt(e.target.value)} placeholder="Example: Show a donut with a wider hole…"/><button aria-label="Send" disabled={sending}>{sending ? '…' : '↑'}</button></form><p className="demo-note">Demo mode works without an API key. Add OPENAI_API_KEY to enable GPT‑5.6 Terra.</p></section>
  </main>;
}
createRoot(document.getElementById('root')).render(<App/>);
