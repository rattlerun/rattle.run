import { useEffect, useState } from 'react';
import { arcPath, segmentSpan } from './arc.js';

// Invented projects. Each part is 'passed', 'failed' or 'off'.
const EXAMPLES = [
  { repo: 'example/json-reader', verdict: 'Proved', tone: 'passed', parts: { lexer: 'passed', numbers: 'passed', strings: 'passed', parser: 'passed', cli: 'passed' } },
  { repo: 'example/web-server', verdict: 'Partly proved', tone: 'off', parts: { http: 'passed', router: 'passed', bench: 'off', server: 'passed', logs: 'passed', admin: 'off' } },
  { repo: 'example/voxel-game', verdict: 'Failed', tone: 'failed', parts: { math: 'passed', world: 'passed', physics: 'failed', render: 'passed', app: 'passed' } },
];

const [CX, CY, R] = [424, 186, 106];
const GATE = CX - R;
const CHIP = { width: 150, height: 34, gap: 14 };
const [START, STEP, PULSE, HOLD] = [500, 430, 640, 3000];

/**
 * Works out where everything goes and when it moves, in milliseconds.
 * Segments enter at the gate on the left and travel clockwise, so the first goes furthest and none has to pass another.
 */
function plan({ parts }) {
  const names = Object.keys(parts);
  const slot = 360 / names.length;
  const top = CY - (names.length * (CHIP.height + CHIP.gap) - CHIP.gap) / 2;
  let clock = START;

  const placed = names.map((name, i) => {
    const y = top + i * (CHIP.height + CHIP.gap);
    const middle = y + CHIP.height / 2;
    const turn = (names.length - i - 0.5) * slot;
    const base = { name, state: parts[name], y, turn, thread: `M${CHIP.width} ${middle}C${CHIP.width + 96} ${middle} ${GATE - 76} ${CY} ${GATE} ${CY}` };
    if (base.state === 'off') return base;
    const send = clock;
    clock += STEP;
    const arrive = send + PULSE - 80;
    const slide = 420 + turn * 1.7;
    return { ...base, send, arrive, slide, lock: arrive + slide - 160 };
  });
  const end = Math.max(...placed.map((it) => it.lock ?? 0)) + 420;
  return { placed, top, span: segmentSpan(names.length), end, total: end + HOLD };
}

const ms = (values) => Object.fromEntries(Object.entries(values).map(([key, value]) => [`--${key}`, `${Math.round(value)}ms`]));

function Scene({ example, still, onEnd }) {
  const { placed, top, span, end, total } = plan(example);
  const proved = example.tone === 'passed';
  const goal = placed.filter((it) => it.state === 'passed').length;
  const [locked, setLocked] = useState(0);
  const count = still ? goal : locked;

  return (
    <g className="scene" style={ms({ leave: total - 420, end })} onAnimationEnd={(event) => event.animationName === 'leave' && onEnd()}>
      <text className="repo" x="0" y={top - 18}>{example.repo}</text>

      {placed.map((it) => (
        <g key={it.name} className={`part-${it.state}`} style={it.lock && ms({ send: it.send, lock: it.lock })}>
          <path className="thread" d={it.thread} />
          {it.lock && <path className="trail" d={it.thread} pathLength="100" />}
          {it.lock && <path className="pulse" d={it.thread} pathLength="100" />}
          <rect className="chip" x="0.75" y={it.y} width={CHIP.width} height={CHIP.height} rx="6" />
          <text className="label" x="14" y={it.y + 22}>{it.name}</text>
          {it.state === 'off' && <text className="note" x={CHIP.width - 13} y={it.y + 22}>proofs off</text>}
          {it.state === 'passed' && <path className="mark" pathLength="100" d={`M${CHIP.width - 27} ${it.y + 17.5}l4.5 4.5 8.5-9.5`} />}
          {it.state === 'failed' && <path className="mark" pathLength="100" d={`M${CHIP.width - 25} ${it.y + 12.5}l9 9m0-9l-9 9`} />}
        </g>
      ))}

      {placed.map((it) => (
        <g key={it.name} style={it.lock && ms({ lock: it.lock })}>
          <path className="slot" d={arcPath(CX, CY, R, 180 + it.turn, span)} />
          <path className="dial" d={arcPath(CX, CY, R + 24, 180 + it.turn, span)} pathLength={span} />
          {it.lock && <path className={`dial lit ${it.state}`} d={arcPath(CX, CY, R + 24, 180 + it.turn, span)} pathLength={span} />}
        </g>
      ))}
      {placed.filter((it) => it.lock).map((it) => (
        <g key={it.name} className={`shake-${it.state}`} style={{ ...ms({ arrive: it.arrive, slide: it.slide, lock: it.lock }), '--turn': `${it.turn}deg` }}>
          <path className={`bolt ${it.state}`} d={arcPath(CX, CY, R, 180, span)} onAnimationEnd={(event) => event.animationName === 'slide' && it.state === 'passed' && setLocked((n) => n + 1)} />
        </g>
      ))}

      <circle className="sweep" cx={CX} cy={CY} r={R + 24} pathLength="360" />
      {proved && <circle className="ripple" cx={CX} cy={CY} r={R} />}
      {proved && <circle className="close" cx={CX} cy={CY} r={R} pathLength="100" />}
      {proved && <path className="tick" pathLength="100" d={`M${CX - 30} ${CY + 2}l20 21 40-44`} />}
      <g className={proved ? 'total gone' : 'total'}>
        <text className="count" x={CX} y={CY + 8}>{count}</text>
        <text className="of" x={CX} y={CY + 34}>of {placed.length} proved</text>
      </g>
      <text className={`outcome ${example.tone}`} x={CX} y={CY + R + 62}>{example.verdict}</text>
    </g>
  );
}

const QUERY = '(prefers-reduced-motion: reduce)';

export default function ProofRing() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);
  const [still, setStill] = useState(false);
  // The page arrives with its text in place, but the count only goes up once its code runs. So the animation waits for that.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);

  useEffect(() => {
    const query = matchMedia(QUERY);
    const update = () => setStill(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  // With no motion, show the example that explains the most: some parts proved, and some switched off.
  const shown = still ? 1 : index;
  return (
    <figure className="proof-ring">
      <svg viewBox="-2 0 584 372" className={`${still ? 'still' : ''} ${paused || !ready ? 'paused' : ''}`} role="img" aria-label="Each part of a project travels into a ring and locks in place if its proofs pass. Parts with proofs off leave gaps.">
        <Scene key={shown} example={EXAMPLES[shown]} still={still} onEnd={() => setIndex((i) => (i + 1) % EXAMPLES.length)} />
      </svg>
      {!still && (
        <button type="button" onClick={() => setPaused(!paused)} aria-label={paused ? 'Play animation' : 'Pause animation'}>
          <svg viewBox="0 0 16 16" aria-hidden="true"><path d={paused ? 'M5 3.5v9l7-4.5z' : 'M4.5 3.5h2.5v9H4.5zM9 3.5h2.5v9H9z'} /></svg>
        </button>
      )}
    </figure>
  );
}
