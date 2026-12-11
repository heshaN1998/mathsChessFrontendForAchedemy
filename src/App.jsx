import { useEffect, useState } from 'react'

const courses = [
  { id: 'grade-1-9', number: '01', icon: '∑', title: 'Grade 1–9 Mathematics', description: 'Build a confident foundation in mathematics, one clear idea at a time.', points: ['Grade-appropriate lessons', 'Calculation and concept practice', 'Exercises, revision and individual attention'], tag: 'Strong foundations' },
  { id: 'ol-mathematics', number: '02', icon: '↗', title: 'O/L Mathematics', description: 'Understand the syllabus deeply and approach every exam question with a plan.', points: ['Complete syllabus coverage', 'Past papers and model papers', 'Structured revision and time management'], tag: 'Exam preparation' },
  { id: 'al-combined-mathematics', number: '03', icon: 'π', title: 'A/L Combined Mathematics', description: 'Make sense of advanced concepts and develop the tools to solve challenging problems.', points: ['Pure and Applied Mathematics', 'Tutorials and advanced problem-solving', 'Past papers and structured preparation'], tag: 'Advanced learning' },
]

const navLinks = [
  ['Home', '/'], ['Mathematics', '/mathematics'], ['Chess Coaching', '/chess-coaching'], ['About', '/about'], ['Contact', '/contact'],
]
const mathLinks = [
  ['Grade 1–9 Maths', '/mathematics/grade-1-9'], ['O/L Maths', '/mathematics/ol'], ['A/L Combined Maths', '/mathematics/al-combined'],
]
const reasons = [
  ['01', 'Understand the why', 'Lessons focus on clear concepts that students can use well beyond a single question.'],
  ['02', 'Think independently', 'Guided practice helps learners choose an approach, work it through and check their reasoning.'],
  ['03', 'Grow with confidence', 'A supportive learning environment makes room for questions, practice and steady progress.'],
  ['04', 'Stay curious', 'Mathematics and chess become more rewarding when students can see the ideas behind each move.'],
]

const wrap = 'mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12'
const btn = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-sm px-6 py-3.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5'
const eyebrow = 'text-xs font-bold tracking-[0.18em] text-gold'
const h2 = 'mt-4 font-serif text-4xl leading-tight sm:text-5xl'

function Arrow({ diagonal = false }) { return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span> }

const pieceGlyphs = {
  wk: '♔', wq: '♕', wr: '♖', wb: '♗', wn: '♘', wp: '♙',
  bk: '♚', bq: '♛', br: '♜', bb: '♝', bn: '♞', bp: '♟',
}

function createStartingBoard() {
  const back = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r']
  return [
    back.map(type => ({ type, color: 'b' })),
    Array.from({ length: 8 }, () => ({ type: 'p', color: 'b' })),
    ...Array.from({ length: 4 }, () => Array(8).fill(null)),
    Array.from({ length: 8 }, () => ({ type: 'p', color: 'w' })),
    back.map(type => ({ type, color: 'w' })),
  ]
}

const onBoard = (row, col) => row >= 0 && row < 8 && col >= 0 && col < 8
const opposite = color => color === 'w' ? 'b' : 'w'

function pseudoMoves(board, row, col, attacksOnly = false) {
  const piece = board[row][col]
  if (!piece) return []
  const moves = []
  const add = (r, c) => {
    if (!onBoard(r, c)) return false
    const target = board[r][c]
    if (attacksOnly) {
      moves.push([r, c])
      return !target
    }
    if (!target) { moves.push([r, c]); return true }
    if (target.color !== piece.color && target.type !== 'k') moves.push([r, c])
    return false
  }

  if (piece.type === 'p') {
    const direction = piece.color === 'w' ? -1 : 1
    if (attacksOnly) {
      for (const dc of [-1, 1]) if (onBoard(row + direction, col + dc)) moves.push([row + direction, col + dc])
    } else {
      const one = row + direction
      if (onBoard(one, col) && !board[one][col]) {
        moves.push([one, col])
        const two = row + direction * 2
        if (row === (piece.color === 'w' ? 6 : 1) && !board[two][col]) moves.push([two, col])
      }
      for (const dc of [-1, 1]) {
        const r = row + direction, c = col + dc
        if (onBoard(r, c) && board[r][c] && board[r][c].color !== piece.color && board[r][c].type !== 'k') moves.push([r, c])
      }
    }
    return moves
  }

  if (piece.type === 'n' || piece.type === 'k') {
    const offsets = piece.type === 'n'
      ? [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]]
      : [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
    for (const [dr, dc] of offsets) {
      const r = row + dr, c = col + dc
      if (!onBoard(r, c)) continue
      const target = board[r][c]
      if (attacksOnly || !target || (target.color !== piece.color && target.type !== 'k')) moves.push([r, c])
    }
    return moves
  }

  const directions = piece.type === 'b' ? [[-1, -1], [-1, 1], [1, -1], [1, 1]]
    : piece.type === 'r' ? [[-1, 0], [1, 0], [0, -1], [0, 1]]
      : [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]]
  for (const [dr, dc] of directions) {
    let r = row + dr, c = col + dc
    while (onBoard(r, c)) {
      const keepGoing = add(r, c)
      if (!keepGoing) break
      r += dr
      c += dc
    }
  }
  return moves
}

function isInCheck(board, color) {
  let king = null
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    if (board[row][col]?.type === 'k' && board[row][col]?.color === color) king = [row, col]
  }
  if (!king) return true
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    const piece = board[row][col]
    if (piece && piece.color !== color && pseudoMoves(board, row, col, true).some(([r, c]) => r === king[0] && c === king[1])) return true
  }
  return false
}

function legalMoves(board, row, col) {
  const piece = board[row][col]
  if (!piece) return []
  return pseudoMoves(board, row, col).filter(([toRow, toCol]) => {
    const next = board.map(line => line.slice())
    next[toRow][toCol] = piece
    next[row][col] = null
    return !isInCheck(next, piece.color)
  })
}

function allLegalMoves(board, color) {
  const moves = []
  for (let row = 0; row < 8; row++) for (let col = 0; col < 8; col++) {
    if (board[row][col]?.color === color) moves.push(...legalMoves(board, row, col).map(([r, c]) => ({ from: [row, col], to: [r, c] })))
  }
  return moves
}

function Board({ className = '' }) {
  const [board, setBoard] = useState(createStartingBoard)
  const [turn, setTurn] = useState('w')
  const [selected, setSelected] = useState(null)
  const [status, setStatus] = useState('White to move')
  const [finished, setFinished] = useState(false)
  const destinations = selected ? legalMoves(board, selected[0], selected[1]) : []

  const movePiece = (fromRow, fromCol, toRow, toCol) => {
    if (finished || !legalMoves(board, fromRow, fromCol).some(([r, c]) => r === toRow && c === toCol)) return
    const next = board.map(line => line.slice())
    const piece = next[fromRow][fromCol]
    next[toRow][toCol] = piece.type === 'p' && (toRow === 0 || toRow === 7) ? { type: 'q', color: piece.color } : piece
    next[fromRow][fromCol] = null
    const nextTurn = opposite(turn)
    const options = allLegalMoves(next, nextTurn)
    const check = isInCheck(next, nextTurn)
    setBoard(next)
    setTurn(nextTurn)
    setSelected(null)
    if (options.length === 0) {
      setFinished(true)
      setStatus(check ? `Checkmate. ${turn === 'w' ? 'White' : 'Black'} wins.` : 'Draw by stalemate.')
    } else setStatus(`${nextTurn === 'w' ? 'White' : 'Black'} to move${check ? ' — check' : ''}`)
  }

  const chooseSquare = (row, col) => {
    if (finished) return
    const piece = board[row][col]
    if (selected && destinations.some(([r, c]) => r === row && c === col)) {
      movePiece(selected[0], selected[1], row, col)
      return
    }
    if (piece?.color === turn) setSelected([row, col])
    else setSelected(null)
  }

  const reset = () => {
    setBoard(createStartingBoard())
    setTurn('w')
    setSelected(null)
    setStatus('White to move')
    setFinished(false)
  }

  return <div className="w-full">
    <div role="grid" aria-label="Interactive chessboard" className={`grid aspect-square w-full grid-cols-8 grid-rows-8 overflow-hidden ${className}`}>
      {board.flatMap((line, row) => line.map((piece, col) => {
        const selectedHere = selected?.[0] === row && selected?.[1] === col
        const isTarget = destinations.some(([r, c]) => r === row && c === col)
        const squareName = `${'abcdefgh'[col]}${8 - row}`
        return <button key={squareName} type="button" role="gridcell" aria-label={`${squareName}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type === 'n' ? 'knight' : ({ p: 'pawn', r: 'rook', b: 'bishop', q: 'queen', k: 'king' }[piece.type])}` : ' empty'}${selectedHere ? ', selected' : ''}${isTarget ? ', legal move' : ''}`} aria-selected={selectedHere} className={`relative grid min-h-0 min-w-0 place-items-center text-[clamp(1.4rem,6vw,3.25rem)] leading-none transition-colors ${(row + col) % 2 === 0 ? 'bg-slate-100' : 'bg-[#17375d]'} ${piece?.color === 'w' ? 'text-blue-600' : 'text-slate-500'} ${selectedHere ? 'z-10 ring-4 ring-inset ring-sky-400' : ''} ${isTarget && !piece ? 'cursor-pointer' : ''} ${isTarget && piece ? 'z-[1] ring-4 ring-inset ring-rose-400/80' : ''} focus-visible:z-20`} onClick={() => chooseSquare(row, col)} draggable={Boolean(piece && piece.color === turn && !finished)} onDragStart={event => { if (!piece || piece.color !== turn || finished) { event.preventDefault(); return }; event.dataTransfer.setData('text/plain', `${row},${col}`) }} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const [fromRow, fromCol] = event.dataTransfer.getData('text/plain').split(',').map(Number); movePiece(fromRow, fromCol, row, col) }}>
          {piece && <span className="relative z-[1] drop-shadow-[0_1px_1px_#061a3377]">{pieceGlyphs[`${piece.color}${piece.type}`]}</span>}
          {isTarget && !piece && <span aria-hidden="true" className="absolute size-3 rounded-full bg-blue-500/70 sm:size-4" />}
        </button>
      }))}
    </div>
    <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-300 sm:text-sm">
      <div><p role="status" aria-live="polite" className="font-medium">{status}</p><p className="mt-1 text-[0.65rem] text-slate-400">Select a piece, then choose a highlighted square. Dragging works too.</p></div>
      <button type="button" onClick={reset} className="shrink-0 rounded-full border border-white/20 px-3 py-1.5 font-semibold text-white transition hover:bg-white/10">Reset game</button>
    </div>
  </div>
}
function AppLink({ to, children, className = '', onClick, ...props }) {
  return <a href={to} className={className} onClick={event => {
    onClick?.(event)
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    window.history.pushState({}, '', to)
    window.dispatchEvent(new PopStateEvent('popstate'))
  }} {...props}>{children}</a>
}

function Brand() {
  return <AppLink to="/" className="flex shrink-0 items-center gap-3">
    <span className="grid size-10 place-items-center rounded-xl border border-white/20 bg-white/10 font-serif text-xl text-white shadow-sm">W</span>
    <span className="font-sans text-base font-bold leading-tight text-white sm:text-lg">Heshan<span className="block font-sans text-[9px] tracking-[0.2em] text-sky-200">MATHEMATICS � CHESS</span></span>
  </AppLink>
}
const navIconPaths = {
  '/': ['M3 10.5 12 3l9 7.5', 'M5 9v12h5v-7h4v7h5V9'],
  '/mathematics': ['M4 3h16v18H4z', 'M8 7h8', 'M8 11h2', 'M14 11h2', 'M8 15h2', 'M14 15h2', 'M8 19h8'],
  '/mathematics/grade-1-9': ['M4 4.5A2.5 2.5 0 0 1 6.5 2H20v18H6.5A2.5 2.5 0 0 1 4 17.5z', 'M4 16a2.5 2.5 0 0 1 2.5-2.5H20', 'M8 6h8', 'M8 9h6'],
  '/mathematics/ol': ['M6 2h9l5 5v15H6z', 'M14 2v6h6', 'M9 13h8', 'M9 17h8'],
  '/mathematics/al-combined': ['M19 4H6l7 8-7 8h13'],
  '/chess-coaching': ['M12 3a3 3 0 1 0 0 6 3 3 0 0 0 0-6z', 'M9 9h6l-1 4 3 3v2H7v-2l3-3z', 'M6 21h12'],
  '/about': ['M20 21a8 8 0 0 0-16 0', 'M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z'],
  '/contact': ['M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.8L7.7 9.6a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.8-.6l2.8.5a2 2 0 0 1 1.7 2.7z'],
}

function NavIcon({ to }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0 opacity-80 xl:hidden">{(navIconPaths[to] || []).map((path, index) => <path key={index} d={path} />)}</svg>
}

function Navbar({ path }) {
  const [open, setOpen] = useState(false)
  const [mathOpen, setMathOpen] = useState(false)
  const mathActive = path.startsWith('/mathematics')
  return <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#061a33]/90 text-white shadow-[0_12px_40px_#020b18aa] backdrop-blur-xl">
    <nav aria-label="Main navigation" className={`${wrap} relative flex min-h-[4.5rem] items-center justify-between gap-4 py-3`}>
      <Brand />
      <div id="main-menu" className={`${open ? 'flex' : 'hidden'} absolute right-4 top-[calc(100%+0.75rem)] z-40 w-[min(24rem,calc(100vw-2rem))] flex-col gap-1 rounded-2xl border border-white/15 bg-[#061a33]/95 p-3 text-sm font-medium text-white shadow-2xl backdrop-blur-2xl xl:static xl:flex xl:w-auto xl:flex-row xl:items-center xl:gap-1 xl:rounded-none xl:border-0 xl:bg-transparent xl:p-0 xl:text-xs xl:shadow-none xl:backdrop-blur-none 2xl:text-sm`}>
        <div className="mb-1 flex items-center justify-between px-3 py-2 xl:hidden"><span className="font-semibold tracking-wide">Explore</span><button type="button" aria-label="Close navigation menu" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full text-xl text-white/80 hover:bg-white/10">×</button></div>
        <div className="flex flex-col gap-1 rounded-xl bg-white/[0.06] p-1 xl:flex-row xl:items-center xl:gap-0 xl:bg-transparent xl:p-0">
          {navLinks.map(([label, to]) => to === '/mathematics' ? <div key={to} className="group relative">
            <div className="flex items-center">
              <AppLink to={to} aria-current={mathActive ? 'page' : undefined} className={`flex-1 whitespace-nowrap rounded-lg px-3 py-3 text-left transition-colors hover:bg-white/10 hover:text-sky-200 xl:px-2 xl:py-2.5 2xl:px-3 ${mathActive ? 'bg-white/10 font-semibold text-sky-200 xl:bg-transparent xl:text-sky-300' : 'text-white/85'}`} onClick={() => setOpen(false)}><span className="inline-flex items-center gap-2"><NavIcon to={to} />{label}</span></AppLink>
              <button type="button" className="grid size-10 place-items-center rounded-lg text-white/75 hover:bg-white/10 xl:hidden" aria-label="Show mathematics courses" aria-expanded={mathOpen} onClick={() => setMathOpen(!mathOpen)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4"><path d="m6 9 6 6 6-6" /></svg></button>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="hidden size-4 px-0.5 text-white/60 xl:block"><path d="m6 9 6 6 6-6" /></svg>
            </div>
            <div className={`${mathOpen ? 'flex' : 'hidden'} flex-col gap-1 border-l border-white/15 py-1 pl-3 group-hover:flex group-focus-within:flex xl:absolute xl:left-0 xl:top-full xl:w-64 xl:rounded-xl xl:border xl:border-white/15 xl:bg-[#061a33]/95 xl:p-2 xl:shadow-2xl xl:backdrop-blur-xl`}>
              {mathLinks.map(([courseLabel, coursePath]) => <AppLink key={coursePath} to={coursePath} aria-current={path === coursePath ? 'page' : undefined} onClick={() => { setOpen(false); setMathOpen(false) }} className={`whitespace-nowrap rounded-lg px-4 py-3 text-left transition-colors hover:bg-white/10 hover:text-sky-200 xl:text-sm ${path === coursePath ? 'bg-white/10 font-semibold text-sky-200' : 'text-white/85'}`}>{courseLabel}</AppLink>)}
            </div>
          </div> : <AppLink key={to} to={to} aria-current={path === to ? 'page' : undefined} className={`whitespace-nowrap rounded-lg px-3 py-3 text-left transition-colors hover:bg-white/10 hover:text-sky-200 xl:px-2 xl:py-2.5 2xl:px-3 ${path === to ? 'bg-white/10 font-semibold text-sky-200 xl:bg-transparent xl:text-sky-300' : 'text-white/85'}`} onClick={() => setOpen(false)}><span className="inline-flex items-center gap-2"><NavIcon to={to} />{label}</span></AppLink>)}
        </div>
        <AppLink to="/contact" className="mt-1 rounded-full bg-amber-500 px-4 py-3 text-center text-xs font-bold text-[#061a33] shadow-md transition hover:-translate-y-0.5 hover:bg-amber-400 xl:hidden" onClick={() => setOpen(false)}>Get Started</AppLink>
      </div>
      <AppLink to="/contact" className="hidden shrink-0 whitespace-nowrap rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-[#061a33] shadow-md transition hover:-translate-y-0.5 hover:bg-amber-400 xl:inline-flex">Get Started <span className="ml-2">↗</span></AppLink>
      <button type="button" className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/[0.06] text-white transition hover:bg-white/15 xl:hidden" aria-expanded={open} aria-controls="main-menu" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setOpen(!open)}><span className="text-xl" aria-hidden="true">{open ? '×' : '☰'}</span></button>
    </nav>
  </header>
}
const mathematicsTopics = [
  { title: 'Geometry', kind: 'geometry', slides: [
    ['Shapes and space', 'Explore how shapes relate to one another.'], ['Angles', 'Compare angles and see how they fit together.'], ['Triangles', 'Study sides, corners and triangle properties.'], ['Circles', 'Explore radius, diameter and circular form.'], ['Transformations', 'See how shapes move and change position.'],
  ] },
  { title: 'Graphs', kind: 'graphs', slides: [
    ['Coordinate plane', 'Locate relationships on a pair of axes.'], ['Linear graphs', 'Follow a steady relationship between variables.'], ['Curved graphs', 'See how a changing rule shapes a curve.'], ['Gradient', 'Read the rate of change from a graph.'], ['Intersections', 'Find where two relationships meet.'],
  ] },
  { title: 'Complex numbers', kind: 'complex', slides: [
    ['Real and imaginary parts', 'Separate the two parts of a complex value.'], ['Argand plane', 'Place complex values on a coordinate plane.'], ['Modulus', 'Understand the distance from the origin.'], ['Argument', 'Read the direction of a complex value.'], ['Operations', 'Explore how complex values combine.'],
  ] },
  { title: 'Trigonometry', kind: 'trigonometry', slides: [
    ['Angles and ratios', 'Connect an angle with side relationships.'], ['Unit circle', 'Relate circular position to trigonometric values.'], ['Sine and cosine', 'Compare the changing circular coordinates.'], ['Identities', 'Explore relationships that remain true.'], ['Trig graphs', 'Follow repeating trigonometric patterns.'],
  ] },
  { title: 'Simple harmonic motion', kind: 'oscillation', slides: [
    ['Periodic motion', 'Recognize a motion that repeats in a cycle.'], ['Displacement', 'Track position from an equilibrium point.'], ['Amplitude', 'See the maximum distance from equilibrium.'], ['Frequency', 'Compare how often a cycle repeats.'], ['Phase', 'Understand where an oscillation is in its cycle.'],
  ] },
  { title: 'Centre of gravity', kind: 'balance', slides: [
    ['Mass distribution', 'See how mass is arranged in a body.'], ['Balance point', 'Locate the point where a body balances.'], ['Moments', 'Compare turning effects around a pivot.'], ['Equilibrium', 'Explore balanced forces and turning effects.'], ['Composite bodies', 'Find balance across joined shapes.'],
  ] },
  { title: 'Velocity and motion', kind: 'velocity', slides: [
    ['Displacement', 'Track position as time passes.'], ['Velocity', 'Read how quickly position changes.'], ['Acceleration', 'Follow how velocity changes over time.'], ['Motion graphs', 'Connect motion to its graph.'], ['Relative motion', 'Compare movement from different viewpoints.'],
  ] },
  { title: 'Pulleys', kind: 'pulleys', slides: [
    ['Fixed pulley', 'See how a pulley changes the direction of a force.'], ['Movable pulley', 'Explore how a moving wheel supports a load.'], ['Rope tension', 'Follow tension through a connected rope.'], ['Mechanical advantage', 'Compare effort with the supported load.'], ['Pulley systems', 'Trace force through connected pulleys.'],
  ] },
]

function TopicDiagram({ kind, frame }) {
  const art = {
    geometry: <><path d="M48 118 132 24l94 94H48Z" /><path d="M132 24v94M112 118a20 20 0 0 1 7-15" /></>,
    graphs: <><path d="M38 16v106h204M51 104c32-2 41-15 61-38s38-34 65-29 41 24 58 44" /></>,
    complex: <><path d="M44 72h194M140 126V16M140 72 202 28" /><path d="M140 72h62v-44" strokeDasharray="5 5" /></>,
    trigonometry: <><circle cx="140" cy="72" r="51" /><path d="M140 72h51M140 72 176 36M176 36v36h15" /></>,
    oscillation: <><path d="M36 72h208M47 122V18M48 72c18-55 36-55 54 0s36 55 54 0 36-55 54 0 20 18 31 0" /></>,
    balance: <><path d="m140 48-43 63h86zM58 48h164M84 48l-18 25M196 48l18 25M57 73h19M204 73h19M140 111v14M104 125h72" /><rect x="78" y="27" width="24" height="20" rx="3" /><rect x="188" y="27" width="24" height="20" rx="3" /></>,
    velocity: <><path d="M42 18v104h204M57 107 94 91l38-5 38-39 34-6 28-24" /><path d="M57 107V88M94 91V67M132 86V56M170 47V26" strokeDasharray="4 5" /></>,
    pulleys: <><path d="M140 14v18M84 14h112M140 32a23 23 0 1 0 0 46 23 23 0 0 0 0-46zM117 55H82v51M163 55h36v49" /><path d="M68 106h28l-5 24H73zM185 104h28l-5 26h-18z" /></>,
  }[kind]
  const markers = {
    geometry: [[132, 24], [112, 103], [48, 118], [226, 118], [180, 72]], graphs: [[51, 104], [112, 66], [177, 37], [205, 41], [235, 83]], complex: [[140, 72], [202, 28], [175, 48], [183, 41], [222, 72]], trigonometry: [[191, 72], [176, 36], [140, 21], [176, 108], [89, 72]], oscillation: [[48, 72], [102, 72], [156, 72], [210, 72], [238, 72]], balance: [[140, 48], [140, 111], [84, 48], [196, 48], [140, 125]], velocity: [[57, 107], [94, 91], [132, 86], [170, 47], [228, 25]], pulleys: [[140, 55], [140, 32], [117, 55], [163, 55], [199, 104]],
  }
  const [cx, cy] = markers[kind][frame]
  return <svg aria-hidden="true" viewBox="0 0 280 145" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-24 w-full text-blue-200 transition-all duration-500 sm:h-28">{art}<circle cx={cx} cy={cy} r="9" className="fill-blue-400/25 stroke-sky-300" /></svg>
}
function TopicExperience({ topic, frame }) {
  const lesson = topic.slides[frame]
  const stages = ['VISUAL MODEL', 'CONCEPT SPOTLIGHT', 'CONNECT THE IDEAS', 'GUIDED EXPLORATION', 'PRACTICE WORKSPACE']
  return <div className="grid min-h-40 grid-cols-[1.1fr_.9fr] items-center gap-3 rounded-lg border border-white/10 bg-gradient-to-r from-[#102747] to-[#0b1e3a] p-3 transition-colors duration-500 sm:p-4">
    <div className="min-w-0" aria-live="polite"><p className="text-[0.6rem] font-bold tracking-[0.18em] text-blue-300">{stages[frame]}</p><h3 className="mt-2 font-serif text-lg text-white sm:text-xl">{lesson[0]}</h3><p className="mt-2 text-xs leading-relaxed text-slate-300">{lesson[1]}</p><div className="mt-3 flex gap-1.5" aria-label={`Lesson ${frame + 1} of ${topic.slides.length}`}>{topic.slides.map((_, index) => <span key={index} className={`h-1.5 w-5 rounded-full transition-colors ${index === frame ? 'bg-blue-400' : 'bg-white/20'}`} />)}</div><p className="mt-3 text-[0.65rem] font-medium text-sky-200">{topic.kind === 'velocity' ? ['Mark the starting position', 'Compare position and time', 'Notice the changing rate', 'Read the slope', 'Predict the next position'][frame] : topic.kind === 'pulleys' ? ['Trace the rope path', 'Identify the fixed pulley', 'Follow the supporting strands', 'Compare force and load', 'Check the direction of motion'][frame] : ['Observe the model', 'Identify the key idea', 'Connect related ideas', 'Explain the pattern', 'Try a new example'][frame]}</p></div>
    <div className="min-w-0 rounded-lg border border-white/10 bg-[#071832]/80 p-2"><div className="grid min-h-24 place-items-center"><TopicDiagram kind={topic.kind} frame={frame} /></div><p className="text-center text-[0.58rem] font-semibold text-slate-400">TRY � REVIEW � REFLECT</p></div>
  </div>
}function Hero() {
  const [showMath, setShowMath] = useState(false)
  const [activeTopic, setActiveTopic] = useState(mathematicsTopics[0])
  const [activeSlide, setActiveSlide] = useState(0)
  useEffect(() => {
    if (!showMath) return undefined
    const timer = window.setInterval(() => setActiveSlide(current => (current + 1) % activeTopic.slides.length), 5000)
    return () => window.clearInterval(timer)
  }, [showMath, activeTopic, activeSlide])
  return <section id="home" className="relative isolate overflow-hidden bg-navy-dark text-white">
    <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-1/4 size-96 rounded-full border border-white/10" />
    <div className={`${wrap} grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_.9fr] lg:gap-20 lg:py-24`}>
      <div>
        <p className={eyebrow}>MATHEMATICS & CHESS COACHING</p>
        <h1 className="mt-6 font-serif text-[clamp(2.9rem,8vw,5.6rem)] leading-[1.02] tracking-tight">Learn with clarity.<br /><em className="text-gold">Think beyond.</em></h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">Build knowledge, sharpen your thinking and find confidence in every challenge — in mathematics and chess.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="#mathematics" className={`${btn} bg-amber-500 text-navy-dark hover:brightness-110`}>Explore mathematics <Arrow /></a>
          <a href="#chess" className={`${btn} border border-white/30 hover:border-gold hover:text-gold`}>Discover chess coaching <Arrow /></a>
        </div>
      </div>
      <figure className="mx-auto flex w-full max-w-md flex-col rounded-2xl border border-white/15 bg-white/[0.03] p-3 shadow-2xl sm:p-5">
        <div className="mb-4 flex items-center justify-between px-1">
          <span className="text-[0.62rem] font-semibold tracking-[0.18em] text-slate-300">THINK · PLAN · GROW</span>
          <div role="group" aria-label="Choose home showcase" className="flex rounded-full border border-white/10 bg-black/20 p-1 text-[0.65rem] font-semibold">
            <button type="button" aria-pressed={!showMath} onClick={() => setShowMath(false)} className={`rounded-full px-3 py-1.5 transition ${!showMath ? 'bg-blue-500 text-white' : 'text-slate-300 hover:text-white'}`}>Chess</button>
            <button type="button" aria-pressed={showMath} onClick={() => setShowMath(true)} className={`rounded-full px-3 py-1.5 transition ${showMath ? 'bg-blue-500 text-white' : 'text-slate-300 hover:text-white'}`}>Mathematics</button>
          </div>
        </div>
        {showMath ? <div className="rounded-lg border border-white/10 bg-[#0b1e3a] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-[0.6rem] font-bold tracking-[0.18em] text-blue-300">MATHEMATICS TOPICS</p><h2 className="mt-1 font-serif text-xl text-white sm:text-2xl">Topics to explore</h2></div><span aria-hidden="true" className="grid size-10 place-items-center rounded-lg bg-blue-500/15 font-serif text-2xl text-blue-300">∑</span></div>
          <div className="grid grid-cols-2 gap-2" aria-label="Mathematics topics">
            {mathematicsTopics.map(topic => <button key={topic.kind} type="button" aria-pressed={activeTopic.kind === topic.kind} onClick={() => { setActiveTopic(topic); setActiveSlide(0) }} className={`min-h-11 cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${activeTopic.kind === topic.kind ? 'border-blue-300/60 bg-blue-500/20 text-white' : 'border-white/10 bg-white/[0.045] text-slate-200 hover:border-white/25 hover:bg-white/[0.08]'}`}>{topic.title}</button>)}
          </div>
          <TopicExperience topic={activeTopic} frame={activeSlide} />

        </div> : <><Board className="border-8 border-white/10 shadow-2xl" /><p className="mt-3 text-center text-xs text-slate-300">White to move · Select a piece to begin.</p></>}
        <figcaption className="mt-4 text-center font-serif italic text-slate-300">{showMath ? 'Build a clear idea, then use it with confidence.' : 'Every great move begins with understanding.'}</figcaption>
      </figure>
    </div>
  </section>
}
function Intro({ eyebrow: label, title, copy }) {
  return <div className="max-w-2xl"><p className={eyebrow}>{label}</p><h2 className={`${h2} text-navy`}>{title}</h2><p className="mt-4 leading-relaxed text-slate-600">{copy}</p></div>
}

function Mathematics() {
  return <section id="mathematics" className="bg-[#f6f7f8] py-20 lg:py-28"><div className={wrap}>
    <Intro eyebrow="01 / MATHEMATICS EDUCATION" title="A strong foundation for every next step." copy="From first principles to advanced problem-solving, lessons are shaped around the way each student learns." />
    <div className="mt-12 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
      {courses.map((c, index) => <article key={c.id} id={c.id} className="group flex scroll-mt-28 flex-col rounded-sm border border-slate-200 bg-white p-6 shadow-[0_8px_30px_#102a5608] transition duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-[0_18px_40px_#102a5618] sm:p-8">
        <div className="flex items-center justify-between"><span aria-hidden="true" className="grid size-12 place-items-center bg-soft font-serif text-3xl text-gold">{c.icon}</span><span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-slate-500">{c.tag}</span></div>
        <h3 className="mt-6 font-serif text-2xl leading-snug text-navy">{c.title}</h3>
        <p className="mt-3 leading-relaxed text-slate-600">{c.description}</p>
        <ul className="my-6 space-y-3 border-t border-slate-200 pt-6 text-sm">{c.points.map(p => <li key={p} className="flex gap-3"><span aria-hidden="true" className="text-gold">✓</span>{p}</li>)}</ul>
        <AppLink to={['/mathematics/grade-1-9', '/mathematics/ol', '/mathematics/al-combined'][index]} className="mt-auto text-sm font-bold text-navy hover:text-gold">Learn more <Arrow diagonal /></AppLink>
      </article>)}
    </div>
  </div></section>
}

function Chess() {
  const topics = ['Rules & fundamentals', 'Opening principles', 'Middlegame strategy', 'Endgame technique', 'Tactics & calculation', 'Game analysis']
  return <section id="chess" className="relative overflow-hidden bg-navy py-20 text-white lg:py-28"><div className="absolute inset-y-0 right-0 hidden w-1/3 bg-white/[0.025] lg:block" /><div className={`${wrap} relative grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}>
    <figure className="mx-auto w-full max-w-lg rounded-sm border border-white/10 bg-white/[0.03] p-4 sm:p-6"><Board className="border-4 border-gold/30" /><figcaption className="mt-4 text-center font-serif italic text-slate-300">A game of patience, perspective and possibility.</figcaption></figure>
    <div>
      <p className={eyebrow}>02 / CHESS COACHING</p>
      <h2 className={h2}>Make your <em className="text-gold">next move</em> a thoughtful one.</h2>
      <p className="mt-5 leading-relaxed text-slate-300">Chess is a wonderful way to practise clear thinking. Learn the principles behind the pieces, then build the confidence to make them your own.</p>
      <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">{topics.map((t, i) => <li key={t} className="flex items-center gap-4 border-b border-white/15 py-3 text-sm"><span className="text-xs tracking-widest text-gold">0{i + 1}</span>{t}</li>)}</ul>
      <p className="mt-5 text-sm text-slate-300">For beginners through advanced players, including preparation for competitive play.</p>
      <AppLink to="/contact" className={`${btn} mt-8 bg-amber-500 text-navy-dark hover:brightness-110`}>Ask about chess coaching <Arrow /></AppLink>
    </div>
  </div></section>
}

function WhyChoose() {
  return <section id="why" className="py-20 lg:py-28"><div className={wrap}>
    <Intro eyebrow="THE LEARNING APPROACH" title="Knowledge that stays with you." copy="Good teaching gives students the tools and confidence to keep learning for themselves." />
    <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{reasons.map(([n, title, copy]) => <article key={n} className="border-t border-slate-300 pt-6"><span className="font-serif text-2xl text-gold">{n}</span><h3 className="mt-4 text-lg font-bold text-navy">{title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{copy}</p></article>)}</div>
  </div></section>
}

function Instructor() {
  return <section id="instructor" className="bg-soft py-20 lg:py-28"><div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.4fr]`}>
    <div className="grid min-h-64 place-items-center bg-navy-dark font-serif text-5xl text-white">W.M.H.S.</div>
    <div>
      <p className={eyebrow}>YOUR INSTRUCTOR</p>
      <h2 className={`${h2} break-words text-navy`}>W.M.H.S. Wickramarathana</h2>
      <p className="mt-4 font-semibold">B.Sc. in Physical Science<span className="block font-normal text-slate-600">University of Ruhuna</span></p>
      <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200 text-sm text-slate-700">{["Comprehensive Master's Training in Java Development", 'Former Industrial Systems Engineer', 'Former Software Engineer Intern'].map((x, i) => <li key={x} className="flex gap-4 py-4"><span className="text-xs tracking-widest text-gold">0{i + 1}</span>{x}</li>)}</ul>
      <p className="mt-6 text-slate-600">A background in science, engineering and software shapes a practical, structured approach to teaching.</p>
    </div>
  </div></section>
}

function Steps() {
  const steps = [['Get in touch', 'Call and tell us the grade or chess level.'], ['Talk it through', 'Discuss goals, class times and location.'], ['Start learning', 'Begin with lessons suited to the student.']]
  return <section className="bg-white py-20 text-navy"><div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
    <h2 className="font-serif text-4xl">How to join</h2>
    <ol className="mt-10 grid gap-6 md:grid-cols-3">{steps.map(([t, d], i) => <li key={t} className="rounded-lg border border-slate-200 bg-soft p-6"><span className="grid size-10 place-items-center rounded-full bg-navy font-bold text-gold">{i + 1}</span><h3 className="mt-4 text-lg font-bold">{t}</h3><p className="mt-2 text-slate-600">{d}</p></li>)}</ol>
  </div></section>
}

function Enquiry() {
  const [form, setForm] = useState({ name: '', course: 'Grade 1–9 Mathematics', note: '' })
  const set = key => e => setForm({ ...form, [key]: e.target.value })
  const field = 'mt-1 w-full rounded-md border border-slate-300 bg-white p-3 font-normal'
  const send = e => {
    e.preventDefault()
    window.location.href = `sms:+94715437643?body=${encodeURIComponent(`Name: ${form.name}\nClass: ${form.course}\n${form.note}`)}`
  }
  return <section id="enquiry" className="bg-soft py-20 text-navy"><div className="mx-auto grid w-full max-w-6xl gap-10 px-5 sm:px-8 lg:grid-cols-2">
    <div>
      <h2 className="font-serif text-4xl">Send an enquiry</h2>
      <p className="mt-3 text-slate-600">This opens a text message on your phone, ready to send.</p>
      <h3 className="mt-10 font-serif text-2xl">Common questions</h3>
      {[['Which grades do you teach?', 'Grades 1–9, O/L Mathematics and A/L Combined Mathematics.'], ['Can beginners join chess coaching?', 'Yes. Coaching covers beginners through advanced players.'], ['Where are classes held?', 'The location is still to be confirmed. Please call for details.']].map(([q, a]) => <details key={q} className="border-b border-slate-300 py-4"><summary className="cursor-pointer font-semibold">{q}</summary><p className="mt-2 text-slate-600">{a}</p></details>)}
    </div>
    <form onSubmit={send} className="space-y-4 rounded-lg bg-white p-6 font-semibold shadow-lg">
      <label className="block">Student name<input required value={form.name} onChange={set('name')} className={field} /></label>
      <label className="block">Class<select value={form.course} onChange={set('course')} className={field}>{[...courses.map(c => c.title), 'Chess Coaching'].map(o => <option key={o}>{o}</option>)}</select></label>
      <label className="block">Message<textarea rows="4" value={form.note} onChange={set('note')} className={field} /></label>
      <button className="w-full rounded-md bg-navy p-4 font-bold text-white hover:bg-navy-dark">Open message</button>
    </form>
  </div></section>
}

function Contact() {
  return <section id="contact" className="relative isolate overflow-hidden bg-[#f5f7fa] py-20 text-navy lg:py-28">
    <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-0 size-[30rem] rounded-full border border-white/30" />
    <div className={`${wrap} relative`}>
      <div className="mb-10 max-w-2xl lg:mb-14">
        <p className="text-xs font-bold tracking-[0.2em] text-navy/70">CONTACT / ENQUIRIES</p>
        <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">Let’s plan your next step.</h2>
        <p className="mt-4 max-w-xl text-base leading-7 text-navy/75 sm:text-lg">Ask about mathematics classes or chess coaching. Call directly and we can help you find the right place to start.</p>
      </div>
      <div className="grid items-stretch gap-5 lg:grid-cols-[1.05fr_.95fr] lg:gap-7">
        <div className="rounded-2xl bg-navy-dark p-6 text-white shadow-[0_24px_60px_#00143330] sm:p-9 lg:p-11">
          <div className="flex items-center justify-between gap-4">
            <div><p className="text-xs font-bold tracking-[0.2em] text-sky-300">CALL OR MESSAGE</p><h3 className="mt-3 font-serif text-2xl sm:text-3xl">Talk about classes</h3></div>
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10 text-xl text-sky-300">↗</span>
          </div>
          <p className="mt-3 max-w-md leading-7 text-slate-300">Choose either number to call. Both are available for class enquiries.</p>
          <div className="mt-7 grid gap-3 sm:grid-cols-2">
            { [['+94715437643', '071 543 7643'], ['+94772487643', '077 248 7643']].map(([tel, label], index) => <a key={tel} href={`tel:${tel}`} className="group rounded-xl border border-white/15 bg-white/[0.04] p-5 transition hover:-translate-y-1 hover:border-sky-300/70 hover:bg-white/[0.08]">
              <span className="block text-[0.65rem] font-bold tracking-[0.18em] text-sky-300">PHONE 0{index + 1}</span><span className="mt-3 block font-serif text-xl sm:text-2xl">{label}</span><span className="mt-4 inline-flex items-center gap-2 text-xs font-bold tracking-widest text-slate-300 group-hover:text-white">CALL NOW <Arrow diagonal /></span>
            </a>)}
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-2xl border border-navy/10 bg-white/75 p-6 shadow-[0_18px_50px_#00296612] backdrop-blur sm:p-9 lg:p-11">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-navy/60">CLASS INFORMATION</p>
            <div className="mt-6 flex gap-4 border-b border-navy/10 pb-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-100 text-lg text-navy">⌖</span>
              <div><h3 className="font-serif text-2xl">Location</h3><p className="mt-2 leading-7 text-slate-600">Teaching location is being confirmed. Call for the latest details.</p></div>
            </div>
            <div className="flex gap-4 py-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-100 text-lg text-navy">✦</span>
              <div><h3 className="font-serif text-2xl">Mathematics & chess</h3><p className="mt-2 leading-7 text-slate-600">Supportive learning for students and families, from school mathematics to chess coaching.</p></div>
            </div>
          </div>
          <a href="tel:+94715437643" className="mt-5 inline-flex min-h-12 items-center justify-center gap-3 self-start rounded-full bg-navy px-6 py-3 text-sm font-semibold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-navy-dark">Call to enquire <Arrow diagonal /></a>
        </div>
      </div>
    </div>
  </section>
}
function Footer() {
  return <footer className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-[#061a33]/95 py-2.5 text-xs text-slate-300 shadow-[0_-12px_40px_#020b1880] backdrop-blur-xl"><div className={`${wrap} flex min-h-10 items-center justify-between gap-4 text-white`}>
    <Brand /><p className="hidden sm:block">© {new Date().getFullYear()} W.M.H.S. Wickramarathana</p>
  </div></footer>
}

function PageIntro({ eyebrow: label, title, copy }) {
  return <section className="bg-[#f5f7fa] py-16 sm:py-20"><div className={wrap}><p className="text-xs font-bold tracking-[0.18em] text-blue-600">{label}</p><h1 className="mt-4 max-w-4xl font-serif text-4xl leading-tight text-navy sm:text-5xl lg:text-6xl">{title}</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{copy}</p></div></section>
}

function MathematicsPage() {
  const routes = ['/mathematics/grade-1-9', '/mathematics/ol', '/mathematics/al-combined']
  const audiences = ['School students in Grades 1–9', 'G.C.E. Ordinary Level students', 'G.C.E. Advanced Level students']
  return <><PageIntro eyebrow="MATHEMATICS EDUCATION" title="Build understanding that lasts." copy="Explore mathematics learning for each stage, from strong foundations through advanced problem-solving." /><section className="bg-white py-16 lg:py-24"><div className={`${wrap} grid gap-6 md:grid-cols-2 xl:grid-cols-3`}>{courses.map((course, index) => <article key={course.id} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-7 shadow-sm transition hover:-translate-y-1 hover:shadow-xl"><span className="grid size-12 place-items-center rounded-xl bg-blue-50 font-serif text-2xl text-blue-700">{['∑', 'x²', 'π'][index]}</span><p className="mt-6 text-xs font-bold uppercase tracking-wider text-blue-700">{audiences[index]}</p><h2 className="mt-3 font-serif text-2xl text-navy">{course.title}</h2><p className="mt-3 leading-7 text-slate-600">{course.description}</p><ul className="my-6 space-y-2 border-t border-slate-100 pt-5 text-sm text-slate-600">{course.points.map(point => <li key={point}>• {point}</li>)}</ul><AppLink to={routes[index]} className="mt-auto inline-flex items-center gap-2 font-semibold text-blue-700 hover:text-blue-900">Learn more <Arrow diagonal /></AppLink></article>)}</div></section><Contact /></>
}

const courseDetails = {
  '/mathematics/grade-1-9': { label: 'GRADES 1–9', title: 'Strong foundations for confident learners.', intro: 'Supportive mathematics learning for Sri Lankan school students in Grades 1–9, built around clear explanations and steady practice.', features: ['Build mathematical foundations and understand basic concepts', 'Develop accurate calculation skills and logical thinking', 'Practise problem-solving and practical mathematics', 'Make room for individual attention, practice and revision'], approach: 'Lessons connect new ideas to what students already know. Guided examples, practice and revision help each learner grow at a comfortable pace.' },
  '/mathematics/ol': { label: 'G.C.E. ORDINARY LEVEL', title: 'Understand the method. Be ready for the exam.', intro: 'Syllabus-based O/L Mathematics learning with a clear focus on concepts, problem-solving and thoughtful examination preparation.', features: ['Understand mathematical concepts before memorising procedures', 'Practise syllabus-based questions and past papers', 'Discuss model papers and learn from worked solutions', 'Build revision habits, time management and exam confidence'], approach: 'Learning moves between clear concept explanations, guided question practice and independent attempts so students can apply methods flexibly.' },
  '/mathematics/al-combined': { label: 'G.C.E. ADVANCED LEVEL', title: 'Make advanced mathematics clearer.', intro: 'Structured Combined Mathematics learning that develops conceptual understanding and confidence with challenging problems.', features: ['Study Pure Mathematics and Applied Mathematics', 'Build conceptual understanding through worked examples', 'Develop advanced problem-solving methods', 'Use structured tutorials, past papers and revision for exam preparation'], approach: 'Complex ideas are broken into connected steps, then reinforced through tutorials and carefully chosen problems.' },
}

function CoursePage({ course }) {
  return <><PageIntro eyebrow={course.label} title={course.title} copy={course.intro} /><section className="bg-white py-16 lg:py-24"><div className={`${wrap} grid gap-12 lg:grid-cols-[1fr_.8fr]`}><div><h2 className="font-serif text-3xl text-navy">What you’ll work on</h2><ul className="mt-7 space-y-4">{course.features.map((feature, index) => <li key={feature} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-50 text-sm font-bold text-blue-700">0{index + 1}</span><span className="pt-1 leading-7 text-slate-700">{feature}</span></li>)}</ul></div><aside className="h-fit rounded-2xl bg-[#f5f7fa] p-7 sm:p-9"><p className="text-xs font-bold tracking-[0.18em] text-blue-600">LEARNING APPROACH</p><h2 className="mt-4 font-serif text-2xl text-navy">Clear steps, meaningful practice</h2><p className="mt-4 leading-7 text-slate-600">{course.approach}</p><AppLink to="/contact" className="mt-7 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700">Contact for classes <Arrow /></AppLink></aside></div></section></>
}

function ChessPage() {
  return <><PageIntro eyebrow="CHESS COACHING" title="Think ahead. Make your next move." copy="Develop chess skills through fundamentals, thoughtful practice and analysis, from first moves to competitive preparation." /><Chess /><section className="bg-white py-16"><div className={wrap}><h2 className="font-serif text-3xl text-navy">A learning journey</h2><div className="mt-8 grid gap-4 md:grid-cols-3">{[['Beginner', 'Learn the board, rules, piece movement and sound opening principles.'], ['Intermediate', 'Build tactical awareness, middlegame plans and endgame technique.'], ['Advanced', 'Analyse games, improve decision-making and prepare for competitive chess.']].map(([title, copy], i) => <article key={title} className="rounded-2xl border border-slate-200 p-6"><p className="text-sm font-bold text-blue-700">0{i + 1} / {title.toUpperCase()}</p><h3 className="mt-3 font-serif text-2xl text-navy">{title}</h3><p className="mt-3 leading-7 text-slate-600">{copy}</p></article>)}</div><AppLink to="/contact" className="mt-8 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700">Contact for chess coaching <Arrow /></AppLink></div></section></>
}

function AboutPage() {
  return <><PageIntro eyebrow="ABOUT THE INSTRUCTOR" title="W.M.H.S. Wickramarathana" copy="A science, engineering and software background informs a practical, structured approach to teaching mathematics and chess." /><Instructor /><Contact /></>
}

function NotFound() {
  return <section className="grid min-h-[65vh] place-items-center bg-[#f5f7fa] px-5 text-center"><div><p className="text-sm font-bold tracking-widest text-blue-700">404 · PAGE NOT FOUND</p><h1 className="mt-4 font-serif text-4xl text-navy">That page isn’t here.</h1><p className="mt-4 text-slate-600">Use the navigation to find a course or return home.</p><AppLink to="/" className="mt-7 inline-flex rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white">Back to home</AppLink></div></section>
}

function routePath() { return window.location.pathname.split('/').filter(Boolean).join('/') ? '/' + window.location.pathname.split('/').filter(Boolean).join('/') : '/' }

function App() {
  const [path, setPath] = useState(routePath())
  useEffect(() => {
    const handlePopState = () => setPath(routePath())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [path])
  let page
  if (path === '/') page = <><Hero /><Mathematics /><Chess /><WhyChoose /><Instructor /><Steps /><Contact /></>
  else if (path === '/mathematics') page = <MathematicsPage />
  else if (courseDetails[path]) page = <CoursePage course={courseDetails[path]} />
  else if (path === '/chess-coaching') page = <ChessPage />
  else if (path === '/about') page = <AboutPage />
  else if (path === '/contact') page = <Contact />
  else page = <NotFound />
  return <><Navbar path={path} /><div aria-hidden="true" className="h-[4.5rem]" /><main key={path}>{page}</main><div aria-hidden="true" className="h-16" /><Footer /></>
}
export default App
