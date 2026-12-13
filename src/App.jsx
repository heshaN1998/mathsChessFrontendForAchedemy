import { useEffect, useRef, useState } from 'react'
import logoUrl from './assets/Neon Green Maths Logo transparent.png'
import instructorPhotoUrl from './assets/me.jfif'
import homeLessonImageOne from './assets/001.jpg'
import homeLessonImageTwo from './assets/002.jpg'

const courses = [
  { id: 'grade-1-9', number: '01', icon: '∑', title: 'Grade 1–9 Mathematics', description: 'Every child learns differently. The goal is to build confidence, develop mathematical thinking and create a strong foundation for future success.', points: ['Individual attention based on each student’s learning ability.', 'Identify learning difficulties and provide special guidance.', 'Complete coverage of the school mathematics syllabus.', 'Step-by-step problem-solving.', 'Regular exercises, revision and progress assessments.', 'Encourage independent thinking, confidence and academic growth.'], tag: 'Strong foundations' },
  { id: 'ol-mathematics', number: '02', icon: '↗', title: 'O/L Mathematics', description: 'Every student has the potential to succeed. Individual guidance helps students overcome difficulties, strengthen mathematical knowledge and develop the skills needed to face the O/L examination with confidence.', points: ['Complete coverage of the O/L Mathematics syllabus.', 'Individual assessment to identify strengths and weaknesses.', 'Special attention to difficult lessons and challenging concepts.', 'Model paper discussions with detailed step-by-step solutions.', 'Past paper discussions with marking schemes and examination techniques.', 'Personalized revision plans and continuous progress monitoring.', 'Develop problem-solving skills, confidence and examination readiness.'], tag: 'Exam preparation' },
  { id: 'al-combined-mathematics', number: '03', icon: 'π', title: 'A/L Combined Mathematics', description: 'Unlock Advanced Thinking. Develop Your Potential. Achieve Excellence.', points: ['Complete coverage of Pure and Applied Mathematics.', 'Individual guidance according to each student’s understanding and ability.', 'Identify knowledge gaps and strengthen difficult concepts.', 'Detailed explanations of theories, formulas and advanced problems.', 'Model paper discussions with complete solutions.', 'Year-by-year A/L past paper discussions with marking-scheme explanations.', 'Special guidance for challenging examination questions.', 'Personalized revision, progress monitoring and examination strategies.', 'Develop independent thinking and the confidence to reach academic excellence.'], tag: 'Advanced learning' },
]

const navLinks = [
  ['Home', '/'], ['Mathematics', '/mathematics'], ['Chess Coaching', '/chess-coaching'], ['About', '/about'], ['Contact', '/contact'],
]
const mathLinks = [
  ['Grade 1–9 Maths', '/mathematics/grades-1-9'], ['O/L Maths', '/mathematics/ordinary-level'], ['A/L Combined Maths', '/mathematics/advanced-level'],
]
const reasons = [
  ['01', 'Understand the why', 'Lessons focus on clear concepts that students can use well beyond a single question.'],
  ['02', 'Think independently', 'Guided practice helps learners choose an approach, work it through and check their reasoning.'],
  ['03', 'Grow with confidence', 'A supportive learning environment makes room for questions, practice and steady progress.'],
  ['04', 'Stay curious', 'Mathematics and chess become more rewarding when students can see the ideas behind each move.'],
]

const wrap = 'mx-auto w-full max-w-7xl px-5 sm:px-8 lg:px-12'
const btn = 'inline-flex min-h-12 items-center justify-center gap-3 rounded-md px-6 py-3.5 text-sm font-semibold transition duration-200 hover:-translate-y-0.5'
const eyebrow = 'text-xs font-bold tracking-[0.18em] text-gold'
const h2 = 'mt-4 font-serif text-4xl leading-tight sm:text-5xl'

function Arrow({ diagonal = false }) { return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span> }

const pieceGlyphs = {
  wk: '\u2654', wq: '\u2655', wr: '\u2656', wb: '\u2657', wn: '\u2658', wp: '\u2659',
  bk: '\u265A', bq: '\u265B', br: '\u265C', bb: '\u265D', bn: '\u265E', bp: '\u265F',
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
    } else setStatus(`${nextTurn === 'w' ? 'White' : 'Black'} to move${check ? ' ’ check' : ''}`)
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
        return <button key={squareName} type="button" role="gridcell" aria-label={`${squareName}${piece ? ` ${piece.color === 'w' ? 'white' : 'black'} ${piece.type === 'n' ? 'knight' : ({ p: 'pawn', r: 'rook', b: 'bishop', q: 'queen', k: 'king' }[piece.type])}` : ' empty'}${selectedHere ? ', selected' : ''}${isTarget ? ', legal move' : ''}`} aria-selected={selectedHere} className={`relative grid min-h-0 min-w-0 place-items-center text-[clamp(1.4rem,6vw,3.25rem)] leading-none transition-colors ${(row + col) % 2 === 0 ? 'bg-slate-100' : 'bg-[#17375d]'} ${piece?.color === 'w' ? 'text-[#1769ff]' : 'text-slate-500'} ${selectedHere ? 'z-10 ring-4 ring-inset ring-sky-400' : ''} ${isTarget && !piece ? 'cursor-pointer' : ''} ${isTarget && piece ? 'z-[1] ring-4 ring-inset ring-rose-400/80' : ''} focus-visible:z-20`} onClick={() => chooseSquare(row, col)} draggable={Boolean(piece && piece.color === turn && !finished)} onDragStart={event => { if (!piece || piece.color !== turn || finished) { event.preventDefault(); return }; event.dataTransfer.setData('text/plain', `${row},${col}`) }} onDragOver={event => event.preventDefault()} onDrop={event => { event.preventDefault(); const [fromRow, fromCol] = event.dataTransfer.getData('text/plain').split(',').map(Number); movePiece(fromRow, fromCol, row, col) }}>
          {piece && <span className="relative z-[1] drop-shadow-[0_1px_1px_#04122577]">{pieceGlyphs[`${piece.color}${piece.type}`]}</span>}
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

function BrandLockup({ vertical = false, inverse = false }) {
  return <span className={`flex items-center ${vertical ? 'flex-col text-center' : 'gap-2.5 max-[400px]:gap-1.5'}`}>
    <img src={logoUrl} alt="" aria-hidden="true" className={vertical ? 'h-auto w-64 max-w-full' : 'h-10 w-16 object-contain max-[400px]:h-9 max-[400px]:w-14 max-[360px]:h-8 max-[360px]:w-12'} />
    <span className={vertical ? 'mt-4' : ''}>
      <span className={`block font-semibold leading-tight tracking-tight ${inverse ? 'text-white' : 'text-navy'} ${vertical ? 'text-2xl' : 'text-base max-[400px]:text-sm'}`}>Think Beyond</span>
      <span className={`mt-0.5 block text-[0.58rem] font-semibold tracking-[0.15em] ${inverse ? 'text-cyan-200' : 'text-teal-700'} ${vertical ? '' : 'max-[400px]:text-[0.5rem] max-[400px]:tracking-[0.08em] max-[360px]:hidden'}`}>MATHEMATICS &amp; CHESS</span>
    </span>
  </span>
}

function Brand() {
  return <AppLink to="/" aria-label="Think Beyond Mathematics and Chess home" className="flex shrink-0 items-center">
    <BrandLockup inverse />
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

function Navbar({ path, language, setLanguage }) {
  const isSinhala = language === 'si'
  const [open, setOpen] = useState(false)
  const [mathOpen, setMathOpen] = useState(false)
  const [muted, setMuted] = useState(() => window.siteSoundtrack?.muted ?? false)
  const [soundError, setSoundError] = useState(false)
  useEffect(() => {
    const syncSoundState = () => setMuted(window.siteSoundtrack?.muted ?? true)
    window.addEventListener('site-soundtrack-state', syncSoundState)
    syncSoundState()
    return () => window.removeEventListener('site-soundtrack-state', syncSoundState)
  }, [])
  const toggleSound = async () => {
    const audio = window.siteSoundtrack
    if (!audio) {
      setSoundError(true)
      return
    }
    if (!muted) {
      audio.muted = true
      setMuted(true)
      setSoundError(false)
      return
    }
    try {
      await audio.play()
      audio.muted = false
      setMuted(false)
      setSoundError(false)
    } catch (error) {
      audio.muted = true
      setMuted(true)
      setSoundError(true)
      console.error('Unable to play the background music.', error)
    }
  }
  const soundButton = (className = '') => <button type="button" role="switch" aria-checked={!muted} onClick={toggleSound} aria-label={soundError ? 'Background music failed to play. Try again.' : muted ? 'Unmute background music' : 'Mute background music'} title={soundError ? 'Try playing music again' : muted ? 'Unmute music' : 'Mute music'} className={`h-10 shrink-0 items-center gap-2 rounded-full border px-2.5 text-xs font-semibold transition ${muted ? 'border-white/20 bg-white/[0.04] text-slate-300 hover:bg-white/10' : 'border-[#40E0D0]/40 bg-[#40E0D0]/10 text-[#b7fbf4] hover:bg-[#40E0D0]/20'} ${className}`}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5"><path d="M11 5 6 9H3v6h3l5 4V5Z"/><path d={muted ? 'm16 9 5 6m0-6-5 6' : 'M15.5 8.5a5 5 0 0 1 0 7m3-10a9 9 0 0 1 0 13'} /></svg><span>{soundError ? 'Retry' : muted ? 'Off' : 'On'}</span><span aria-hidden="true" className={`relative h-5 w-9 rounded-full p-0.5 transition-colors ${muted ? 'bg-white/15' : 'bg-[#40E0D0]/40'}`}><span className={`block size-4 rounded-full bg-white shadow-sm transition-transform ${muted ? 'translate-x-0' : 'translate-x-4'}`} /></span></button>
  const mathActive = path.startsWith('/mathematics')
  return <header className="site-chrome fixed inset-x-0 top-0 z-50 border-b border-sky-300/15 text-white shadow-[0_8px_24px_#020b1880]">
    <nav aria-label="Main navigation" className={`${wrap} relative flex min-h-[4.5rem] items-center justify-between gap-4 py-3 max-[400px]:gap-2 max-[400px]:px-3 max-[360px]:gap-1 max-[360px]:px-2`}>
      <Brand />
      <div id="main-menu" className={`${open ? 'flex' : 'hidden'} absolute right-4 top-[calc(100%+0.75rem)] z-40 w-[min(24rem,calc(100vw-2rem))] flex-col gap-1 rounded-2xl border border-white/15 bg-[#041225]/95 p-3 text-sm font-medium text-white shadow-2xl backdrop-blur-2xl xl:static xl:flex xl:w-auto xl:flex-row xl:items-center xl:gap-1 xl:rounded-none xl:border-0 xl:bg-transparent xl:p-0 xl:text-xs xl:shadow-none xl:backdrop-blur-none 2xl:text-sm`}>
        <div className="mb-1 flex items-center justify-between px-3 py-2 xl:hidden"><span className="font-semibold tracking-wide">{isSinhala ? 'ගවේෂණය කරන්න' : 'Explore'}</span><button type="button" aria-label="Close navigation menu" onClick={() => setOpen(false)} className="grid size-9 place-items-center rounded-full text-xl text-white/80 hover:bg-white/10">×</button></div>
        <div className="flex flex-col gap-1 rounded-xl bg-white/[0.06] p-1 xl:flex-row xl:items-center xl:gap-0 xl:bg-transparent xl:p-0">
          {navLinks.map(([englishLabel, to]) => { const label = isSinhala ? ({ Home: 'මුල් පිටුව', Mathematics: 'ගණිතය', 'Chess Coaching': 'චෙස් පුහුණුව', About: 'මා ගැන', Contact: 'මා අමතන්න' }[englishLabel] || englishLabel) : ({ About: 'About Me', Contact: 'Contact Me' }[englishLabel] || englishLabel); return to === '/mathematics' ? <div key={to} className="group relative">
            <div className="flex items-center">
              <AppLink to={to} aria-current={mathActive ? 'page' : undefined} className={`flex-1 whitespace-nowrap rounded-lg px-3 py-3 text-left transition-colors hover:bg-white/10 hover:text-[#7dd3fc] xl:px-2 xl:py-2.5 2xl:px-3 ${mathActive ? 'bg-white/10 font-semibold text-[#7dd3fc] xl:bg-transparent xl:text-[#7dd3fc]' : 'text-white/85'}`} onClick={() => setOpen(false)}><span className="inline-flex items-center gap-2"><NavIcon to={to} />{label}</span></AppLink>
              <button type="button" className="grid size-10 place-items-center rounded-lg text-white/75 hover:bg-white/10 xl:hidden" aria-label="Show mathematics courses" aria-expanded={mathOpen} onClick={() => setMathOpen(!mathOpen)}><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-4"><path d="m6 9 6 6 6-6" /></svg></button>
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="hidden size-4 px-0.5 text-white/60 xl:block"><path d="m6 9 6 6 6-6" /></svg>
            </div>
            <div className={`${mathOpen ? 'flex' : 'hidden'} flex-col gap-1 border-l border-white/15 py-1 pl-3 group-hover:flex group-focus-within:flex xl:absolute xl:left-0 xl:top-full xl:w-64 xl:rounded-xl xl:border xl:border-white/15 xl:bg-[#041225]/95 xl:p-2 xl:shadow-2xl xl:backdrop-blur-xl`}>
              {mathLinks.map(([courseLabel, coursePath]) => <AppLink key={coursePath} to={coursePath} aria-current={path === coursePath ? 'page' : undefined} onClick={() => { setOpen(false); setMathOpen(false) }} className={`whitespace-nowrap rounded-lg px-4 py-3 text-left transition-colors hover:bg-white/10 hover:text-[#7dd3fc] xl:text-sm ${path === coursePath ? 'bg-white/10 font-semibold text-[#7dd3fc]' : 'text-white/85'}`}>{courseLabel}</AppLink>)}
            </div>
          </div> : <AppLink key={to} to={to} aria-current={path === to ? 'page' : undefined} className={`whitespace-nowrap rounded-lg px-3 py-3 text-left transition-all hover:bg-white/10 hover:text-[#7dd3fc] xl:px-2 xl:py-2.5 2xl:px-3 ${to === '/contact' ? 'border border-sky-300/30 bg-blue-500/10 font-semibold text-white hover:border-sky-300/60 hover:bg-gradient-to-r hover:from-blue-600 hover:to-sky-400 hover:text-white hover:shadow-md' : ''} ${path === to ? 'bg-white/10 font-semibold text-[#7dd3fc] xl:bg-transparent xl:text-[#7dd3fc]' : 'text-white/85'}`} onClick={() => setOpen(false)}><span className="inline-flex items-center gap-2"><NavIcon to={to} />{label}</span></AppLink> })}
        </div>
        {soundButton('mx-auto my-2 inline-flex xl:hidden')}
        <AppLink to="/contact" className="mt-1 rounded-full bg-amber-500 px-4 py-3 text-center text-xs font-bold text-[#041225] shadow-md transition hover:-translate-y-0.5 hover:bg-[#7dd3fc] xl:hidden" onClick={() => setOpen(false)}>{isSinhala ? 'ආරම්භ කරන්න' : 'Get Started'}</AppLink>
      </div>
      {soundButton('hidden xl:inline-flex')}
      <div className="hidden shrink-0 items-center gap-1 rounded-xl border border-sky-300/25 bg-[#061a33] p-1 text-xs font-bold shadow-inner xl:flex" role="group" aria-label="Language / භාෂාව"><button type="button" aria-pressed={!isSinhala} onClick={() => setLanguage('en')} className={`rounded-lg px-3 py-2 transition-all ${!isSinhala ? 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-md' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>EN</button><button type="button" aria-pressed={isSinhala} onClick={() => setLanguage('si')} className={`rounded-lg px-3 py-2 transition-all ${isSinhala ? 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-md' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>සිං</button></div>
      <AppLink to="/contact" className="hidden shrink-0 whitespace-nowrap rounded-full bg-amber-500 px-5 py-2.5 text-xs font-bold text-[#041225] shadow-md transition hover:-translate-y-0.5 hover:bg-[#7dd3fc] xl:inline-flex">{isSinhala ? 'ආරම්භ කරන්න' : 'Get Started'} <span className="ml-2">↗</span></AppLink>
      <div className="flex shrink-0 items-center gap-2 xl:hidden max-[400px]:gap-1">
        <div className="flex items-center gap-1 rounded-xl border border-sky-300/25 bg-[#061a33] p-1 text-xs font-bold shadow-inner max-[400px]:gap-0 max-[400px]:p-0.5" role="group" aria-label="Language / භාෂාව"><button type="button" aria-pressed={!isSinhala} onClick={() => setLanguage('en')} className={`rounded-lg px-3 py-2 transition-all max-[400px]:px-2 ${!isSinhala ? 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-md' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>EN</button><button type="button" aria-pressed={isSinhala} onClick={() => setLanguage('si')} className={`rounded-lg px-3 py-2 transition-all max-[400px]:px-2 ${isSinhala ? 'bg-gradient-to-r from-blue-600 to-sky-400 text-white shadow-md' : 'text-slate-300 hover:bg-white/10 hover:text-white'}`}>සිං</button></div>
        <button type="button" className="grid size-11 shrink-0 place-items-center rounded-xl border border-white/20 bg-white/[0.06] text-white transition hover:bg-white/15 max-[400px]:size-10" aria-expanded={open} aria-controls="main-menu" aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setOpen(!open)}><span className="text-xl" aria-hidden="true">{open ? '×' : '☰'}</span></button>
      </div>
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
  return <svg aria-hidden="true" viewBox="0 0 280 145" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="h-24 w-full text-[#7dd3fc] transition-all duration-500 sm:h-28">{art}<circle cx={cx} cy={cy} r="9" className="fill-blue-400/25 stroke-[#7dd3fc]" /></svg>
}
function TopicExperience({ topic, frame }) {
  const lesson = topic.slides[frame]
  const stages = ['VISUAL MODEL', 'CONCEPT SPOTLIGHT', 'CONNECT THE IDEAS', 'GUIDED EXPLORATION', 'PRACTICE WORKSPACE']
  return <div className="grid min-h-40 grid-cols-[1.1fr_.9fr] items-center gap-3 rounded-lg border border-white/10 bg-gradient-to-r from-[#061a33] to-[#061a33] p-3 transition-colors duration-500 sm:p-4">
    <div className="min-w-0" aria-live="polite"><p className="text-[0.6rem] font-bold tracking-[0.18em] text-[#7dd3fc]">{stages[frame]}</p><h3 className="mt-2 font-serif text-lg text-white sm:text-xl">{lesson[0]}</h3><p className="mt-2 text-xs leading-relaxed text-slate-300">{lesson[1]}</p><div className="mt-3 flex gap-1.5" aria-label={`Lesson ${frame + 1} of ${topic.slides.length}`}>{topic.slides.map((_, index) => <span key={index} className={`h-1.5 w-5 rounded-full transition-colors ${index === frame ? 'bg-blue-400' : 'bg-white/20'}`} />)}</div><p className="mt-3 text-[0.65rem] font-medium text-[#7dd3fc]">{topic.kind === 'velocity' ? ['Mark the starting position', 'Compare position and time', 'Notice the changing rate', 'Read the slope', 'Predict the next position'][frame] : topic.kind === 'pulleys' ? ['Trace the rope path', 'Identify the fixed pulley', 'Follow the supporting strands', 'Compare force and load', 'Check the direction of motion'][frame] : ['Observe the model', 'Identify the key idea', 'Connect related ideas', 'Explain the pattern', 'Try a new example'][frame]}</p></div>
    <div className="min-w-0 rounded-lg border border-white/10 bg-[#041225]/80 p-2"><div className="grid min-h-24 place-items-center"><TopicDiagram kind={topic.kind} frame={frame} /></div><p className="text-center text-[0.58rem] font-semibold text-slate-400">TRY · REVIEW · REFLECT</p></div>
  </div>
}function Hero({ language = 'en' }) {
  const si = language === 'si'
  const [showMath, setShowMath] = useState(false)
  const [showHomeLessonImages, setShowHomeLessonImages] = useState(false)
  const homeLessonGalleryRef = useRef(null)
  const [activeTopic, setActiveTopic] = useState(mathematicsTopics[0])
  const [activeSlide, setActiveSlide] = useState(0)
  useEffect(() => {
    if (!showMath) return undefined
    const timer = window.setInterval(() => setActiveSlide(current => (current + 1) % activeTopic.slides.length), 5000)
    return () => window.clearInterval(timer)
  }, [showMath, activeTopic, activeSlide])
  useEffect(() => {
    const gallery = homeLessonGalleryRef.current
    if (!showHomeLessonImages || !gallery) return undefined
    if (!gallery.open) gallery.showModal()
    return () => { if (gallery.open) gallery.close() }
  }, [showHomeLessonImages])
  return <section id="home" className="relative isolate overflow-hidden bg-navy-dark text-white">
    <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-1/4 size-96 rounded-full border border-white/10" />
    <div className={`${wrap} grid items-start gap-12 pt-12 pb-16 sm:pt-14 sm:pb-20 lg:grid-cols-[1.1fr_.9fr] lg:gap-20 lg:pt-14 lg:pb-20`}>
      <div>
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <div className="lesson-banner relative inline-flex max-w-full items-center gap-2.5 overflow-hidden rounded-lg border border-sky-300/60 px-4 py-3 text-sm font-semibold text-white shadow-[0_0_24px_#3b82f630]">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="relative z-10 size-5 shrink-0"><path d="m3 10 9-7 9 7"/><path d="M5 9v11h14V9M9 20v-6h6v6"/></svg>
            <span className="relative z-10 drop-shadow-[0_1px_2px_#422006]">{si ? 'ඔබේ නිවසේදී පාඩම්' : 'Lessons at your home'}</span><span className="relative z-10 rounded-xl bg-[#061a33]/35 px-2.5 py-1 text-white ring-1 ring-inset ring-white/35">{si ? 'තනි පුද්ගල' : 'Individual'}</span><span className="relative z-10 drop-shadow-[0_1px_2px_#422006]">{si ? 'හෝ' : 'or'}</span><span className="relative z-10 rounded-xl bg-[#061a33]/35 px-2.5 py-1 text-white ring-1 ring-inset ring-white/35">{si ? 'කණ්ඩායම් පන්ති' : 'Group classes'}</span>
          </div>
          <button type="button" aria-haspopup="dialog" aria-controls="home-lesson-gallery" aria-expanded={showHomeLessonImages} onClick={() => setShowHomeLessonImages(true)} className="inline-flex min-h-11 shrink-0 items-center gap-2 rounded-lg border border-yellow-300/70 bg-gradient-to-r from-yellow-400 via-orange-500 to-red-600 px-3 py-2 text-xs font-semibold text-white shadow-[0_0_16px_#f9731640] transition hover:from-yellow-500 hover:via-orange-600 hover:to-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4 shrink-0"><rect x="3" y="3" width="18" height="18" rx="2" /><circle cx="8.5" cy="8.5" r="1.5" /><path d="m21 15-5-5L5 21" /></svg>
            {si ? 'දැන්වීම් බලන්න' : 'View Flyers'}
          </button>
        </div>
        <div className="hero-badge inline-flex max-w-full flex-wrap items-center gap-3 rounded-md border border-[#40E0D0]/35 bg-gradient-to-r from-[#40E0D0]/10 to-white/[0.04] px-4 py-2.5 shadow-[0_0_22px_#40e0d014,inset_0_1px_0_#ffffff12] backdrop-blur-sm sm:gap-4 sm:px-5" role="img" aria-label="Mathematics teaching and chess coaching">
          <p className="m-0 text-[0.58rem] font-bold tracking-[0.12em] text-[#b7fbf4] sm:text-xs sm:tracking-[0.18em]">{si ? 'ගණිත ඉගැන්වීම සහ චෙස් පුහුණුව' : 'MATHEMATICS TEACHING & CHESS COACHING'}</p>
          <div className="hero-badge-lights flex items-center gap-2" aria-hidden="true">
            <span className="signal-bubble signal-red" />
            <span className="signal-bubble signal-yellow" />
            <span className="signal-bubble signal-green" />
          </div>
        </div>
        <p className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-2 text-base leading-relaxed text-slate-400 [text-shadow:0_0_5px_#40e0d044,0_0_14px_#40e0d066] sm:text-lg">{si ? 'ගණිත ඉගැන්වීම' : 'Mathematics teaching'} {[[si ? '6–9 ශ්‍රේණි' : 'Grades 6–9'], [si ? 'සා/පෙළ' : 'O/L'], [si ? 'උ/පෙළ' : 'A/L']].map(([label]) => <span key={label} className="rounded-md border border-[#40E0D0]/45 bg-[#40E0D0]/[0.12] px-2 py-0.5 text-[0.68rem] font-semibold text-[#b7fbf4] shadow-[0_0_8px_#40E0D066,0_0_22px_#40E0D044,inset_0_0_10px_#40E0D022] sm:text-xs">{label}</span>)}<span className="basis-full" />{si ? 'ළමුන් සහ යෞවනයන් සඳහා චෙස් පුහුණුව' : 'Chess Training for Kids and Youth'} <span className="rounded-md border border-[#40E0D0]/45 bg-[#40E0D0]/[0.12] px-2 py-0.5 text-[0.68rem] font-semibold text-[#b7fbf4] shadow-[0_0_8px_#40E0D066,0_0_22px_#40E0D044,inset_0_0_10px_#40E0D022] sm:text-xs">{si ? 'වයස 5–20' : '(Ages 5–20)'}</span></p>
        <h1 className="mt-6 font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02] tracking-tight">{si ? <>පැහැදිලිව ඉගෙන ගන්න.<br /><em className="text-gold italic">සීමාවෙන් ඔබ්බට සිතන්න.</em></> : <>Learn with clarity.<br /><em className="text-gold italic">Think beyond.</em></>}</h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">{si ? 'ගණිතය සහ චෙස් තුළ දැනුම ගොඩනඟා, සිතීමේ හැකියාව දියුණු කර, සෑම අභියෝගයකදීම විශ්වාසයෙන් ඉදිරියට යන්න.' : 'Build knowledge, sharpen your thinking and find confidence in every challenge in mathematics and chess.'}</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="#mathematics" className={`${btn} bg-amber-500 text-navy-dark hover:brightness-110`}>{si ? 'ගණිතය ගැන දැනගන්න' : 'Explore mathematics'} <Arrow /></a>
          <a href="#chess" className={`${btn} border border-white/30 hover:border-gold hover:text-gold`}>{si ? 'චෙස් පුහුණුව හඳුනාගන්න' : 'Discover chess coaching'} <Arrow /></a>
        </div>
      </div>
      <figure className="mx-auto flex w-full max-w-md flex-col rounded-2xl border border-white/15 bg-white/[0.03] p-3 shadow-2xl sm:p-5">
        <div className="mb-4 flex items-center justify-between px-1">
          <span className="text-[0.62rem] font-semibold tracking-[0.18em] text-slate-300">{si ? 'සිතන්න · සැලසුම් කරන්න · වර්ධනය වන්න' : 'THINK · PLAN · GROW'}</span>
          <div role="group" aria-label="Choose home showcase" className="flex rounded-full border border-white/10 bg-black/20 p-1 text-[0.65rem] font-semibold">
            <button type="button" aria-pressed={!showMath} onClick={() => setShowMath(false)} className={`rounded-full px-3 py-1.5 transition ${!showMath ? 'bg-amber-500 text-white' : 'text-slate-300 hover:text-white'}`}>{si ? 'චෙස්' : 'Chess'}</button>
            <button type="button" aria-pressed={showMath} onClick={() => setShowMath(true)} className={`rounded-full px-3 py-1.5 transition ${showMath ? 'bg-amber-500 text-white' : 'text-slate-300 hover:text-white'}`}>{si ? 'ගණිතය' : 'Mathematics'}</button>
          </div>
        </div>
        {showMath ? <div className="rounded-lg border border-white/10 bg-[#061a33] p-4 sm:p-5">
          <div className="mb-4 flex items-center justify-between"><div><p className="text-[0.6rem] font-bold tracking-[0.18em] text-[#7dd3fc]">MATHEMATICS TOPICS</p><h2 className="mt-1 font-serif text-xl text-white sm:text-2xl">Topics to explore</h2></div><span aria-hidden="true" className="grid size-10 place-items-center rounded-lg bg-amber-500/15 font-serif text-2xl text-[#7dd3fc]">∑</span></div>
          <div className="grid grid-cols-2 gap-2" aria-label="Mathematics topics">
            {mathematicsTopics.map(topic => <button key={topic.kind} type="button" aria-pressed={activeTopic.kind === topic.kind} onClick={() => { setActiveTopic(topic); setActiveSlide(0) }} className={`min-h-11 cursor-pointer rounded-lg border px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${activeTopic.kind === topic.kind ? 'border-[#7dd3fc]/60 bg-amber-500/20 text-white' : 'border-white/10 bg-white/[0.045] text-slate-200 hover:border-white/25 hover:bg-white/[0.08]'}`}>{topic.title}</button>)}
          </div>
          <TopicExperience topic={activeTopic} frame={activeSlide} />

        </div> : <><Board className="border-8 border-white/10 shadow-2xl" /><p className="mt-3 text-center text-xs text-slate-300">{si ? 'සුදු පිළේ වාරය · ආරම්භ කිරීමට ඉත්තෙකු තෝරන්න.' : 'White to move · Select a piece to begin.'}</p></>}
        <figcaption className="mt-4 text-center font-serif italic text-slate-300">{showMath ? (si ? 'පැහැදිලි අදහසක් ගොඩනඟා විශ්වාසයෙන් භාවිතා කරන්න.' : 'Build a clear idea, then use it with confidence.') : (si ? 'සෑම විශිෂ්ට පියවරක්ම අවබෝධයෙන් ඇරඹේ.' : 'Every great move begins with understanding.')}</figcaption>
      </figure>
    </div>
    {showHomeLessonImages && <dialog
      ref={homeLessonGalleryRef}
      id="home-lesson-gallery"
      aria-labelledby="home-lesson-gallery-title"
      onClose={() => setShowHomeLessonImages(false)}
      onKeyDown={event => { if (event.key === 'Escape') event.currentTarget.close() }}
      onClick={event => { if (event.target === event.currentTarget) event.currentTarget.close() }}
      className="lesson-gallery m-auto max-h-[92dvh] w-[min(96vw,72rem)] max-w-none overflow-y-auto rounded-2xl border border-white/15 bg-[#061a33] p-4 text-white shadow-2xl sm:p-6"
    >
      <div className="mb-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold tracking-[0.18em] text-[#7dd3fc]">{si ? 'නිවසේ පාඩම්' : 'HOME LESSONS'}</p>
          <h2 id="home-lesson-gallery-title" className="mt-1 font-serif text-xl sm:text-2xl">{si ? 'ගණිතය සහ චෙස් පුහුණුව' : 'Mathematics & Chess Coaching'}</h2>
        </div>
        <button type="button" autoFocus aria-label={si ? 'වසන්න' : 'Close'} onClick={() => homeLessonGalleryRef.current?.close()} className="grid size-10 shrink-0 place-items-center rounded-lg border border-white/20 text-2xl text-white transition hover:bg-white/10">×</button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <figure className="m-0 rounded-xl border border-white/10 bg-white/[0.04] p-2">
          <img src={homeLessonImageOne} alt={si ? 'ගණිතය සහ චෙස් පුහුණුව පිළිබඳ දැන්වීම 001' : 'Mathematics and chess coaching flyer 001'} className="mx-auto max-h-[72dvh] w-full rounded-lg object-contain" />
          <figcaption className="pt-2 text-center text-xs text-slate-300">001.jpg</figcaption>
        </figure>
        <figure className="m-0 rounded-xl border border-white/10 bg-white/[0.04] p-2">
          <img src={homeLessonImageTwo} alt={si ? 'ගණිතය සහ චෙස් පුහුණුව පිළිබඳ දැන්වීම 002' : 'Mathematics and chess coaching flyer 002'} className="mx-auto max-h-[72dvh] w-full rounded-lg object-contain" />
          <figcaption className="pt-2 text-center text-xs text-slate-300">002.jpg</figcaption>
        </figure>
      </div>
    </dialog>}
  </section>
}
function SectionEyebrow({ icon, children }) {
  return <p className={`${eyebrow} inline-flex items-center gap-2`}>{icon === 'math' ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h6"/></svg> : icon === 'chess' ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-4"><path d="M4 21h16M6 18h12l-1-3c2-2 4-5 3-8-1-3-4-4-7-3l-3 4-3 2 3 3-2 3z"/><path d="M10 7h.01"/></svg> : icon && chessTopicIcons[icon] ? <ChessTopicIcon type={icon} className="size-4" /> : icon ? <ContactIcon type={icon} className="size-4" /> : null}{children}</p>
}

function Intro({ eyebrow: label, title, copy, icon, titleClassName = h2 }) {
  return <div className="max-w-2xl"><SectionEyebrow icon={icon}>{label}</SectionEyebrow><h2 className={`${titleClassName} text-navy`}>{title}</h2><p className="mt-4 leading-relaxed text-slate-600">{copy}</p></div>
}

function Mathematics({ language = 'en' }) {
  const si = language === 'si'
  const [expandedCourses, setExpandedCourses] = useState({})
  const siTitles = ['1–9 ශ්‍රේණි ගණිතය', 'සාමාන්‍ය පෙළ ගණිතය', 'උසස් පෙළ සංයුක්ත ගණිතය']
  const siDescriptions = ['සෑම දරුවෙකුම ඉගෙන ගන්නේ වෙනස් ආකාරයකටය. විශ්වාසය ගොඩනඟමින්, ගණිතමය චින්තනය වර්ධනය කරමින්, අනාගත සාර්ථකත්වයට ශක්තිමත් පදනමක් සැකසීම අපගේ අරමුණයි.', 'සෑම සිසුවෙකුටම සාර්ථක වීමට හැකියාව ඇත. පුද්ගලික මඟපෙන්වීම මඟින් දුෂ්කරතා ජයගෙන, ගණිත දැනුම ශක්තිමත් කර, O/L විභාගයට විශ්වාසයෙන් මුහුණ දීමට අවශ්‍ය කුසලතා වර්ධනය කරයි.', 'උසස් චින්තනය විවෘත කරගන්න. ඔබේ හැකියාව වර්ධනය කරගන්න. විශිෂ්ටත්වය අත්කරගන්න.']
  const siTags = ['ශක්තිමත් මූලික දැනුම', 'විභාග සූදානම', 'උසස් මට්ටමේ ඉගෙනීම']
  const siPoints = [
    ['එක් එක් සිසුවාගේ ඉගෙනුම් හැකියාව අනුව පුද්ගලික අවධානය.', 'ඉගෙනීමේ දුෂ්කරතා හඳුනාගෙන විශේෂ මඟපෙන්වීම ලබාදීම.', 'පාසල් ගණිත විෂය නිර්දේශය සම්පූර්ණයෙන් ආවරණය කිරීම.', 'පියවරෙන් පියවර ගැටලු විසඳීම.', 'නිතිපතා අභ්‍යාස, පුනරීක්ෂණ සහ ප්‍රගති ඇගයීම්.', 'ස්වාධීන චින්තනය, විශ්වාසය සහ අධ්‍යාපනික වර්ධනය දිරිමත් කිරීම.'],
    ['O/L ගණිත විෂය නිර්දේශය සම්පූර්ණයෙන් ආවරණය කිරීම.', 'ශක්තීන් සහ දුර්වලතා හඳුනාගැනීමට පුද්ගලික ඇගයීම්.', 'දුෂ්කර පාඩම් සහ අභියෝගාත්මක සංකල්ප සඳහා විශේෂ අවධානය.', 'පියවරෙන් පියවර සවිස්තරාත්මක විසඳුම් සමඟ ආදර්ශ ප්‍රශ්න පත්‍ර සාකච්ඡා.', 'ලකුණු දීමේ ක්‍රම සහ විභාග තාක්ෂණ සමඟ පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා.', 'පුද්ගලික පුනරීක්ෂණ සැලසුම් සහ අඛණ්ඩ ප්‍රගති අධීක්ෂණය.', 'ගැටලු විසඳීමේ හැකියාව, විශ්වාසය සහ විභාග සූදානම වර්ධනය කිරීම.'],
    ['ශුද්ධ සහ ව්‍යවහාරික ගණිතය සම්පූර්ණයෙන් ආවරණය කිරීම.', 'එක් එක් සිසුවාගේ අවබෝධය සහ හැකියාව අනුව පුද්ගලික මඟපෙන්වීම.', 'දැනුමේ හිඩැස් හඳුනාගෙන දුෂ්කර සංකල්ප ශක්තිමත් කිරීම.', 'න්‍යායන්, සූත්‍ර සහ උසස් ගැටලු පිළිබඳ සවිස්තරාත්මක පැහැදිලි කිරීම්.', 'සම්පූර්ණ විසඳුම් සමඟ ආදර්ශ ප්‍රශ්න පත්‍ර සාකච්ඡා.', 'ලකුණු දීමේ ක්‍රම පැහැදිලි කරමින් වසරෙන් වසර A/L පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා.', 'අභියෝගාත්මක විභාග ප්‍රශ්න සඳහා විශේෂ මඟපෙන්වීම.', 'පුද්ගලික පුනරීක්ෂණ, ප්‍රගති අධීක්ෂණ සහ විභාග උපායමාර්ග.', 'ස්වාධීන චින්තනය සහ අධ්‍යාපනික විශිෂ්ටත්වය කරා යාමට අවශ්‍ය විශ්වාසය වර්ධනය කිරීම.'],
  ]
  return <section id="mathematics" className="bg-[#f6f7f8] py-12 lg:py-16"><div className={wrap}>
    <Intro eyebrow={si ? 'ගණිත අධ්‍යාපනය' : 'MATHEMATICS EDUCATION'} icon="math" title={si ? 'සෑම ඉදිරි පියවරකටම ශක්තිමත් පදනමක්.' : 'A strong foundation for every next step.'} copy={si ? 'මූලික සංකල්පවල සිට උසස් ගැටලු විසඳීම දක්වා, එක් එක් සිසුවාගේ ඉගෙනුම් රටාවට ගැළපෙන ලෙස පාඩම් සකස් කර ඇත.' : 'From first principles to advanced problem-solving, lessons are shaped around the way each student learns.'} />
    <div className="mt-12 grid items-stretch gap-5 md:grid-cols-2 xl:grid-cols-3">
      {courses.map((c, index) => <article key={c.id} id={c.id} className="group flex scroll-mt-28 flex-col rounded-sm border border-slate-200 bg-white p-6 shadow-[0_8px_30px_#102a5608] transition duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-[0_18px_40px_#102a5618] sm:p-8">
        <div className="flex items-center justify-between"><span aria-hidden="true" className="grid size-12 place-items-center bg-soft font-serif text-3xl text-gold">{c.icon}</span><span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-slate-500">{si ? siTags[index] : c.tag}</span></div>
        <h3 className="mt-6 font-serif text-2xl leading-snug text-navy">{si ? siTitles[index] : c.title}</h3>
        <p className="mt-3 leading-relaxed text-slate-600">{si ? siDescriptions[index] : c.description}</p>
        <ul id={`course-details-${c.id}`} className="mt-6 space-y-3 border-t border-slate-200 pt-6 text-sm">{c.points.slice(0, expandedCourses[c.id] ? c.points.length : 3).map((p, pointIndex) => <li key={p} className="flex items-start gap-3"><span aria-hidden="true" className="mt-0.5 shrink-0 text-gold">✓</span><span>{si ? siPoints[index][pointIndex] : p}</span></li>)}</ul>
        {c.points.length > 3 && <button type="button" aria-expanded={Boolean(expandedCourses[c.id])} aria-controls={`course-details-${c.id}`} onClick={() => setExpandedCourses(current => ({ ...current, [c.id]: !current[c.id] }))} className="mb-6 inline-flex min-h-10 items-center self-start rounded-md text-sm font-bold text-navy underline decoration-[#40E0D0] underline-offset-4 transition hover:text-[#1769ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1769ff]">{expandedCourses[c.id] ? (si ? 'අඩුවෙන් බලන්න' : 'See less') : (si ? 'තව බලන්න' : 'See more')}</button>}
        <AppLink to={['/mathematics/grade-1-9', '/mathematics/ol', '/mathematics/al-combined'][index]} className="mt-auto text-sm font-bold text-navy hover:text-gold">{si ? 'වැඩිදුර ඉගෙන ගන්න' : 'Learn more'} <Arrow diagonal /></AppLink>
      </article>)}
    </div>
  </div></section>
}

function Chess({ language = 'en' }) {
  const si = language === 'si'
  const topics = ['Rules & fundamentals', 'Opening principles', 'Middlegame strategy', 'Endgame technique', 'Tactics & calculation', 'Game analysis']
  const siTopics = ['නීති සහ මූලික කරුණු', 'ආරම්භක ක්‍රීඩා මූලධර්ම', 'මැද ක්‍රීඩා උපායමාර්ග', 'අවසාන ක්‍රීඩා තාක්ෂණය', 'උපක්‍රම සහ ගණනය', 'ක්‍රීඩා විශ්ලේෂණය']
  return <section id="chess" className="relative overflow-hidden bg-navy py-12 text-white lg:py-16"><div className="absolute inset-y-0 right-0 hidden w-1/3 bg-white/[0.025] lg:block" /><div className={`${wrap} relative grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}>
    <figure className="mx-auto w-full max-w-lg rounded-sm border border-white/10 bg-white/[0.03] p-4 sm:p-6"><Board className="border-4 border-gold/30" /><figcaption className="mt-4 text-center font-serif italic text-slate-300">{si ? 'ඉවසීම, දෘෂ්ටිකෝණය සහ හැකියාවන් පිළිබඳ ක්‍රීඩාවක්.' : 'A game of patience, perspective and possibility.'}</figcaption></figure>
    <div>
      <SectionEyebrow icon="chess">{si ? 'චෙස් පුහුණුව' : 'CHESS COACHING'}</SectionEyebrow>
      <h2 className={h2}>{si ? <>ඔබේ <em className="text-gold">ඊළඟ පියවර</em> සිතාමතා ගන්න.</> : <>Make your <em className="text-gold">next move</em> a thoughtful one.</>}</h2>
      <p className="mt-5 leading-relaxed text-slate-300">{si ? 'පැහැදිලිව සිතීමට පුහුණු වීමට චෙස් කදිම ක්‍රමයකි. ඉත්තන් පිටුපස ඇති මූලධර්ම ඉගෙනගෙන, ඒවා ඔබේම ක්‍රීඩාවට විශ්වාසයෙන් යොදාගන්න.' : 'Chess is a wonderful way to practise clear thinking. Learn the principles behind the pieces, then build the confidence to make them your own.'}</p>
      <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">{topics.map((t, i) => <li key={t} className="flex items-center gap-4 border-b border-white/15 py-3 text-sm"><span className="text-xs tracking-widest text-gold">0{i + 1}</span>{si ? siTopics[i] : t}</li>)}</ul>
      <p className="mt-5 text-sm text-slate-300">{si ? 'ආරම්භක සිට උසස් මට්ටම දක්වා ක්‍රීඩකයන්ට, තරග සඳහා සූදානමද ඇතුළත්ව.' : 'For beginners through advanced players, including preparation for competitive play.'}</p>
      <AppLink to="/contact" className={`${btn} mt-8 bg-amber-500 text-navy-dark hover:brightness-110`}>{si ? 'චෙස් පුහුණුව ගැන විමසන්න' : 'Ask about chess coaching'} <Arrow /></AppLink>
    </div>
  </div></section>
}

function WhyChoose({ language = 'en' }) {
  const si = language === 'si'
  const siReasons = [['සංකල්ප තේරුම් ගන්න', 'එක් ප්‍රශ්නයකට පමණක් නොව, විෂය කරුණු හොඳින් භාවිතා කළ හැකි මෙවලම් සිසුන්ට ලබාදේ.'], ['ස්වාධීනව සිතන්න', 'මඟපෙන්වූ පුහුණුවෙන් ක්‍රමයක් තෝරාගෙන, විසඳා, පිළිතුර පරීක්ෂා කිරීමට උපකාරී වේ.'], ['විශ්වාසයෙන් වර්ධනය වන්න', 'ප්‍රශ්න, පුහුණුව සහ ක්‍රමානුකූල දියුණුව සඳහා සහායක ඉගෙනුම් පරිසරයක්.'], ['කුතුහලයෙන් ඉගෙන ගන්න', 'ගණිතය සහ චෙස් වඩාත් රසවත් වන්නේ ඒවායේ අදහස් තේරුම් ගත් විටය.']]
  return <section id="why" className="py-12 lg:py-16"><div className={wrap}>
    <Intro eyebrow={si ? 'ඉගෙනුම් ප්‍රවේශය' : 'THE LEARNING APPROACH'} title={si ? 'ඔබ සමඟ රැඳෙන දැනුම.' : 'Knowledge that stays with you.'} copy={si ? 'හොඳ ඉගැන්වීම සිසුන්ට තමන්ම ඉගෙනීම දිගටම කරගෙන යාමට අවශ්‍ය මෙවලම් සහ විශ්වාසය ලබාදෙයි.' : 'Good teaching gives students the tools and confidence to keep learning for themselves.'} />
    <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">{reasons.map(([n, title, copy], index) => <article key={n} className="border-t border-slate-300 pt-6"><span className="font-serif text-2xl text-gold">{n}</span><h3 className="mt-4 text-lg font-bold text-navy">{si ? siReasons[index][0] : title}</h3><p className="mt-2 text-sm leading-relaxed text-slate-600">{si ? siReasons[index][1] : copy}</p></article>)}</div>
  </div></section>
}

function Instructor({ language = 'en' }) {
  const si = language === 'si'
  return <section id="instructor" className="bg-soft py-12 lg:py-16"><div className={`${wrap} grid gap-10 lg:grid-cols-[1fr_1.4fr]`}>
    <div className="grid min-h-64 place-items-center overflow-hidden bg-white p-5 sm:p-8"><BrandLockup vertical /></div>
    <div>
      <p className={eyebrow}>{si ? 'ඔබේ ගුරුවරයා' : 'YOUR INSTRUCTOR'}</p>
      <h2 className={`${h2} break-words text-navy`}>W.M.H.S. Wickramarathana</h2>
      <p className="mt-4 font-semibold">{si ? 'භෞතික විද්‍යාව පිළිබඳ විද්‍යා ප්‍රථම උපාධිය' : 'B.Sc. in Physical Science'}<span className="block font-normal text-slate-600">{si ? 'රුහුණු විශ්වවිද්‍යාලය' : 'University of Ruhuna'}</span></p>
      <ul className="mt-6 divide-y divide-slate-200 border-y border-slate-200 text-sm text-slate-700">{(si ? ['ජාවා සංවර්ධනය පිළිබඳ විස්තීර්ණ මාස්ටර් පුහුණුව', 'කාර්මික පද්ධති ඉංජිනේරුවරයෙකු ලෙස සේවය කළ පළපුරුද්ද', 'මෘදුකාංග ඉංජිනේරු අභ්‍යාසලාභියෙකු ලෙස සේවය කළ පළපුරුද්ද'] : ["Comprehensive Master's Training in Java Development", 'Former Industrial Systems Engineer', 'Former Software Engineer Intern']).map((x, i) => <li key={x} className="flex gap-4 py-4"><span className="text-xs tracking-widest text-gold">0{i + 1}</span>{x}</li>)}</ul>
      <p className="mt-6 text-slate-600">{si ? 'විද්‍යාව, ඉංජිනේරු සහ මෘදුකාංග පිළිබඳ පසුබිම ඉගැන්වීමට ප්‍රායෝගික, ක්‍රමානුකූල ප්‍රවේශයක් එක් කරයි.' : 'A background in science, engineering and software shapes a practical, structured approach to teaching.'}</p>
    </div>
  </div></section>
}

function Steps({ language = 'en' }) {
  const si = language === 'si'
  const steps = [['Get in touch', 'Call and tell us the grade or chess level.'], ['Talk it through', 'Discuss goals, class times and location.'], ['Start learning', 'Begin with lessons suited to the student.']]
  const siSteps = [['සම්බන්ධ වන්න', 'අමතා ශ්‍රේණිය හෝ චෙස් මට්ටම කියන්න.'], ['විස්තර කතා කරගන්න', 'ඉලක්ක, පන්ති වේලාව සහ ස්ථානය සාකච්ඡා කරන්න.'], ['ඉගෙනීම අරඹන්න', 'සිසුවාට ගැළපෙන පාඩම් සමඟ ආරම්භ කරන්න.']]
  return <section className="bg-white py-12 text-navy"><div className="mx-auto w-full max-w-6xl px-5 sm:px-8">
    <h2 className="font-serif text-4xl">{si ? 'සම්බන්ධ වන්නේ කෙසේද?' : 'How to join'}</h2>
    <ol className="mt-10 grid gap-6 md:grid-cols-3">{steps.map(([t, d], i) => <li key={t} className="rounded-lg border border-slate-200 bg-soft p-6"><span className="grid size-10 place-items-center rounded-full bg-navy font-bold text-gold">{i + 1}</span><h3 className="mt-4 text-lg font-bold">{si ? siSteps[i][0] : t}</h3><p className="mt-2 text-slate-600">{si ? siSteps[i][1] : d}</p></li>)}</ol>
  </div></section>
}

function LearningSignals({ language = 'en' }) {
  const si = language === 'si'
  const signals = [
    { label: 'Explore', color: 'red' },
    { label: 'Focus', color: 'yellow' },
    { label: 'Progress', color: 'green' },
  ]
  return <section aria-label="Learning signals" className="bg-navy-dark py-10 text-white sm:py-12">
    <div className={`${wrap} flex flex-wrap items-center justify-center gap-8 sm:gap-14`}>
      {signals.map(({ label, color }) => <div key={color} className="flex items-center gap-3">
        <span aria-hidden="true" className={`signal-bubble signal-${color}`} />
        <span className="text-xs font-bold uppercase tracking-[0.18em] text-slate-300">{si ? ({ Explore: 'ගවේෂණය', Focus: 'අවධානය', Progress: 'ප්‍රගතිය' }[label]) : label}</span>
      </div>)}
    </div>
  </section>
}

function Enquiry() {
  const [form, setForm] = useState({ name: '', phone: '', age: '', programme: '', level: '', message: '' })
  const [phoneError, setPhoneError] = useState('')
  const [formError, setFormError] = useState('')
  const [notice, setNotice] = useState('')
  const [whatsappUrl, setWhatsappUrl] = useState('')
  const set = key => event => {
    setForm(current => ({ ...current, [key]: event.target.value }))
    if (key === 'phone') setPhoneError('')
    setFormError('')
    setNotice('')
  }
  const programmeOptions = ['Mathematics – Grades 1–9', 'G.C.E. O/L Mathematics', 'G.C.E. A/L Combined Mathematics', 'Chess Coaching – Beginner', 'Chess Coaching – Intermediate', 'Chess Coaching – Advanced', 'General Enquiry']
  const selectedProgramme = form.programme
  const levelLabel = selectedProgramme.includes('Grades 1–9') ? 'Current School Grade' : selectedProgramme.includes('O/L') ? 'Current School Grade' : selectedProgramme.includes('A/L') ? 'A/L Subject Stream or Examination Year' : selectedProgramme.includes('Chess') ? 'Current Chess Playing Level' : 'Current Grade or Playing Level (optional)'
  const levelPlaceholder = selectedProgramme.includes('Grades 1–9') || selectedProgramme.includes('O/L') ? 'For example, Grade 8' : selectedProgramme.includes('A/L') ? 'For example, Maths stream / 2027' : selectedProgramme.includes('Chess') ? 'For example, Beginner or club player' : 'Add a grade or playing level if useful'
  const field = 'mt-1.5 min-h-12 w-full rounded-lg border border-slate-300 bg-white px-3.5 py-3 font-normal text-navy outline-none transition placeholder:text-slate-400 focus:border-[#1769ff] focus:ring-2 focus:ring-[#1769ff]/15'

  const send = event => {
    event.preventDefault()
    setNotice('')
    setFormError('')
    setPhoneError('')
    const normalizedPhone = form.phone.replace(/[\s().-]/g, '')
    if (!form.name.trim() || !form.phone.trim() || !form.age || !form.programme || (selectedProgramme !== 'General Enquiry' && !form.level.trim())) {
      setFormError('Please complete all required fields before continuing.')
      return
    }
    if (!Number.isInteger(Number(form.age)) || Number(form.age) < 1) {
      setFormError('Enter the student’s age in whole years.')
      return
    }
    if (!/^(?:0?7\d{8}|\+947\d{8})$/.test(normalizedPhone)) {
      setPhoneError('Enter a Sri Lankan mobile number, such as 071 543 7643 or +94 71 543 7643.')
      return
    }
    const message = [
      'Mathematics & Chess Coaching Enquiry',
      `Parent / Student Name: ${form.name.trim()}`,
      `Contact Phone: ${form.phone.trim()}`,
      `Student Age: ${form.age}`,
      `Programme: ${form.programme}`,
      form.level.trim() && `Current Grade / Playing Level: ${form.level.trim()}`,
      form.message.trim() && `Message: ${form.message.trim()}`,
    ].filter(Boolean).join('\n')
    const url = `https://wa.me/94715437643?text=${encodeURIComponent(message)}`
    setWhatsappUrl(url)
    setNotice('Your enquiry is ready. Open it in WhatsApp below, review the details, and press Send to complete it.')
  }

  return <section id="enquiry-form" className="scroll-mt-24 bg-[#f5f7fa] py-12 text-navy sm:py-16">
    <div className={`${wrap} grid items-start gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-14`}>
      <div><SectionEyebrow icon="math">SEND AN ENQUIRY</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">How can I help you?</h2><p className="mt-4 leading-7 text-slate-600">Share a few details about the student and the programme you are interested in. I’ll get back to you to discuss the next steps.</p><div className="mt-6 rounded-xl border border-[#40E0D0]/30 bg-white p-5"><p className="font-semibold text-navy">Your details stay in your message until you choose to send it.</p><p className="mt-2 text-sm leading-6 text-slate-600">This form prepares a WhatsApp message; it does not send or store your enquiry by itself.</p></div></div>
      <form noValidate onSubmit={send} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_16px_45px_#061a330c] sm:p-7 lg:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-sm font-semibold text-navy">Parent / Student Name<input autoComplete="name" required value={form.name} onChange={set('name')} className={field} placeholder="Your name" /></label>
          <label className="text-sm font-semibold text-navy">Contact Phone Number<input autoComplete="tel" inputMode="tel" type="tel" required value={form.phone} onChange={set('phone')} className={`${field} ${phoneError ? 'border-rose-500 focus:border-rose-500 focus:ring-rose-500/15' : ''}`} placeholder="071 543 7643" aria-invalid={Boolean(phoneError)} aria-describedby={phoneError ? 'contact-phone-error' : undefined} />{phoneError && <span id="contact-phone-error" className="mt-1 block text-xs font-medium text-rose-700" role="alert">{phoneError}</span>}</label>
          <label className="text-sm font-semibold text-navy">Student Age<input required type="number" inputMode="numeric" min="1" value={form.age} onChange={set('age')} className={field} placeholder="Age in years" /></label>
          <label className="text-sm font-semibold text-navy">Programme Interested In<select required value={form.programme} onChange={event => { setForm(current => ({ ...current, programme: event.target.value, level: '' })); setFormError(''); setNotice('') }} className={field}><option value="" disabled>Select a programme</option>{programmeOptions.map(programme => <option key={programme}>{programme}</option>)}</select></label>
          <label className="text-sm font-semibold text-navy sm:col-span-2">{levelLabel}<input required={Boolean(selectedProgramme && selectedProgramme !== 'General Enquiry')} value={form.level} onChange={set('level')} className={field} placeholder={levelPlaceholder} /></label>
          <label className="text-sm font-semibold text-navy sm:col-span-2">Message / Additional Information<textarea rows="4" value={form.message} onChange={set('message')} className={`${field} resize-y`} placeholder="Tell me what you would like help with." /></label>
        </div>
        {formError && <p className="mt-4 text-sm font-medium text-rose-700" role="alert">{formError}</p>}
        {notice && <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm leading-6 text-emerald-900" role="status"><p>{notice}</p>{whatsappUrl && <a className="mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 px-4 py-2.5 font-semibold text-white transition hover:from-blue-500 hover:to-sky-300" href={whatsappUrl}><ContactIcon type="whatsapp" className="size-4" />Open prepared WhatsApp message <Arrow diagonal /></a>}</div>}
        <button type="submit" className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-navy px-5 py-3 font-semibold text-white transition hover:bg-[#1769ff]">Prepare WhatsApp Enquiry <Arrow diagonal /></button>
      </form>
    </div>
  </section>
}

function ContactIcon({ type, className = 'size-5' }) {
  const icon = {
    phone: <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.8L7.7 9.6a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.8-.6l2.8.5a2 2 0 0 1 2.4 2.7Z"/>,
    whatsapp: <><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8.5 8.2c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4-.1.6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.6.8"/></>,
    grades: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5z"/><path d="M4 16.5A2.5 2.5 0 0 1 6.5 14H20M8 7h8M8 10h6"/></>,
    ol: <><path d="M4 20V4m0 16h17"/><path d="M6 17c3-1 3-7 7-9s5-2 8-2"/><circle cx="13" cy="8" r="1.5"/></>,
    al: <><path d="M4 19h16M7 16l5-11 5 11M9 12h6"/><path d="M18 7h3m-1.5-1.5v3"/></>,
    chess: <><path d="M5 21h14M7 18h10l-1-3c2-2 4-5 3-8-1-3-4-4-7-3l-3 4-3 2 3 3-2 2z"/><path d="M10 7h.01"/></>,
    location: <><path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h4"/></>,
    personal: <><circle cx="9" cy="8" r="3"/><path d="M3 20v-1a6 6 0 0 1 12 0v1M17 11a3 3 0 1 0 0-6m4 15v-1a6 6 0 0 0-3-5"/></>,
    learning: <><path d="M4 5h16v14H4zM8 9h8M8 13h6"/><path d="m15 17 2 2 4-4"/></>,
    thinking: <><path d="M9 18h6m-5 3h4m-2-18a7 7 0 0 0-4 12.7c.8.5 1 1.3 1 2.3h6c0-1 .2-1.8 1-2.3A7 7 0 0 0 12 3Z"/><path d="M9 9a3 3 0 0 1 3-3"/></>,
  }[type]
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className}>{icon}</svg>
}

function ContactPreview({ language = 'en' }) {
  const si = language === 'si'
  return <section id="contact" className="relative isolate overflow-hidden bg-[#f5f7fa] py-12 text-navy lg:py-16">
    <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-0 size-[30rem] rounded-full border border-white/30" />
    <div className={`${wrap} relative`}>
      <div className="mb-10 max-w-2xl lg:mb-14">
        <p className="text-xs font-bold tracking-[0.2em] text-navy/70">{si ? 'සම්බන්ධතා / විමසීම්' : 'CONTACT / ENQUIRIES'}</p>
        <h2 className="mt-4 font-serif text-4xl leading-tight sm:text-5xl lg:text-6xl">{si ? 'ඔබේ ඊළඟ පියවර සැලසුම් කරමු.' : 'Let’s plan your next step.'}</h2>
        <p className="mt-4 max-w-xl text-base leading-7 text-navy/75 sm:text-lg">{si ? 'ගණිත පන්ති හෝ චෙස් පුහුණුව ගැන විමසන්න. අමතන්න, ආරම්භ කිරීමට සුදුසු මඟ සොයාගැනීමට අපි උදව් කරන්නම්.' : 'Ask about mathematics classes or chess coaching. Call directly and we can help you find the right place to start.'}</p>
      </div>
      <div className="grid items-stretch gap-5 lg:grid-cols-[1.05fr_.95fr] lg:gap-7">
        <div className="rounded-2xl bg-navy-dark p-6 text-white shadow-[0_24px_60px_#00143330] sm:p-9 lg:p-11">
          <div className="flex items-center justify-between gap-4">
            <div><p className="text-xs font-bold tracking-[0.2em] text-[#7dd3fc]">{si ? 'අමතන්න හෝ පණිවිඩයක් එවන්න' : 'CALL OR MESSAGE'}</p><h3 className="mt-3 font-serif text-2xl sm:text-3xl">{si ? 'පන්ති ගැන කතා කරමු' : 'Talk about classes'}</h3></div>
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-full bg-white/10 text-xl text-[#7dd3fc]">↗</span>
          </div>
          <p className="mt-3 max-w-md leading-7 text-slate-300">{si ? 'ඇමතුමක් සඳහා අංක දෙකෙන් එකක් තෝරන්න. පන්ති විමසීම් සඳහා අංක දෙකම භාවිතා කළ හැකිය.' : 'Choose either number to call. Both are available for class enquiries.'}</p>
          <div className="mt-7 grid justify-items-center gap-3">
            { [['+94715437643', '071 543 7643'], ['+94772487643', '077 248 7643']].map(([tel, label]) => <div key={tel} className="inline-flex items-center justify-center gap-4 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-3 transition hover:border-sky-300/70 hover:bg-white/[0.08]">
              <div className="flex shrink-0 items-center gap-2.5">
                <a aria-label={`Call ${label}`} title="Call" href={`tel:${tel}`} className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 text-[#7dd3fc] transition hover:border-[#7dd3fc]/50 hover:bg-white/10 sm:size-11"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.4 19.4 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7l.5 2.8a2 2 0 0 1-.6 1.8L7.7 9.6a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 1.8-.6l2.8.5a2 2 0 0 1 1.7 2.7z" /></svg></a>
                <a aria-label={`WhatsApp ${label}`} title="WhatsApp" href={`https://wa.me/${tel.replace('+', '')}`} target="_blank" rel="noreferrer" className="grid size-10 shrink-0 place-items-center rounded-xl border border-white/15 text-[#5bf0a2] transition hover:border-[#5bf0a2]/50 hover:bg-white/10 sm:size-11"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="size-5"><path d="M20.5 11.5a8.5 8.5 0 0 1-12.6 7.4L3 20l1.2-4.7A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8.5 8.2c.3-.6.6-.6.9-.6h.5c.2 0 .4.1.5.4l.7 1.7c.1.2.1.4-.1.6l-.6.7c-.2.2-.2.4-.1.6.5.9 1.2 1.5 2.1 2 .2.1.4.1.6-.1l.8-.9c.2-.2.4-.2.6-.1l1.6.8c.2.1.3.3.3.5 0 .4-.2 1-.6 1.3-.4.4-1 .6-1.7.5-1.1-.2-2.4-.8-3.6-1.9-1-.9-1.8-2.1-2-3.1-.2-.9 0-1.8.4-2.4Z"/></svg></a>
              </div>
              <span className="min-w-0 text-center font-sans text-base font-semibold tracking-[0.04em] tabular-nums text-white sm:text-lg">{label}</span>
            </div>)}
          </div>
        </div>
        <div className="flex flex-col justify-between rounded-2xl border border-navy/10 bg-white/75 p-6 shadow-[0_18px_50px_#00296612] backdrop-blur sm:p-9 lg:p-11">
          <div>
            <p className="text-xs font-bold tracking-[0.2em] text-navy/60">{si ? 'පන්ති තොරතුරු' : 'CLASS INFORMATION'}</p>
            <div className="mt-6 flex gap-4 border-b border-navy/10 pb-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-100 text-lg text-navy">⌖</span>
              <div><h3 className="font-serif text-2xl">{si ? 'ස්ථානය' : 'Location'}</h3><p className="mt-2 leading-7 text-slate-600">{si ? 'ඉගැන්වීමේ ස්ථානය තහවුරු කරමින් පවතී. නවතම තොරතුරු සඳහා අමතන්න.' : 'Teaching location is being confirmed. Call for the latest details.'}</p></div>
            </div>
            <div className="flex gap-4 py-6">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-blue-100 text-lg text-navy">✦</span>
              <div><h3 className="font-serif text-2xl">{si ? 'ගණිතය සහ චෙස්' : 'Mathematics & chess'}</h3><p className="mt-2 leading-7 text-slate-600">{si ? 'පාසල් ගණිතයේ සිට චෙස් පුහුණුව දක්වා සිසුන්ට සහ පවුල්වලට සහායක ඉගෙනුමක්.' : 'Supportive learning for students and families, from school mathematics to chess coaching.'}</p></div>
            </div>
          </div>
          <a href="tel:+94715437643" className="mt-5 inline-flex min-h-12 items-center justify-center gap-3 self-start rounded-full bg-gradient-to-r from-emerald-500 via-emerald-500 to-green-600 px-6 py-3 text-sm font-semibold text-white shadow-md shadow-emerald-950/25 transition hover:-translate-y-0.5 hover:from-emerald-400 hover:to-green-500">{si ? 'විමසීමට අමතන්න' : 'Call to enquire'} <Arrow diagonal /></a>
        </div>
      </div>
    </div>
  </section>
}

const contactNumbers = [
  { international: '+94715437643', display: '071 543 7643' },
  { international: '+94772487643', display: '077 248 7643' },
]

function Contact({ language = 'en' }) {
  const si = language === 'si'
  if (si) return <>
    <section className="bg-navy-dark py-14 text-white sm:py-20"><div className={wrap}><SectionEyebrow icon="math">සම්බන්ධතා සහ විමසීම්</SectionEyebrow><h1 className="mt-5 max-w-4xl font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02]">ඔබගේ ඊළඟ පියවර <em className="text-gold">සැලසුම් කරමු.</em></h1><p className="mt-5 max-w-3xl text-lg leading-8 text-slate-300">ගණිත පන්ති හෝ චෙස් පුහුණුව ගැන ප්‍රශ්න තිබේද? ඔබගේ ඉගෙනුම් අරමුණු සහ සුදුසු වැඩසටහන පිළිබඳ කතා කිරීමට අප අමතන්න.</p><div className="mt-8 flex flex-wrap gap-3"><a href="tel:+94715437643" className="rounded-lg bg-amber-500 px-5 py-3 font-bold text-navy-dark">දැන් අමතන්න</a><a href="https://wa.me/94715437643" target="_blank" rel="noreferrer" className="rounded-lg border border-white/25 px-5 py-3">WhatsApp පණිවිඩයක් යවන්න</a></div></div></section>
    <section className="bg-navy py-12 text-white"><div className={wrap}><h2 className="font-serif text-3xl">පන්ති පිළිබඳ විමසන්න</h2><p className="mt-3 text-slate-300">පහත අංකයකට අමතන්න හෝ WhatsApp පණිවිඩයක් එවන්න.</p><div className="mt-6 grid gap-4 sm:grid-cols-2">{contactNumbers.map(({international,display})=><article key={international} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-white/10 p-5"><a href={`tel:${international}`} className="text-2xl font-semibold">{display}</a><div className="flex gap-3"><a href={`tel:${international}`} className="rounded-lg bg-white/10 px-4 py-2">අමතන්න</a><a href={`https://wa.me/${international.replace(/\D/g, '')}`} target="_blank" rel="noreferrer" className="rounded-lg border border-emerald-300/30 px-4 py-2">WhatsApp</a></div></article>)}</div></div></section>
    <section className="bg-white py-14"><div className={wrap}><h2 className={h2}>ඔබට ගැළපෙන ඉගෙනුම් වැඩසටහන තෝරන්න.</h2><p className="mt-4 text-slate-600">ශිෂ්‍යයාගේ ඉගෙනුම් අවශ්‍යතාවයට ගැළපෙන වැඩසටහනක් පිළිබඳ විමසන්න.</p><div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[['1–9 ශ්‍රේණි ගණිතය','මූලික සංකල්ප, ගණනය කිරීමේ හැකියාව සහ පාසල් විභාග සඳහා සූදානම.','/mathematics/grades-1-9'],['සාමාන්‍ය පෙළ ගණිතය','විෂය නිර්දේශය, විභාග සූදානම සහ පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා.','/mathematics/ordinary-level'],['උසස් පෙළ සංයුක්ත ගණිතය','ශුද්ධ හා ව්‍යවහාරික ගණිතය සහ ස්වාධීන ගැටලු විසඳීම.','/mathematics/advanced-level'],['චෙස් පුහුණුව','ආරම්භක මූලධර්මයේ සිට උසස් උපායමාර්ග සහ තරග සූදානම දක්වා.','/chess-coaching']].map(([title,copy,to])=><article key={to} className="flex flex-col rounded-xl border bg-[#f8fafc] p-5"><h3 className="font-serif text-xl text-navy">{title}</h3><p className="mt-3 flex-1 leading-6 text-slate-600">{copy}</p><AppLink to={to} className="mt-5 font-semibold text-blue-700">වැඩි විස්තර <Arrow diagonal /></AppLink></article>)}</div></div></section>
    <section className="bg-[#f5f7fa] py-12"><div className={wrap}><h2 className="font-serif text-3xl text-navy">පන්ති පැවැත්වෙන ස්ථානය</h2><p className="mt-3 max-w-3xl leading-7 text-slate-600">ඉගැන්වීමේ ස්ථානය පිළිබඳ තොරතුරු තහවුරු වෙමින් පවතී. නවතම තොරතුරු සහ පන්ති සැකසුම් දැනගැනීමට කරුණාකර සෘජුවම අමතන්න.</p><a href="tel:+94715437643" className="mt-5 inline-block rounded-lg bg-navy px-5 py-3 text-white">විමසීමට අමතන්න</a></div></section>
  </>
  const programmes = [
    { icon: 'grades', label: 'PROGRAMME 01 · GRADES 1–9', title: 'Build strong foundations.', copy: 'Mathematics learning focused on understanding basic concepts, developing calculation skills and preparing for school Term Tests and Year-End Examinations.', href: '/mathematics/grades-1-9', link: 'Explore Grades 1–9' },
    { icon: 'ol', label: 'PROGRAMME 02 · G.C.E. O/L', title: 'Prepare with confidence.', copy: 'Structured O/L Mathematics learning, syllabus coverage, examination preparation and dedicated past paper discussions.', href: '/mathematics/ordinary-level', link: 'Explore O/L Mathematics' },
    { icon: 'al', label: 'PROGRAMME 03 · G.C.E. A/L', title: 'Think deeper. Aim higher.', copy: 'Combined Mathematics learning covering Pure and Applied Mathematics, with a focus on independent thinking and A/B examination goals.', href: '/mathematics/advanced-level', link: 'Explore A/L Mathematics' },
    { icon: 'chess', label: 'PROGRAMME 04 · CHESS COACHING', title: 'Think beyond the board.', copy: 'Chess coaching for children and young adults up to 20 years old, from beginner fundamentals to advanced strategy and competitive preparation.', href: '/chess-coaching', link: 'Explore Chess Coaching' },
  ]
  const contactReasons = [
    ['personal', 'Personal Attention', 'Learning guidance based on each student’s current understanding, ability and progress.'],
    ['learning', 'Meaningful Learning', 'Focus on understanding concepts, developing practical skills and building confidence.'],
    ['thinking', 'Thinking Beyond', 'Encouraging logical reasoning, independent thinking and problem-solving beyond examinations.'],
  ]
  const simpleWhatsAppMessage = encodeURIComponent('Hello, I would like to ask about Mathematics classes and Chess Coaching.')

  return <>
    <section className="relative overflow-hidden bg-navy-dark text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 -top-36 size-[34rem] rounded-full border border-[#40E0D0]/10" />
      <div className={`${wrap} relative grid items-center gap-8 py-12 sm:py-16 lg:grid-cols-[1.15fr_.85fr] lg:gap-14 lg:py-20`}>
        <div><SectionEyebrow icon="math">CONTACT / ENQUIRIES</SectionEyebrow><h1 className="mt-5 max-w-3xl font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02] tracking-tight">Let’s plan your <em className="text-gold">next step.</em></h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300">Have questions about mathematics classes or chess coaching? Get in touch to discuss your learning goals, find the right programme and learn more about available class arrangements.</p><div className="mt-8 flex flex-wrap gap-3"><a href="tel:+94715437643" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 via-emerald-500 to-green-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-950/25 transition hover:-translate-y-0.5 hover:from-emerald-400 hover:to-green-500"><ContactIcon type="phone" />Call Now</a><a href="#enquiry-form" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#40E0D0]/60 hover:bg-white/[0.06]">Send an Enquiry <span aria-hidden="true">↓</span></a></div></div>
        <aside className="rounded-2xl border border-white/10 bg-white/[0.04] p-6 sm:p-8"><p className="text-xs font-bold tracking-[0.2em] text-[#b7fbf4]">START WITH A CONVERSATION</p><h2 className="mt-4 font-serif text-2xl leading-snug sm:text-3xl">Find a programme that fits the student.</h2><p className="mt-3 leading-7 text-slate-300">Talk through goals, current level and class arrangements for Mathematics or Chess Coaching.</p><div className="mt-6 flex flex-wrap gap-2"><span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300">Mathematics</span><span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300">Chess Coaching</span><span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs text-slate-300">Individual or group</span></div></aside>
      </div>
    </section>

    <section className="bg-navy py-12 text-white sm:py-16">
      <div className={wrap}><div className="max-w-3xl"><SectionEyebrow icon="phone">CALL OR MESSAGE</SectionEyebrow><h2 className="mt-4 font-serif text-3xl sm:text-4xl">Let’s talk about your learning goals.</h2><p className="mt-4 leading-7 text-slate-300">Choose either contact number for class enquiries. Feel free to call or message to discuss suitable learning programmes and arrangements.</p></div>
        <div className="mt-7 divide-y divide-white/10 overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04]">{contactNumbers.map(({ international, display }) => {
          const whatsappNumber = international.replace(/\D/g, '')
          return <article key={international} className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6"><div><p className="text-xs font-bold tracking-[0.18em] text-slate-400">CLASS ENQUIRIES</p><a href={`tel:${international}`} aria-label={`Call ${display}`} className="mt-2 inline-flex text-2xl font-semibold tracking-wide text-white tabular-nums transition hover:text-[#b7fbf4] sm:text-3xl">{display}</a></div><div className="flex flex-wrap gap-3"><a href={`tel:${international}`} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 via-emerald-500 to-green-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-950/25 transition hover:-translate-y-0.5 hover:from-emerald-400 hover:to-green-500"><ContactIcon type="phone" />Call</a><a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 px-4 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-950/25 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-sky-300"><ContactIcon type="whatsapp" />WhatsApp (if available)</a></div></article>
        })}</div><p className="mt-4 text-xs leading-5 text-slate-400">WhatsApp links open only if the number is registered with WhatsApp.</p>
      </div>
    </section>

    <Enquiry />

    <section className="bg-white py-12 sm:py-16">
      <div className={wrap}><div className="max-w-3xl"><SectionEyebrow icon="grades">CLASS INFORMATION</SectionEyebrow><h2 className="mt-4 font-serif text-3xl text-navy sm:text-4xl">Find the right place to start.</h2><p className="mt-4 leading-7 text-slate-600">Explore the programme that best matches the student’s interests and next learning goals.</p></div><div className="mt-7 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{programmes.map(programme => <article key={programme.href} className="group flex flex-col rounded-xl border border-slate-200 bg-[#f8fafc] p-5 transition hover:-translate-y-1 hover:border-[#40E0D0]/50 hover:shadow-lg"><span className="grid size-11 place-items-center rounded-xl bg-[#40E0D0]/12 text-navy"><ContactIcon type={programme.icon} /></span><p className="mt-5 text-[0.62rem] font-bold tracking-[0.14em] text-[#1769ff]">{programme.label}</p><h3 className="mt-2 font-serif text-xl leading-snug text-navy">{programme.title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{programme.copy}</p><AppLink to={programme.href} className="mt-5 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-navy transition group-hover:text-[#1769ff]">{programme.link} <Arrow diagonal /></AppLink></article>)}</div></div>
    </section>

    <section className="bg-[#f5f7fa] py-12 sm:py-16"><div className={`${wrap} grid gap-7 lg:grid-cols-[.9fr_1.1fr]`}>
      <article className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8"><span className="grid size-11 place-items-center rounded-xl bg-[#40E0D0]/15 text-navy"><ContactIcon type="location" /></span><p className={`${eyebrow} mt-4`}>CLASS LOCATION</p><h2 className="mt-3 font-serif text-2xl text-navy">Location information</h2><p className="mt-3 leading-7 text-slate-600">Teaching location arrangements are currently being confirmed. Please contact me directly for the latest information about class locations and available arrangements.</p><p className="mt-4 rounded-lg bg-[#f5f7fa] p-3 text-sm font-medium text-slate-600">Teaching location is being confirmed. Call for the latest details.</p></article>
      <div className="rounded-2xl bg-navy-dark p-6 text-white sm:p-8"><SectionEyebrow icon="thinking">WHY GET IN TOUCH?</SectionEyebrow><h2 className="mt-4 font-serif text-2xl sm:text-3xl">More than just classes.</h2><div className="mt-5 grid gap-4 sm:grid-cols-3">{contactReasons.map(([icon, title, copy]) => <article key={title} className="rounded-xl border border-white/10 bg-white/[0.035] p-4"><span className="grid size-9 place-items-center rounded-lg bg-[#40E0D0]/10 text-[#b7fbf4]"><ContactIcon type={icon} /></span><h3 className="mt-3 font-semibold">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{copy}</p></article>)}</div></div>
    </div></section>

    <section className="bg-navy-dark py-12 text-white sm:py-16"><div className={`${wrap} flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/10 bg-white/[0.035] p-6 sm:p-8 lg:flex-row lg:items-center lg:p-10`}><div><p className="text-xs font-bold tracking-[0.18em] text-[#b7fbf4]">START WITH A CONVERSATION</p><h2 className="mt-3 max-w-3xl font-serif text-3xl leading-tight sm:text-4xl">Every great learning journey starts with a conversation.</h2><p className="mt-3 max-w-2xl leading-7 text-slate-300">Whether you’re looking for mathematics support or a structured chess learning programme, feel free to get in touch.</p></div><div className="flex flex-wrap gap-3"><a href="tel:+94715437643" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-emerald-500 via-emerald-500 to-green-600 px-5 py-3 text-sm font-bold text-white shadow-md shadow-emerald-950/25 transition hover:-translate-y-0.5 hover:from-emerald-400 hover:to-green-500"><ContactIcon type="phone" />Call Now</a><a href={`https://wa.me/94715437643?text=${simpleWhatsAppMessage}`} target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 via-blue-500 to-sky-400 px-5 py-3 text-sm font-semibold text-white shadow-md shadow-blue-950/25 transition hover:-translate-y-0.5 hover:from-blue-500 hover:to-sky-300"><ContactIcon type="whatsapp" />WhatsApp (if available)</a></div></div></section>
  </>
}

function Footer({ language = 'en' }) {
  const si = language === 'si'
  return <footer className="site-chrome fixed inset-x-0 bottom-0 z-40 border-t border-sky-300/15 py-3 text-xs text-slate-300 shadow-[0_-12px_40px_#020b1880] sm:py-2.5"><div className={`${wrap} text-white`}>
    <div className="flex flex-col items-center gap-2 sm:flex-row sm:flex-wrap sm:justify-between sm:gap-x-4 sm:gap-y-2">
      <p className="footer-tagline text-center text-xs font-semibold sm:text-left sm:text-sm">{si ? 'පැහැදිලිව ඉගෙන ගන්න. සීමාවෙන් ඔබ්බට සිතන්න.' : 'Learn with clarity. Think beyond.'}</p>
      <div role="group" aria-label="Explore, Focus, Progress" className="flex items-center gap-3 sm:mx-auto sm:gap-4">
        <span className="inline-flex items-center gap-2 text-[0.58rem] font-bold tracking-[0.14em] text-slate-200"><span aria-hidden="true" className="signal-bubble signal-red" />EXPLORE</span>
        <span className="inline-flex items-center gap-2 text-[0.58rem] font-bold tracking-[0.14em] text-slate-200"><span aria-hidden="true" className="signal-bubble signal-yellow" />FOCUS</span>
        <span className="inline-flex items-center gap-2 text-[0.58rem] font-bold tracking-[0.14em] text-slate-200"><span aria-hidden="true" className="signal-bubble signal-green" />PROGRESS</span>
      </div>
      <div role="group" aria-label={si ? 'දුරකථන අංක' : 'Call a mobile number'} className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto">
        {contactNumbers.map(({ international, display }) => <a key={international} href={`tel:${international}`} aria-label={si ? `${display} අමතන්න` : `Call ${display}`} className="inline-flex min-h-10 min-w-0 items-center justify-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 text-xs font-semibold tabular-nums text-slate-100 transition hover:border-[#40E0D0]/40 hover:bg-white/[0.09] sm:px-2"><ContactIcon type="phone" className="size-4 shrink-0" />{display}</a>)}
      </div>
      <p className="footer-motto hidden text-[0.65rem] text-slate-400 2xl:block">{si ? 'සීමාවෙන් ඔබ්බට සිතන අයෙකු වීමේ මාවත.' : 'The road to becoming a thinker beyond the frame.'}</p>
      <p className="text-center text-[0.65rem] sm:ml-auto sm:text-left sm:text-xs">© {new Date().getFullYear()} W.M.H.S. Wickramarathana</p>
    </div>
  </div></footer>
}
function PageIntro({ eyebrow: label, title, copy }) {
  return <section className="bg-[#f5f7fa] py-10 sm:py-12"><div className={wrap}><p className="inline-flex max-w-full items-center rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-[0.68rem] font-extrabold leading-tight tracking-[0.14em] text-[#1452c5] shadow-sm sm:text-xs">{label}</p><h1 className="mt-5 max-w-4xl font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02] text-navy">{title}</h1><p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">{copy}</p></div></section>
}

const mathProgrammeRoutes = ['/mathematics/grades-1-9', '/mathematics/ordinary-level', '/mathematics/advanced-level']
const mathAudiences = ['Primary and middle-school learners', 'Students preparing for G.C.E. O/L', 'Students preparing for G.C.E. A/L']
const mathProgrammeVisuals = [
  { label: 'BUILD THE BASICS', tone: 'bg-[#eaf8f5] text-emerald-800', type: 'foundations' },
  { label: 'PREPARE WITH PURPOSE', tone: 'bg-[#edf3ff] text-blue-800', type: 'ol' },
  { label: 'PURE + APPLIED', tone: 'bg-[#e9f3f8] text-navy', type: 'al' },
]
const mathAbilities = [
  ['pattern', 'Logical Thinking', 'Understand relationships, patterns and mathematical principles.'],
  ['choice', 'Critical Thinking', 'Evaluate different approaches and choose suitable solutions.'],
  ['steps', 'Analytical Reasoning', 'Break complex problems into smaller, understandable steps.'],
  ['solve', 'Independent Problem-Solving', 'Build confidence in approaching unfamiliar challenges.'],
  ['curiosity', 'Mathematical Curiosity', 'Discover the theories and applications behind mathematics.'],
]
const mathLearningStages = [
  ['UNDERSTAND', 'Learn concepts through clear explanations and meaningful examples.'],
  ['PRACTISE', 'Reinforce understanding through guided exercises and structured questions.'],
  ['THINK', 'Develop independent reasoning and explore different problem-solving methods.'],
  ['IMPROVE', 'Review mistakes, revise concepts and strengthen examination performance.'],
]

function MathProgrammeVisual({ type, label, tone }) {
  return <div className={`relative grid h-40 place-items-center overflow-hidden rounded-xl ${tone}`}>
    {type === 'foundations' && <svg aria-hidden="true" viewBox="0 0 320 150" className="h-full w-full"><path d="M70 112 132 34l62 78H70Z" fill="none" stroke="currentColor" strokeWidth="3" opacity=".7"/><circle cx="220" cy="77" r="36" fill="none" stroke="currentColor" strokeWidth="3" opacity=".55"/><path d="M220 41v72M184 77h72M132 34v78M70 112h124" stroke="currentColor" strokeWidth="2" opacity=".4"/><rect x="86" y="55" width="92" height="55" rx="8" fill="white" opacity=".65"/><text x="132" y="88" textAnchor="middle" fill="currentColor" fontSize="20" fontFamily="serif">3 × 4 = 12</text></svg>}
    {type === 'ol' && <svg aria-hidden="true" viewBox="0 0 320 150" className="h-full w-full"><path d="M52 118h220M82 132V18" stroke="currentColor" strokeWidth="2" opacity=".55"/><path d="M90 105c28-6 42-20 55-42 12-20 30-31 70-35" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round"/><path d="m209 23 10 5-9 7" fill="none" stroke="currentColor" strokeWidth="2"/><circle cx="145" cy="64" r="6" fill="white" stroke="currentColor" strokeWidth="3"/><text x="198" y="112" fill="currentColor" fontSize="20" fontFamily="serif">y = mx + c</text></svg>}
    {type === 'al' && <svg aria-hidden="true" viewBox="0 0 320 150" className="h-full w-full"><path d="M48 116h220M78 132V18" stroke="currentColor" strokeWidth="2" opacity=".55"/><path d="M84 112c34-4 45-56 88-56s51 45 92 48" fill="none" stroke="currentColor" strokeWidth="3.5"/><path d="M104 104v-22m-7 7 7-7 7 7m125 12V66m-7 7 7-7 7 7" fill="none" stroke="currentColor" strokeWidth="2.5"/><circle cx="172" cy="56" r="5" fill="white" stroke="currentColor" strokeWidth="2"/><text x="99" y="35" fill="currentColor" fontSize="17" fontFamily="serif">f(x)</text><text x="220" y="43" fill="currentColor" fontSize="16" fontFamily="serif">F = ma</text></svg>}
    <span className="absolute bottom-3 left-4 rounded-full bg-white/75 px-3 py-1 text-[0.62rem] font-bold tracking-[0.16em]">{label}</span>
  </div>
}

function MathematicsHeroVisual({ language = 'en' }) {
  const si = language === 'si'
  return <div className="relative mx-auto w-full max-w-xl overflow-hidden rounded-3xl border border-white/10 bg-white/[0.035] p-5 shadow-2xl sm:p-8">
    <div className="absolute -right-8 -top-12 size-48 rounded-full border border-[#40E0D0]/15" aria-hidden="true" />
    <div className="relative flex items-center justify-between"><div><p className="text-[0.65rem] font-bold tracking-[0.2em] text-[#b7fbf4]">EXPLORE · REASON · UNDERSTAND</p><p className="mt-2 text-sm text-slate-400">One idea connects to another.</p></div><span className="grid size-11 place-items-center rounded-xl border border-white/10 bg-white/[0.05] font-serif text-2xl text-[#b7fbf4]" aria-hidden="true">∑</span></div>
    <svg role="img" aria-label="A geometric construction, coordinate graph and equation connected together" viewBox="0 0 480 280" className="relative mt-5 w-full"><defs><pattern id="math-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#ffffff" strokeOpacity=".08" strokeWidth="1"/></pattern></defs><rect width="480" height="280" rx="18" fill="url(#math-grid)"/><path d="M58 220 130 90l72 130H58Z" fill="#40E0D0" fillOpacity=".08" stroke="#40E0D0" strokeOpacity=".7" strokeWidth="2"/><circle cx="130" cy="174" r="42" fill="none" stroke="#fbbf24" strokeOpacity=".8" strokeWidth="2"/><path d="M260 220h170M280 238V52" stroke="#dbeafe" strokeOpacity=".5" strokeWidth="2"/><path d="M290 204c34-10 40-85 83-106 20-10 35-14 56-16" fill="none" stroke="#60a5fa" strokeWidth="4" strokeLinecap="round"/><circle cx="373" cy="98" r="6" fill="#fbbf24"/><text x="76" y="66" fill="#dbeafe" fontSize="20" fontFamily="serif">a² + b² = c²</text><text x="300" y="254" fill="#b7fbf4" fontSize="17" fontFamily="serif">f(x) → reason → result</text></svg>
  </div>
}

function MathematicsPage({ language = 'en' }) {
  const si = language === 'si'
  const localizedProgrammes = [sinhalaCourseDetails.grade, sinhalaCourseDetails.ol, sinhalaCourseDetails.al]
  const localizedAbilities = [
    ['pattern', 'තාර්කික චින්තනය', 'සම්බන්ධතා, රටා සහ ගණිත මූලධර්ම අවබෝධ කරගන්න.'], ['choice', 'විවේචනාත්මක චින්තනය', 'විවිධ ක්‍රම ඇගයීමට ලක් කර සුදුසු විසඳුම් තෝරන්න.'], ['steps', 'විශ්ලේෂණාත්මක තර්කනය', 'සංකීර්ණ ගැටලු තේරුම්ගත හැකි කුඩා පියවරවලට වෙන් කරන්න.'], ['solve', 'ස්වාධීන ගැටලු විසඳීම', 'නුහුරු අභියෝගවලට මුහුණ දීමේ විශ්වාසය ගොඩනඟන්න.'], ['curiosity', 'ගණිත කුතුහලය', 'ගණිතයේ න්‍යායන් සහ භාවිතයන් සොයාගන්න.'],
  ]
  const localizedStages = [['අවබෝධ කරගන්න', 'පැහැදිලි විස්තර සහ අර්ථවත් උදාහරණ මඟින් සංකල්ප ඉගෙන ගන්න.'], ['පුහුණු වන්න', 'මඟපෙන්වූ අභ්‍යාස සහ ක්‍රමානුකූල ප්‍රශ්න මඟින් අවබෝධය තහවුරු කරගන්න.'], ['සිතන්න', 'ස්වාධීන තර්කනය සහ විවිධ ගැටලු විසඳීමේ ක්‍රම වර්ධනය කරගන්න.'], ['දියුණු වන්න', 'වැරදි සමාලෝචනය කර, සංකල්ප නැවත අධ්‍යයනය කර, විභාග ප්‍රතිඵල ශක්තිමත් කරගන්න.']]
  return <>
    <section className="relative overflow-hidden bg-navy-dark text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -left-48 -top-48 size-[34rem] rounded-full border border-[#40E0D0]/10" />
      <div className={`${wrap} relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-20`}>
        <div><SectionEyebrow icon="math">{si ? 'ගණිත ඉගෙනුම' : 'MATHEMATICS LEARNING'}</SectionEyebrow><h1 className="mt-5 max-w-3xl font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02] tracking-tight">{si ? <>ගණිතය අවබෝධ කරගන්න.<br /><em className="text-gold">ස්වාධීනව සිතන්න.</em><br />තවත් ඉදිරියට යන්න.</> : <>Understand mathematics.<br /><em className="text-gold">Think independently.</em><br />Go beyond.</>}</h1><p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">{si ? 'ප්‍රාථමික පදනමේ සිට උසස් පෙළ සංයුක්ත ගණිතය දක්වා ශ්‍රී ලාංකික පාසල් සිසුන් සඳහා ක්‍රමානුකූල ගණිත අධ්‍යාපනය. අර්ථවත් ඉගෙනුම තුළින් සංකල්ප අවබෝධය, තාර්කික තර්කනය සහ ස්වාධීනව ගැටලු විසඳීමේ හැකියාව වර්ධනය කරගන්න.' : 'Structured mathematics education for Sri Lankan school students, from primary foundations to Advanced Level Combined Mathematics. Develop conceptual understanding, logical reasoning and independent problem-solving abilities through meaningful learning.'}</p><div className="mt-8 flex flex-wrap gap-3"><a href="#math-programmes" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-navy-dark transition hover:-translate-y-0.5 hover:brightness-110">{si ? 'ගණිත වැඩසටහන් බලන්න' : 'Explore Mathematics Programmes'} <Arrow /></a><AppLink to="/contact" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#40E0D0]/60 hover:bg-white/[0.06]">{si ? 'පන්ති සඳහා සම්බන්ධ වන්න' : 'Contact for Classes'}</AppLink></div></div>
        <MathematicsHeroVisual language={language} />
      </div>
    </section>

    <section id="math-programmes" className="scroll-mt-20 bg-[#f5f7fa] py-12 sm:py-16 lg:py-20">
      <div className={wrap}><div className="max-w-3xl"><SectionEyebrow icon="math">{si ? 'ඉගෙනුම් වැඩසටහන් තුනක්' : 'THREE LEARNING PROGRAMMES'}</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight text-navy sm:text-4xl">{si ? 'සෑම අදියරකටම පැහැදිලි මඟක්.' : 'A clear path for every stage.'}</h2><p className="mt-4 leading-7 text-slate-600">{si ? 'සිසුවාගේ වත්මන් මට්ටම, ඉගෙනුම් ඉලක්ක සහ ඉදිරි පියවර අනුව සකස් කළ වැඩසටහනක් තෝරන්න.' : 'Choose a programme shaped around the student’s current level, learning goals and next steps.'}</p></div>
        <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-3">
          {mathProgrammeRoutes.map((route, index) => { const programme = si ? localizedProgrammes[index] : courseDetails[route]; const visual = si ? { ...mathProgrammeVisuals[index], label: ['මූලික කරුණු ගොඩනඟන්න', 'අරමුණින් සූදානම් වන්න', 'ශුද්ධ + ව්‍යවහාරික'][index] } : mathProgrammeVisuals[index]; return <article key={route} className={`flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:shadow-xl sm:p-6 ${index === 2 ? 'lg:border-navy/20' : ''}`}>
            <MathProgrammeVisual {...visual} /><p className="mt-5 text-[0.65rem] font-bold tracking-[0.16em] text-[#1769ff]">{programme.label}</p><h3 className="mt-2 font-serif text-2xl leading-snug text-navy">{programme.title}</h3><p className="mt-2 text-sm font-medium text-slate-500">{programme.target || mathAudiences[index]}</p><p className="mt-4 flex-1 leading-7 text-slate-600">{programme.intro}</p>
            <ul className="mt-5 space-y-2 border-t border-slate-100 pt-5 text-sm text-slate-600">{programme.features.slice(0, 3).map(objective => <li key={objective} className="flex gap-2.5"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#1769ff]" aria-hidden="true" />{objective}</li>)}</ul>
            <AppLink to={route} className="mt-6 inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-navy px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#1769ff]">{si ? ['1–9 ශ්‍රේණි බලන්න', 'සාමාන්‍ය පෙළ ගණිතය බලන්න', 'උසස් පෙළ සංයුක්ත ගණිතය බලන්න'][index] : index === 0 ? 'Explore Grades 1–9' : index === 1 ? 'Explore O/L Mathematics' : 'Explore A/L Combined Mathematics'} <Arrow diagonal /></AppLink>
          </article>})}
        </div>
      </div>
    </section>

    <section className="bg-white py-12 sm:py-16 lg:py-20">
      <div className={wrap}><div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-14"><div><SectionEyebrow icon="math">{si ? 'විභාගවලින් ඔබ්බට' : 'BEYOND EXAMINATIONS'}</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight text-navy sm:text-4xl">{si ? 'ගණිතය යනු නිවැරදි පිළිතුර සොයාගැනීමට වඩා වැඩි දෙයකි.' : 'Mathematics is more than finding the right answer.'}</h2><p className="mt-4 leading-7 text-slate-600">{si ? 'සැබෑ ගණිත ඉගෙනුම යනු යමක් ක්‍රියාකරන්නේ ඇයි දැයි අවබෝධ කරගැනීම, විවිධ හැකියාවන් සොයාබැලීම සහ නුහුරු ගැටලු ස්වාධීනව විසඳීමයි.' : 'True mathematical learning is about understanding why something works, exploring different possibilities and solving unfamiliar problems independently.'}</p><p className="mt-5 border-l-2 border-[#40E0D0] pl-4 font-serif text-xl leading-relaxed text-navy">{si ? 'ගණිත ගැටලු විසඳන සිසුන් පමණක් නොව, තම විසඳුම් නිවැරදි වන්නේ ඇයි දැයි දන්නා ස්වාධීන චින්තකයන් බිහිකරමු.' : 'Not just students who solve mathematical problems, but independent thinkers who understand why their solutions work.'}</p></div><div className="grid gap-3 sm:grid-cols-2">{mathAbilities.map(([icon, title, copy], index) => <article key={title} className="flex gap-4 rounded-xl border border-slate-200 bg-[#f8fafc] p-4"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#40E0D0]/15 text-navy"><MathAbilityIcon type={icon} /></span><div><h3 className="font-semibold text-navy">{si ? localizedAbilities[index][1] : title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{si ? localizedAbilities[index][2] : copy}</p></div></article>)}</div></div></div>
    </section>

    <section className="bg-navy py-12 text-white sm:py-16 lg:py-20"><div className={wrap}><div className="max-w-3xl"><SectionEyebrow icon="math">{si ? 'අපගේ ඉගෙනුම් ක්‍රමය' : 'OUR LEARNING APPROACH'}</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">{si ? 'අවබෝධ කරගන්න. පුහුණු වන්න. සිතන්න. දියුණු වන්න.' : 'Understand. Practise. Think. Improve.'}</h2><p className="mt-4 leading-7 text-slate-300">{si ? 'ක්‍රමානුකූල ඉගෙනුම් චක්‍රයක් පැහැදිලි සංකල්ප ස්වාධීන සහ විශ්වාසවන්ත ගැටලු විසඳීමේ හැකියාවක් බවට පත් කරයි.' : 'A steady learning cycle turns clear concepts into independent, confident problem-solving.'}</p></div><ol className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">{mathLearningStages.map(([title, copy], index) => <li key={title} className="rounded-xl border border-white/10 bg-white/[0.04] p-5"><span className="grid size-9 place-items-center rounded-full bg-[#40E0D0]/15 text-sm font-bold text-[#b7fbf4]">0{index + 1}</span><h3 className="mt-4 text-sm font-bold tracking-[0.12em]">{si ? localizedStages[index][0] : title}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{si ? localizedStages[index][1] : copy}</p></li>)}</ol></div></section>

    <section className="bg-[#f5f7fa] py-12 sm:py-16"><div className={`${wrap} flex flex-col gap-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8 lg:flex-row lg:items-center lg:justify-between`}><div className="max-w-3xl"><SectionEyebrow icon="math">{si ? 'ඔබේ ගුරුවරයා' : 'YOUR INSTRUCTOR'}</SectionEyebrow><h2 className="mt-3 font-serif text-2xl text-navy sm:text-3xl">{si ? 'විද්‍යා සහ ඉංජිනේරු දෘෂ්ටිකෝණයකින් ඉගෙනුම.' : 'A science and engineering perspective on learning.'}</h2><p className="mt-3 leading-7 text-slate-600">{si ? 'ඩබ්ලිව්.එම්.එච්.එස්. වික්‍රමරත්න මහතා රුහුණු විශ්වවිද්‍යාලයෙන් භෞතික විද්‍යාව පිළිබඳ විද්‍යා ප්‍රථම උපාධියක් ලබා ඇත. විද්‍යාව, ඉංජිනේරු සහ මෘදුකාංග පිළිබඳ ඔහුගේ පසුබිම ඉගැන්වීමට ප්‍රායෝගික සහ ක්‍රමානුකූල ප්‍රවේශයක් ලබාදෙයි.' : 'W.M.H.S. Wickramarathana holds a B.Sc. in Physical Science from the University of Ruhuna. His background in science, engineering and software informs a practical, structured approach to teaching.'}</p></div><AppLink to="/about" className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-lg border border-navy/20 px-5 py-3 text-sm font-semibold text-navy transition hover:border-navy hover:bg-navy hover:text-white">{si ? 'ගුරුවරයා ගැන' : 'About the Instructor'} <Arrow diagonal /></AppLink></div></section>

    <section className="bg-navy-dark py-12 text-white sm:py-16"><div className={`${wrap} flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/10 bg-white/[0.035] p-6 sm:p-8 lg:flex-row lg:items-center lg:p-10`}><div><p className="text-xs font-bold tracking-[0.2em] text-[#b7fbf4]">{si ? 'පැහැදිලිව ඉගෙන ගන්න. සීමාවෙන් ඔබ්බට සිතන්න.' : 'LEARN WITH CLARITY. THINK BEYOND.'}</p><h2 className="mt-3 max-w-3xl font-serif text-3xl leading-tight sm:text-4xl">{si ? 'ගණිතය පිළිබඳ විශ්වාසයෙන් යන ඔබේ ගමන මෙතැනින් ඇරඹේ.' : 'Your journey towards mathematical confidence starts here.'}</h2><p className="mt-3 max-w-3xl leading-7 text-slate-300">{si ? 'ඔබේ පළමු ගණිත පදනම ගොඩනඟනවාද, සාමාන්‍ය පෙළට සූදානම් වෙනවාද, නැතහොත් උසස් පෙළ සංයුක්ත ගණිතය ප්‍රගුණ කරනවාද—විශ්වාසයෙන් ගණිතය අවබෝධ කරගැනීමට ඊළඟ පියවර ගන්න.' : 'Whether you are building your first mathematical foundations, preparing for O/L examinations or mastering Advanced Level Combined Mathematics, take the next step towards understanding mathematics with confidence.'}</p></div><AppLink to="/contact" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-navy-dark transition hover:-translate-y-0.5 hover:brightness-110">{si ? 'ගණිත පන්ති සඳහා අමතන්න' : 'Contact for Mathematics Classes'} <Arrow /></AppLink></div></section>
  </>
}

function MathAbilityIcon({ type }) {
  const icons = {
    pattern: <><circle cx="8" cy="8" r="3"/><circle cx="16" cy="16" r="3"/><path d="M10 10l4 4M16 5v4m-2-2h4"/></>,
    choice: <><path d="M12 3v7m0 0L6 4m6 6 6-6m-6 6v4m0 0-5 6m5-6 5 6"/><circle cx="12" cy="3" r="1"/></>,
    steps: <><path d="M4 19h5v-5h5V9h6M4 5h4M4 9h2"/><circle cx="19" cy="9" r="2"/></>,
    solve: <><path d="m8 12 3 3 5-6M5 3h14v18H5z"/><path d="M8 7h8M8 18h2"/></>,
    curiosity: <><circle cx="12" cy="12" r="9"/><path d="M9 9a3 3 0 1 1 5 2c-1 .7-2 1.2-2 3m0 3h.01"/></>,
    stepsIcon: <><path d="M4 6h16M4 12h16M4 18h16"/><circle cx="8" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/></>,
  }
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className="size-5">{icons[type] || icons.stepsIcon}</svg>
}

const courseDetails = {
  '/mathematics/grade-1-9': { label: 'GRADES 1–9', title: 'Strong foundations for confident learners.', intro: 'Supportive mathematics learning for Sri Lankan school students in Grades 1–9, designed to build strong mathematical foundations and prepare students for school Term Tests and Year-End Examinations.', mission: 'Our goal is not just to help students achieve better marks, but to develop a genuine interest in mathematics and turn them into confident learners who enjoy discovering and understanding new concepts.', features: ['Receive individual attention, continuous practice and guidance according to each learner’s pace.', 'Build strong mathematical foundations and understand essential concepts clearly.', 'Encourage curiosity, independent thinking and a genuine love for learning mathematics.', 'Prepare systematically for school Term Tests and Year-End Examinations with targeted revision and practice.', 'Develop accurate calculation skills, logical thinking and confidence in mathematics.', 'Practise problem-solving and practical mathematics through guided exercises.'], approach: 'Lessons connect new ideas to what students already know. Individual guidance and continuous practice help each learner progress at a comfortable pace.' },
  '/mathematics/ol': { label: 'G.C.E. ORDINARY LEVEL', title: 'Master the concepts. Excel in O/L. Prepare for A/L.', intro: 'Comprehensive O/L Mathematics learning designed to cover school Term Test syllabuses, strengthen examination skills and achieve excellent results at the G.C.E. Ordinary Level Examination.', mission: 'Beyond examination success, our approach focuses on developing logical and critical thinking abilities, creating a strong intellectual foundation for students who aspire to achieve A and B grades in their future G.C.E. Advanced Level studies.', features: ['Cover school Term Test syllabuses systematically with clear explanations and structured practice.', 'Develop a deep understanding of mathematical concepts instead of simply memorising formulas and procedures.', 'Participate in a dedicated O/L Past Paper Discussion Programme, exploring examination questions and understanding step-by-step solutions.', 'Strengthen logical thinking, critical thinking and problem-solving abilities to build a strong foundation for future A/L subject streams.'], approachTitle: 'Clear steps. Meaningful practice.', approach: 'Learning combines concept-based teaching, guided question practice, past paper discussions and independent problem-solving. Students develop the ability to understand unfamiliar problems, select suitable methods and apply their knowledge confidently in examinations and beyond.', goal: 'Our goal is not just an O/L pass, but to prepare students for a stronger academic future.' },
  '/mathematics/al-combined': { label: 'G.C.E. ADVANCED LEVEL', title: 'Think deeper. Master mathematics. Aim for A/B.', intro: 'Comprehensive G.C.E. Advanced Level Combined Mathematics learning, designed to develop a strong understanding of both Pure Mathematics and Applied Mathematics.', mission: 'Our teaching approach focuses on more than examination preparation. Students are guided to understand mathematical theories, explore their practical applications and develop independent thinking abilities to solve challenging and unfamiliar problems. With structured learning, targeted practice and dedicated examination preparation, students are encouraged to work towards outstanding A/B results at the G.C.E. Advanced Level Examination.', features: ['Master Pure Mathematics through a deeper understanding of mathematical theories, principles, proofs and logical reasoning.', 'Explore Applied Mathematics by understanding how mathematical concepts are used to describe and solve practical problems involving motion, forces and real-world systems.', 'Develop independent thinking, analytical reasoning and advanced problem-solving skills rather than relying on memorised methods.', 'Strengthen mathematical confidence through carefully selected tutorials, challenging questions, past paper discussions and structured revision.'], approachTitle: 'Understand the theory. Explore the application. Think independently.', approach: ['Pure Mathematics develops the theoretical foundation of mathematics through abstract thinking, logical reasoning and mathematical proofs. Applied Mathematics connects these concepts to practical situations through mechanics and mathematical modelling.', 'Our learning approach brings both sides together, encouraging students to appreciate the beauty of mathematical theory and the power of its practical applications.'], goal: 'Our goal is to guide students towards A/B results while developing independent thinkers with a genuine passion for both theoretical and practical mathematics.' },
}

Object.assign(courseDetails['/mathematics/grade-1-9'], {
  target: 'Sri Lankan school students in Grades 1–9',
  examPrep: 'School Term Tests and Year-End Examinations, supported by targeted revision and practice.',
  benefits: ['Individual attention matched to each learner’s pace.', 'Strong mathematical foundations and accurate calculation skills.', 'Growing curiosity, confidence and independent thinking.'],
})
Object.assign(courseDetails['/mathematics/ol'], {
  target: 'Students preparing for G.C.E. Ordinary Level Mathematics and future A/L studies',
  examPrep: 'School Term Test syllabuses, O/L examination skills and a dedicated past paper discussion programme.',
  benefits: ['Clear understanding of concepts, not just memorised procedures.', 'Structured practice with step-by-step past paper discussions.', 'A stronger thinking foundation for future A/L studies.'],
})
Object.assign(courseDetails['/mathematics/al-combined'], {
  target: 'Students preparing for G.C.E. Advanced Level Combined Mathematics',
  examPrep: 'Targeted A/L examination preparation through tutorials, past paper discussions and structured revision.',
  benefits: ['A connected understanding of Pure and Applied Mathematics.', 'Independent analytical thinking for unfamiliar problems.', 'A clear preparation path towards A/B results.'],
  pureApplied: [
    { title: 'Pure Mathematics', intro: 'Build theoretical understanding through abstraction, proofs and logical reasoning.', topics: ['Mathematical theories and principles', 'Algebra and functions', 'Calculus', 'Mathematical proofs', 'Abstract thinking and logical reasoning'], visual: 'al', tone: 'bg-[#e9f3f8] text-navy' },
    { title: 'Applied Mathematics', intro: 'Connect mathematical ideas with practical systems, motion and real-world situations.', topics: ['Mechanics', 'Kinematics', 'Dynamics', 'Forces and motion', 'Mathematical modelling and applications'], visual: 'ol', tone: 'bg-[#edf3ff] text-blue-800' },
  ],
})
courseDetails['/mathematics/grades-1-9'] = courseDetails['/mathematics/grade-1-9']
courseDetails['/mathematics/ordinary-level'] = courseDetails['/mathematics/ol']
courseDetails['/mathematics/advanced-level'] = courseDetails['/mathematics/al-combined']

const sinhalaCourseDetails = {
  grade: {
    label: '1–9 ශ්‍රේණි', title: 'ගණිතයේ ශක්තිමත් පදනමක් ගොඩනඟමු.',
    intro: 'ශ්‍රී ලංකාවේ 1–9 ශ්‍රේණි සිසුන් සඳහා පාසල් වාර පරීක්ෂණ සහ වාර්ෂික විභාග සඳහා සූදානම් කරමින් ශක්තිමත් ගණිත පදනමක් ගොඩනඟන සහායක ඉගෙනුම් වැඩසටහනකි.',
    mission: 'අපගේ අරමුණ ලකුණු වැඩි කිරීම පමණක් නොවේ. ගණිතය පිළිබඳ සැබෑ උනන්දුවක් ඇති කරමින්, නව සංකල්ප සතුටින් සොයාගෙන අවබෝධ කරගන්නා විශ්වාසවන්ත සිසුන් බිහිකිරීමයි.',
    target: '1–9 ශ්‍රේණිවල ශ්‍රී ලාංකික පාසල් සිසුන්', examPrep: 'ඉලක්කගත පුනරීක්ෂණ සහ අභ්‍යාස සමඟ පාසල් වාර පරීක්ෂණ සහ වාර්ෂික විභාග සඳහා සූදානම.',
    features: ['එක් එක් සිසුවාගේ වේගයට ගැළපෙන පුද්ගලික අවධානය, අඛණ්ඩ පුහුණුව සහ මඟපෙන්වීම.', 'ශක්තිමත් ගණිත පදනමක් ගොඩනඟා අත්‍යවශ්‍ය සංකල්ප පැහැදිලිව අවබෝධ කරගැනීම.', 'කුතුහලය, ස්වාධීන චින්තනය සහ ගණිතය ඉගෙනීමට සැබෑ කැමැත්ත වර්ධනය කිරීම.', 'ඉලක්කගත පුනරීක්ෂණ සහ අභ්‍යාස සමඟ පාසල් වාර පරීක්ෂණ සහ වාර්ෂික විභාග සඳහා සැලසුම් සහගත සූදානම.', 'නිවැරදි ගණනය, තාර්කික චින්තනය සහ ගණිතය පිළිබඳ විශ්වාසය වර්ධනය කිරීම.', 'මඟපෙන්වූ අභ්‍යාස හරහා ගැටලු විසඳීම සහ ප්‍රායෝගික ගණිතය පුහුණු කිරීම.'],
    approachTitle: 'පැහැදිලි සංකල්ප. අඛණ්ඩ පුහුණුව.', approach: 'නව අදහස් සිසුන් දැනටමත් දන්නා දේ සමඟ සම්බන්ධ කරමින් පාඩම් ඉදිරිපත් කරයි. පුද්ගලික මඟපෙන්වීම සහ අඛණ්ඩ පුහුණුව මඟින් සෑම සිසුවෙකුටම තමන්ගේ පහසු වේගයෙන් ඉදිරියට යා හැකිය.',
    goal: 'අපගේ අරමුණ හොඳ ලකුණු ලබාදීම පමණක් නොව, ගණිතය ප්‍රිය කරන විශ්වාසවන්ත ඉගෙනුම්කරුවන් බිහිකිරීමයි.', benefits: ['එක් එක් සිසුවාගේ ඉගෙනුම් වේගයට ගැළපෙන පුද්ගලික අවධානය.', 'ශක්තිමත් ගණිත පදනමක් සහ නිවැරදි ගණනය කිරීමේ හැකියාව.', 'කුතුහලය, විශ්වාසය සහ ස්වාධීන චින්තනය වර්ධනය කිරීම.'],
  },
  ol: {
    label: 'අ.පො.ස. සාමාන්‍ය පෙළ', title: 'සංකල්ප ප්‍රගුණ කරන්න. සාමාන්‍ය පෙළ විශිෂ්ට ලෙස සමත් වන්න.',
    intro: 'පාසල් වාර පරීක්ෂණ විෂය නිර්දේශ ආවරණය කරමින්, විභාග කුසලතා ශක්තිමත් කර අ.පො.ස. සාමාන්‍ය පෙළ විභාගයේ හොඳ ප්‍රතිඵල සඳහා සූදානම් කරන ගණිත ඉගෙනුම් වැඩසටහනකි.',
    mission: 'විභාග සාර්ථකත්වයට අමතරව, තාර්කික සහ විවේචනාත්මක චින්තන හැකියාවන් වර්ධනය කරමින් අනාගත උසස් පෙළ අධ්‍යයනය සඳහා ශක්තිමත් බුද්ධිමය පදනමක් ගොඩනැඟීම අපගේ අරමුණයි.',
    target: 'අ.පො.ස. සාමාන්‍ය පෙළ ගණිතය සහ ඉදිරි උසස් පෙළ අධ්‍යයනය සඳහා සූදානම් වන සිසුන්', examPrep: 'පාසල් වාර පරීක්ෂණ විෂය නිර්දේශ, සාමාන්‍ය පෙළ විභාග කුසලතා සහ පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා වැඩසටහන.',
    features: ['පැහැදිලි විස්තර සහ ක්‍රමානුකූල පුහුණුව සමඟ පාසල් වාර පරීක්ෂණ විෂය නිර්දේශ ආවරණය කිරීම.', 'සූත්‍ර සහ ක්‍රියාපටිපාටි කටපාඩම් කිරීම වෙනුවට ගණිත සංකල්ප ගැඹුරින් අවබෝධ කරගැනීම.', 'පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා වැඩසටහනට සහභාගී වී ප්‍රශ්න සහ පියවරෙන් පියවර විසඳුම් තේරුම් ගැනීම.', 'අනාගත උසස් පෙළ විෂය ධාරා සඳහා ශක්තිමත් පදනමක් ගොඩනඟන තාර්කික චින්තනය, විවේචනාත්මක චින්තනය සහ ගැටලු විසඳීමේ හැකියාව වර්ධනය කිරීම.'],
    approachTitle: 'පැහැදිලි පියවර. අර්ථවත් පුහුණුව.', approach: 'සංකල්ප මත පදනම් වූ ඉගැන්වීම, මඟපෙන්වූ ප්‍රශ්න පුහුණුව, පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා සහ ස්වාධීන ගැටලු විසඳීම මෙයට ඇතුළත් වේ. නුහුරු ප්‍රශ්න තේරුම් ගෙන, සුදුසු ක්‍රම තෝරාගෙන, විභාගවලදී සහ ඉන් ඔබ්බට විශ්වාසයෙන් දැනුම යෙදවීමට සිසුන් පුරුදු වේ.',
    goal: 'අපගේ අරමුණ සාමාන්‍ය පෙළ සමත් වීම පමණක් නොව, ශක්තිමත් අධ්‍යාපනික අනාගතයකට සිසුන් සූදානම් කිරීමයි.', benefits: ['කටපාඩම් කළ ක්‍රියාපටිපාටි වෙනුවට සංකල්ප පිළිබඳ පැහැදිලි අවබෝධය.', 'පියවරෙන් පියවර පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා සමඟ ක්‍රමානුකූල පුහුණුව.', 'ඉදිරි උසස් පෙළ අධ්‍යයනය සඳහා ශක්තිමත් චින්තන පදනමක්.'],
  },
  al: {
    label: 'අ.පො.ස. උසස් පෙළ', title: 'ගැඹුරින් සිතන්න. ගණිතය ප්‍රගුණ කරන්න. A/B ඉලක්ක කරගන්න.',
    intro: 'ශුද්ධ ගණිතය සහ ව්‍යවහාරික ගණිතය යන දෙකම පිළිබඳ ශක්තිමත් අවබෝධයක් වර්ධනය කරන අ.පො.ස. උසස් පෙළ සංයුක්ත ගණිත ඉගෙනුම් වැඩසටහනකි.',
    mission: 'අපගේ ඉගැන්වීම විභාග සූදානමට පමණක් සීමා නොවේ. ගණිත න්‍යායන් අවබෝධ කරගැනීමට, ඒවායේ ප්‍රායෝගික භාවිතයන් සොයාබැලීමට සහ අභියෝගාත්මක නුහුරු ගැටලු විසඳීමට අවශ්‍ය ස්වාධීන චින්තනය වර්ධනය කිරීමට සිසුන්ට මඟපෙන්වයි. ක්‍රමානුකූල ඉගෙනුම, ඉලක්කගත පුහුණුව සහ කැපවූ විභාග සූදානම සමඟ A/B ප්‍රතිඵල කරා යාමට සිසුන් දිරිමත් කරයි.',
    target: 'අ.පො.ස. උසස් පෙළ සංයුක්ත ගණිතය සඳහා සූදානම් වන සිසුන්', examPrep: 'නිබන්ධන, පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා සහ ක්‍රමානුකූල පුනරීක්ෂණ මඟින් ඉලක්කගත උසස් පෙළ විභාග සූදානම.',
    features: ['ගණිත න්‍යායන්, මූලධර්ම, සාධන සහ තාර්කික චින්තනය ගැඹුරින් අවබෝධ කරගෙන ශුද්ධ ගණිතය ප්‍රගුණ කිරීම.', 'චලිතය, බල සහ සැබෑ ලෝක පද්ධති සම්බන්ධ ප්‍රායෝගික ගැටලු විසඳීමට ගණිත සංකල්ප භාවිතා කරන ආකාරය ව්‍යවහාරික ගණිතයෙන් අවබෝධ කරගැනීම.', 'කටපාඩම් කළ ක්‍රම මත රඳා නොසිට ස්වාධීන චින්තනය, විශ්ලේෂණාත්මක තර්කනය සහ උසස් ගැටලු විසඳීමේ කුසලතා වර්ධනය කිරීම.', 'තෝරාගත් නිබන්ධන, අභියෝගාත්මක ප්‍රශ්න, පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා සහ ක්‍රමානුකූල පුනරීක්ෂණ මඟින් ගණිත විශ්වාසය ශක්තිමත් කිරීම.'],
    approachTitle: 'න්‍යාය අවබෝධ කරගන්න. යෙදීම් සොයාබලන්න. ස්වාධීනව සිතන්න.', approach: ['ශුද්ධ ගණිතය වියුක්ත චින්තනය, තාර්කික තර්කනය සහ ගණිත සාධන හරහා න්‍යායාත්මක පදනම ගොඩනඟයි. ව්‍යවහාරික ගණිතය යාන්ත්‍ර විද්‍යාව සහ ගණිත ආකෘතිකරණය හරහා මෙම සංකල්ප ප්‍රායෝගික අවස්ථා සමඟ සම්බන්ධ කරයි.', 'අපගේ ඉගෙනුම් ක්‍රමය මෙම දෙපැත්තම එකට ගෙන, ගණිත න්‍යායේ අලංකාරය සහ එහි ප්‍රායෝගික භාවිතයේ බලය අගය කිරීමට සිසුන් දිරිමත් කරයි.'],
    goal: 'න්‍යායාත්මක සහ ප්‍රායෝගික ගණිතය පිළිබඳ සැබෑ උනන්දුවක් ඇති ස්වාධීන චින්තකයන් බිහිකරමින් A/B ප්‍රතිඵල කරා සිසුන්ට මඟපෙන්වීම අපගේ අරමුණයි.', benefits: ['ශුද්ධ සහ ව්‍යවහාරික ගණිතය එකිනෙකට සම්බන්ධව අවබෝධ කරගැනීම.', 'නුහුරු ගැටලු සඳහා ස්වාධීන විශ්ලේෂණාත්මක චින්තනය.', 'A/B ප්‍රතිඵල කරා පැහැදිලි සූදානම් වීමේ මාර්ගයක්.'],
    pureApplied: [
      { title: 'ශුද්ධ ගණිතය', intro: 'වියුක්ත සංකල්ප, සාධන සහ තාර්කික තර්කනය හරහා න්‍යායාත්මක අවබෝධය ගොඩනඟන්න.', topics: ['ගණිත න්‍යායන් සහ මූලධර්ම', 'වීජ ගණිතය සහ ශ්‍රිත', 'කලනය', 'ගණිත සාධන', 'වියුක්ත චින්තනය සහ තාර්කික තර්කනය'], visual: 'al', tone: 'bg-[#e9f3f8] text-navy' },
      { title: 'ව්‍යවහාරික ගණිතය', intro: 'ගණිත අදහස් ප්‍රායෝගික පද්ධති, චලිතය සහ සැබෑ ලෝක අවස්ථා සමඟ සම්බන්ධ කරන්න.', topics: ['යාන්ත්‍ර විද්‍යාව', 'චාලක විද්‍යාව', 'ගති විද්‍යාව', 'බල සහ චලිතය', 'ගණිත ආකෘතිකරණය සහ යෙදීම්'], visual: 'ol', tone: 'bg-[#edf3ff] text-blue-800' },
    ],
  },
}

function CoursePage({ course, language = 'en', route }) {
  if (language === 'si') {
    const key = route.includes('grade') ? 'grade' : route.includes('ordinary') || route.endsWith('/ol') ? 'ol' : 'al'
    course = { ...course, ...sinhalaCourseDetails[key] }
  }
  const sinhala = language === 'si'
  return <>
    <PageIntro eyebrow={course.label} title={course.title} copy={course.intro} />
    <section className="bg-white py-7 sm:py-8"><div className={`${wrap} flex flex-wrap gap-3`}>
      {course.target && <p className="rounded-full border border-[#40E0D0]/35 bg-[#40E0D0]/10 px-4 py-2 text-sm font-semibold text-navy"><span className="mr-2 text-xs uppercase tracking-wider text-slate-500">{language === 'si' ? 'සඳහා' : 'For'}</span>{course.target}</p>}
      {course.examPrep && <p className="rounded-full border border-blue-200 bg-blue-50 px-4 py-2 text-sm text-slate-700"><span className="mr-2 text-xs font-bold uppercase tracking-wider text-blue-700">{language === 'si' ? 'විභාග සූදානම' : 'Exam preparation'}</span>{course.examPrep}</p>}
    </div></section>
    <section className="bg-white pb-12 lg:pb-16"><div className={`${wrap} grid gap-8 lg:grid-cols-[1fr_.8fr]`}>
      {course.mission && <p className="rounded-2xl border border-[#40E0D0]/25 bg-[#40E0D0]/[0.07] p-6 leading-7 text-slate-700 sm:p-8 lg:col-span-2">{course.mission}</p>}
      {course.pureApplied && <div className="lg:col-span-2"><div className="mb-5 max-w-3xl"><SectionEyebrow icon="math">{sinhala ? 'ශුද්ධ ගණිතය + ව්‍යවහාරික ගණිතය' : 'PURE MATHEMATICS + APPLIED MATHEMATICS'}</SectionEyebrow><h2 className="mt-3 font-serif text-3xl text-navy">{sinhala ? 'දෘෂ්ටිකෝණ දෙකක්. එකිනෙකට සම්බන්ධ විෂයක්.' : 'Two perspectives. One connected subject.'}</h2><p className="mt-3 leading-7 text-slate-600">{sinhala ? 'ශුද්ධ ගණිතය න්‍යායාත්මක අවබෝධය ගොඩනඟයි; ව්‍යවහාරික ගණිතය ගණිත අදහස් ප්‍රායෝගික පද්ධති සහ සැබෑ ලෝක අවස්ථා සමඟ සම්බන්ධ කරයි.' : 'Pure Mathematics builds theoretical understanding; Applied Mathematics connects mathematical ideas to practical systems and real-world situations.'}</p></div><div className="grid gap-5 md:grid-cols-2">{course.pureApplied.map(area => <article key={area.title} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"><MathProgrammeVisual type={area.visual} label={area.title.toUpperCase()} tone={area.tone} /><h3 className="mt-5 font-serif text-2xl text-navy">{area.title}</h3><p className="mt-2 leading-7 text-slate-600">{area.intro}</p><ul className="mt-4 grid gap-x-5 gap-y-2 sm:grid-cols-2">{area.topics.map(topic => <li key={topic} className="flex gap-2 text-sm leading-6 text-slate-600"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#1769ff]" aria-hidden="true" />{topic}</li>)}</ul></article>)}</div></div>}
      <div><h2 className="font-serif text-3xl text-navy">{language === 'si' ? 'ඉගෙනුමේදී අවධානය යොමු කරන කරුණු' : 'What You’ll Work On'}</h2><ul className="mt-6 space-y-3">{course.features.map((feature, index) => <li key={feature} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-blue-50 text-sm font-bold text-[#1769ff]">0{index + 1}</span><span className="pt-1 leading-7 text-slate-700">{feature}</span></li>)}</ul></div>
      <aside className="h-fit rounded-2xl bg-[#f5f7fa] p-7 sm:p-9"><p className="text-xs font-bold tracking-[0.18em] text-[#1769ff]">{language === 'si' ? 'ඉගෙනුම් ක්‍රමය' : 'LEARNING APPROACH'}</p><h2 className="mt-4 font-serif text-2xl text-navy">{course.approachTitle || (language === 'si' ? 'පැහැදිලි පියවර. අර්ථවත් පුහුණුව.' : 'Clear steps, meaningful practice')}</h2>{(Array.isArray(course.approach) ? course.approach : [course.approach]).map(paragraph => <p key={paragraph} className="mt-4 leading-7 text-slate-600">{paragraph}</p>)}{course.goal && <p className="mt-5 rounded-xl border border-[#40E0D0]/25 bg-[#40E0D0]/[0.07] p-4 font-semibold leading-7 text-navy">{course.goal}</p>}<AppLink to="/contact" className="mt-7 inline-flex rounded-lg bg-amber-500 px-5 py-3 font-semibold text-white transition hover:bg-[#061a33]">{language === 'si' ? 'පන්ති සඳහා විමසන්න' : 'Contact for classes'} <Arrow /></AppLink></aside>
      {course.benefits && <div className="rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 sm:p-8 lg:col-span-2"><h2 className="font-serif text-2xl text-navy">{language === 'si' ? 'වැඩසටහනේ ප්‍රතිලාභ' : 'Benefits of the programme'}</h2><ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{course.benefits.map(benefit => <li key={benefit} className="flex gap-2.5 leading-6 text-slate-600"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#40E0D0]" aria-hidden="true" />{benefit}</li>)}</ul></div>}
    </div></section>
  </>
}

const chessTopicIcons = {
  board: <><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18M7.5 7.5h.01M16.5 7.5h.01M7.5 16.5h.01M16.5 16.5h.01"/></>,
  opening: <><path d="M5 20V5l14-2v15M5 20c0-2 14-3 14-2"/><path d="m10 9 3 3 4-5M13 12V7"/></>,
  tactics: <><circle cx="11" cy="12" r="7"/><circle cx="11" cy="12" r="3"/><path d="m16 7 5-4M17 3h4v4"/></>,
  strategy: <><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="12" cy="18" r="2"/><path d="m7 7 4 9m6-9-4 9M7 6h10"/></>,
  endgame: <><path d="M12 3v4M9 5h6M7 21h10l-1-4 2-3-3-4H9l-3 4 2 3-1 4Z"/><path d="M9 21v-3h6v3"/></>,
  analysis: <><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M8 10h5M10.5 7.5v5"/></>,
  trophy: <><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4ZM7 6H4v2a4 4 0 0 0 4 4m9-6h3v2a4 4 0 0 1-4 4"/></>,
  mind: <><path d="M9 18h6m-5 3h4m-2-18a7 7 0 0 0-4 12.7c.8.5 1 1.3 1 2.3h6c0-1 .2-1.8 1-2.3A7 7 0 0 0 12 3Z"/><path d="M9 9a3 3 0 0 1 3-3"/></>,
  focus: <><path d="M8 3H5a2 2 0 0 0-2 2v3m13-5h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3m13-5v3a2 2 0 0 1-2 2h-3"/><circle cx="12" cy="12" r="4"/></>,
  patience: <><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2M8 3 5 5m11-2 3 2"/></>,
  decision: <><path d="M12 3v6m0 0-4-4m4 4 4-4M12 9v5m0 0-5 6m5-6 5 6"/><circle cx="12" cy="3" r="1"/></>,
  solve: <><path d="m9 12 2 2 4-4M7 3h10l4 4v14H3V3h4ZM7 3v4h10V3"/></>,
}

function ChessTopicIcon({ type, className = 'size-6' }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" className={className}>{chessTopicIcons[type]}</svg>
}

const chessLearningAreas = [
  ['board', 'Chess Fundamentals', 'Learn the board, piece movements, rules, check, checkmate, stalemate and the principles behind a sound game.'],
  ['opening', 'Opening Principles & Preparation', 'Develop pieces, control the centre, protect your king and understand common opening structures.'],
  ['tactics', 'Tactical Awareness & Calculation', 'Spot forks, pins, skewers, discovered attacks, combinations and mating patterns, then calculate them accurately.'],
  ['strategy', 'Middlegame Strategy', 'Understand positional play, pawn structures, piece activity, attacking plans, defence and strategic decisions.'],
  ['endgame', 'Endgame Knowledge', 'Build practical skill in king and pawn endings, rook endings, theoretical positions and winning techniques.'],
  ['analysis', 'Game Analysis & Improvement', 'Review your own games, find mistakes and missed chances, and develop better thinking habits for the next game.'],
  ['trophy', 'Competitive Chess Preparation', 'Prepare for tournaments with time management, competitive practice and the discipline to perform under pressure.'],
]

const chessStages = [
  { level: 'BEGINNER', title: 'Discover Chess', audience: 'For children and complete beginners.', icon: 'board', topics: ['Learn the board and all chess pieces.', 'Understand the rules and special moves.', 'Learn checkmate and basic winning patterns.', 'Develop concentration and patience.', 'Play guided games and solve simple puzzles.'], goal: 'Build a strong foundation and discover the enjoyment of playing chess.' },
  { level: 'INTERMEDIATE', title: 'Develop Your Game', audience: 'For students who know the rules and can play full games.', icon: 'strategy', topics: ['Study opening principles and basic systems.', 'Develop tactical calculation and pattern recognition.', 'Understand middlegame plans and positional ideas.', 'Practise essential endgames.', 'Analyse your games and learn from mistakes.'], goal: 'Become a more confident, independent and thoughtful player.' },
  { level: 'ADVANCED', title: 'Think Like a Competitive Player', audience: 'For experienced players ready to strengthen their play.', icon: 'trophy', topics: ['Deepen tactical and positional understanding.', 'Improve calculation and candidate-move analysis.', 'Prepare openings and develop a personal repertoire.', 'Study advanced endgames.', 'Analyse games and prepare for tournaments.', 'Make sound decisions under time pressure.'], goal: 'Build competitive playing strength and prepare for higher-level chess.' },
]

const chessThinkingSkills = [
  ['mind', 'Logical Thinking', 'Understand a position and identify sound, connected solutions.'],
  ['analysis', 'Critical Thinking', 'Compare possible moves and weigh their consequences before deciding.'],
  ['focus', 'Concentration', 'Stay attentive through complex positions and challenging games.'],
  ['patience', 'Patience & Discipline', 'Take time to think carefully instead of moving impulsively.'],
  ['decision', 'Independent Decision-Making', 'Evaluate positions and gain confidence in choosing your own moves.'],
  ['solve', 'Problem-Solving', 'Approach unfamiliar challenges with structured, flexible thinking.'],
]

function ChessPage({ language = 'en' }) {
  const si = language === 'si'
  const practiceCycle = si ? ['චෙස් සංකල්ප තේරුම් ගන්න', 'මඟපෙන්වීම සමඟ පුහුණු වන්න', 'ස්වාධීනව ප්‍රහේලිකා විසඳන්න', 'ප්‍රායෝගික ක්‍රීඩා කරන්න', 'දෝෂ විශ්ලේෂණය කර දියුණු වන්න'] : ['Understand chess concepts', 'Practise with guided exercises', 'Solve puzzles independently', 'Play practical games', 'Analyse mistakes and improve']
  if (si) return <>
    <section className="bg-navy-dark py-14 text-white sm:py-20"><div className={wrap}><SectionEyebrow icon="chess">චෙස් පුහුණුව</SectionEyebrow><h1 className="mt-5 max-w-4xl font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02]">ඉදිරිය සිතන්න.<br />දක්ෂව ක්‍රීඩා කරන්න.<br /><em className="text-gold">චෙස් පුවරුවෙන් ඔබ්බට වර්ධනය වන්න.</em></h1><p className="mt-6 max-w-3xl text-lg leading-8 text-slate-300">වයස අවුරුදු 20 දක්වා ළමුන් සහ තරුණයන් සඳහා ක්‍රමවත් චෙස් පුහුණුව. මූලික පියවරවල සිට උසස් උපායමාර්ගික අවබෝධය සහ තරගකාරී ක්‍රීඩා කුසලතා දක්වා ඉගෙන ගන්න.</p><p className="mt-4 max-w-3xl leading-7 text-slate-400">චෙස් ක්‍රීඩාව අවධානය, ඉවසීම, තාර්කික සිතීම සහ තීරණ ගැනීම වර්ධනය කරයි. කුමන चालයක් කළ යුතුද යන්න පමණක් නොව, එය සුදුසු වන්නේ ඇයිද යන්නත් සිසුන් ඉගෙන ගනී.</p><div className="mt-7 flex flex-wrap gap-3"><AppLink to="/contact" className="rounded-lg bg-amber-500 px-5 py-3 font-bold text-navy-dark">චෙස් පන්ති ගැන විමසන්න <Arrow /></AppLink><a href="#learning-journey" className="rounded-lg border border-white/25 px-5 py-3">ඉගෙනුම් ගමන බලන්න ↓</a></div></div></section>
    <section className="bg-[#f5f7fa] py-14"><div className={wrap}><h2 className={h2}>චෙස් පියවරවලට වඩා වැඩි යමක්. සිතන ක්‍රමයක්.</h2><p className="mt-4 max-w-3xl leading-7 text-slate-600">ආරම්භක සිසුවෙකුට හෝ තරගාවලියකට සූදානම් වන ක්‍රීඩකයෙකුට හෝ, සෑම අදියරකදීම අවබෝධය, ප්‍රායෝගික හැකියාව සහ විශ්වාසය වර්ධනය කරයි.</p><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{['චෙස් පුවරුව, ඉත්තන්ගේ චලනයන් සහ නීති','ආරම්භක මූලධර්ම සහ සූදානම','උපායශීලී අවස්ථා හඳුනාගැනීම හා ගණනය','මැද ක්‍රීඩා උපායමාර්ග','අවසාන අදියරේ දැනුම','ක්‍රීඩා විශ්ලේෂණය සහ දියුණුව','තරග සඳහා සූදානම'].map((item,i)=><article key={item} className="rounded-xl border bg-white p-5"><span className="text-sm font-bold text-blue-600">0{i+1}</span><h3 className="mt-3 font-serif text-xl text-navy">{item}</h3></article>)}</div></div></section>
    <section id="learning-journey" className="bg-white py-14"><div className={wrap}><h2 className={h2}>සෑම දක්ෂ ක්‍රීඩකයෙකුම ආරම්භ වන්නේ හොඳින් සිතාගත් පියවරකිනි.</h2><p className="mt-4 text-slate-600">සිසුන්ගේ වර්තමාන දැනුම, ක්‍රීඩා මට්ටම සහ අරමුණු අනුව ඉගෙනුම් අදියර තෝරා ගනී.</p><div className="mt-7 grid gap-4 md:grid-cols-3">{[['ආරම්භක','චෙස් හඳුනාගනිමු','පුවරුව, ඉත්තන්, නීති, චෙක්මේට් සහ මූලික ප්‍රහේලිකා ඉගෙන ගනිමු.'],['මධ්‍යම','ඔබේ ක්‍රීඩාව දියුණු කරගන්න','ආරම්භක මූලධර්ම, උපායශීලී සිතීම, මැද ක්‍රීඩා සැලසුම් සහ අවසාන ක්‍රීඩා පුහුණු වෙමු.'],['උසස්','තරගකාරී ක්‍රීඩකයෙකු ලෙස සිතන්න','ගැඹුරු විශ්ලේෂණය, ක්‍රීඩා සැලසුම් සහ තරග සූදානම වර්ධනය කරමු.']].map(([level,title,copy])=><article key={level} className="rounded-2xl border p-6"><span className="rounded-full bg-[#40E0D0]/20 px-3 py-1 text-sm">{level}</span><h3 className="mt-4 font-serif text-2xl text-navy">{title}</h3><p className="mt-3 leading-7 text-slate-600">{copy}</p></article>)}</div></div></section>
    <section className="bg-navy py-14 text-white"><div className={wrap}><h2 className={h2}>තේරුම් ගන්න. පුහුණු වන්න. විශ්ලේෂණය කරන්න. දියුණු වන්න.</h2><ol className="mt-7 grid gap-3 sm:grid-cols-2">{practiceCycle.map((step,i)=><li key={step} className="rounded-lg border border-white/10 p-4">0{i+1} · {step}</li>)}</ol><p className="mt-7 text-xl text-[#b7fbf4]">අරමුණ වඩා හොඳ ක්‍රීඩකයන් පමණක් නොව, වඩා හොඳින් සිතන අය බිහිකිරීමයි.</p><AppLink to="/contact" className="mt-6 inline-block rounded-lg bg-amber-500 px-5 py-3 font-bold text-navy-dark">ඔබේ චෙස් ගමන අරඹන්න <Arrow /></AppLink></div></section>
  </>
  return <>
    <section className="relative overflow-hidden bg-navy-dark text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-40 top-1/3 size-[34rem] rounded-full border border-white/10" />
      <div className={`${wrap} relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-20`}>
        <div>
          <SectionEyebrow icon="chess">CHESS COACHING</SectionEyebrow>
          <h1 className="mt-5 max-w-3xl font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02] tracking-tight">Think ahead.<br />Play smart.<br /><em className="text-gold">Grow beyond the board.</em></h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-300">Structured chess coaching for children and young adults up to 20 years old. From learning the first moves to developing advanced strategic understanding and competitive playing skills.</p>
          <p className="mt-4 max-w-2xl leading-7 text-slate-400">Chess is more than a game. It develops concentration, patience, logical reasoning, decision-making and independent thinking. Students learn not only what move to play, but why it is the right choice.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <AppLink to="/contact" className="inline-flex min-h-12 items-center justify-center gap-3 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-navy-dark transition hover:-translate-y-0.5 hover:brightness-110">Ask About Chess Coaching <Arrow /></AppLink>
            <a href="#learning-journey" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/25 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#40E0D0]/60 hover:bg-white/[0.06]">Explore Learning Journey <span className="ml-2" aria-hidden="true">↓</span></a>
          </div>
        </div>
        <figure className="mx-auto w-full max-w-xl rounded-2xl border border-white/15 bg-white/[0.04] p-4 shadow-2xl backdrop-blur-sm sm:p-6">
          <div className="mb-4 flex items-center justify-between gap-3"><span className="text-[0.65rem] font-bold tracking-[0.2em] text-[#b7fbf4]">THINK · PLAN · GROW</span><span className="rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-xs text-slate-300">Try a move</span></div>
          <Board className="border-4 border-white/10 shadow-xl" />
          <figcaption className="mt-4 text-center font-serif text-base italic text-slate-300">A game of patience, perspective and possibility.</figcaption>
        </figure>
      </div>
    </section>

    <section className="bg-[#f5f7fa] py-12 sm:py-16 lg:py-20">
      <div className={wrap}>
        <div className="max-w-3xl"><SectionEyebrow icon="board">A STRUCTURED CHESS PROGRAMME</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight text-navy sm:text-4xl">More than moves. A way of thinking.</h2><p className="mt-4 leading-7 text-slate-600">Whether a student is discovering chess for the first time or preparing for competitive tournaments, each stage develops genuine understanding, practical playing ability and confidence.</p></div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {chessLearningAreas.map(([icon, title, copy], index) => <article key={title} className="group rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-[#40E0D0]/50 hover:shadow-lg sm:p-6">
            <div className="flex items-center justify-between"><span className="grid size-11 place-items-center rounded-xl bg-[#40E0D0]/10 text-navy transition group-hover:bg-[#40E0D0]/20"><ChessTopicIcon type={icon} /></span><span className="text-xs font-bold tracking-[0.16em] text-slate-400">0{index + 1}</span></div>
            <h3 className="mt-5 font-serif text-xl leading-snug text-navy">{title}</h3><p className="mt-2 leading-7 text-slate-600">{copy}</p>
          </article>)}
        </div>
      </div>
    </section>

    <section id="learning-journey" className="bg-white py-12 sm:py-16 lg:py-20">
      <div className={wrap}>
        <div className="max-w-3xl"><SectionEyebrow icon="opening">A LEARNING JOURNEY</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight text-navy sm:text-4xl">Every strong player starts with a thoughtful move.</h2><p className="mt-4 leading-7 text-slate-600">Students progress through a stage that fits their current knowledge, playing strength and goals.</p></div>
        <div className="mt-8 grid items-stretch gap-5 lg:grid-cols-3">
          {chessStages.map(stage => <article key={stage.level} className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_10px_32px_#061a330a] sm:p-7">
            <div className="flex items-center justify-between"><span className="rounded-full bg-[#40E0D0]/10 px-3 py-1 text-[0.65rem] font-bold tracking-[0.16em] text-navy">{stage.level}</span><ChessTopicIcon type={stage.icon} className="size-6 text-[#1769ff]" /></div>
            <h3 className="mt-5 font-serif text-2xl leading-snug text-navy">{stage.title}</h3><p className="mt-2 text-sm font-medium text-slate-500">{stage.audience}</p>
            <ul className="mt-5 flex-1 space-y-3 border-t border-slate-100 pt-5 text-sm leading-6 text-slate-600">{stage.topics.map(topic => <li key={topic} className="flex gap-2.5"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#1769ff]" aria-hidden="true" />{topic}</li>)}</ul>
            <p className="mt-5 rounded-xl bg-[#f5f7fa] p-4 text-sm leading-6 text-navy"><strong>Goal:</strong> {stage.goal}</p>
          </article>)}
        </div>
      </div>
    </section>

    <section className="bg-navy py-12 text-white sm:py-16 lg:py-20">
      <div className={wrap}>
        <div className="max-w-3xl"><SectionEyebrow icon="mind">BEYOND THE CHESSBOARD</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">Develop a mind that thinks ahead.</h2><p className="mt-4 leading-7 text-slate-300">Chess gives students a place to practise thinking skills they can carry into school, work and everyday decisions.</p></div>
        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {chessThinkingSkills.map(([icon, title, copy]) => <article key={title} className="flex gap-4 rounded-xl border border-white/10 bg-white/[0.035] p-5 transition hover:border-[#40E0D0]/35 hover:bg-white/[0.06]"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#40E0D0]/10 text-[#b7fbf4]"><ChessTopicIcon type={icon} /></span><div><h3 className="font-semibold text-white">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-300">{copy}</p></div></article>)}
        </div>
      </div>
    </section>

    <section className="bg-[#f5f7fa] py-12 sm:py-16 lg:py-20">
      <div className={`${wrap} grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:gap-14`}>
        <div><SectionEyebrow icon="analysis">OUR LEARNING APPROACH</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight text-navy sm:text-4xl">Understand. Practise. Analyse. Improve.</h2><p className="mt-4 leading-7 text-slate-600">Chess improvement comes from more than simply playing games. Students learn principles, solve selected positions, analyse their games and apply what they learn in practical play.</p><p className="mt-4 leading-7 text-slate-600">Every student follows a learning path suited to their playing strength, understanding and development.</p></div>
        <ol className="grid gap-3 sm:grid-cols-2">{practiceCycle.map((step, index) => <li key={step} className="flex items-center gap-4 rounded-xl border border-slate-200 bg-white p-4"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-[#b7fbf4]">0{index + 1}</span><span className="font-medium leading-6 text-navy">{step}</span></li>)}</ol>
        <p className="rounded-2xl border border-[#40E0D0]/25 bg-[#40E0D0]/[0.08] p-6 font-serif text-xl leading-relaxed text-navy sm:p-8 lg:col-span-2">From the first move to competitive chess, the goal is to develop not just better players, but better thinkers.</p>
      </div>
    </section>

    <section className="bg-navy-dark py-12 text-white sm:py-16">
      <div className={`${wrap} flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/10 bg-white/[0.035] p-6 sm:p-8 lg:flex-row lg:items-center lg:p-10`}>
        <div><SectionEyebrow icon="trophy">READY TO MAKE YOUR MOVE?</SectionEyebrow><h2 className="mt-3 font-serif text-3xl sm:text-4xl">Start your chess journey.</h2><p className="mt-3 max-w-2xl leading-7 text-slate-300">Start with a strong foundation and develop your skills one thoughtful move at a time.</p></div>
        <AppLink to="/contact" className="inline-flex min-h-12 shrink-0 items-center justify-center gap-3 rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-navy-dark transition hover:-translate-y-0.5 hover:brightness-110">Ask About Chess Coaching <Arrow /></AppLink>
      </div>
    </section>
  </>
}

const aboutMathPrinciples = [
  ['pattern', 'Conceptual Understanding', 'Understand mathematical principles before applying formulas.'],
  ['choice', 'Logical Reasoning', 'Identify relationships, patterns and logical connections.'],
  ['solve', 'Independent Problem-Solving', 'Think independently and explore different approaches to a problem.'],
  ['steps', 'Practical Understanding', 'Connect mathematical concepts with practical applications, particularly through Applied Mathematics.'],
  ['curiosity', 'Examination Confidence', 'Combine conceptual learning with structured practice, revision and examination preparation.'],
]

const aboutChessPrinciples = [
  ['strategy', 'Strategic Thinking', 'Evaluate positions and develop meaningful plans.'],
  ['tactics', 'Tactical Awareness', 'Recognise patterns, calculate variations and identify opportunities.'],
  ['decision', 'Independent Decision-Making', 'Analyse positions and choose moves with growing confidence.'],
  ['focus', 'Patience and Concentration', 'Think carefully and maintain focus throughout a game.'],
  ['analysis', 'Continuous Improvement', 'Analyse games, understand mistakes and strengthen playing ability.'],
]

function PrincipleCards({ items, chess = false }) {
  return <div className="mt-7 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">{items.map(([icon, title, copy], index) => <article key={title} className="rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"><div className="flex items-center justify-between"><span className="grid size-10 place-items-center rounded-lg bg-[#40E0D0]/15 text-navy">{chess ? <ChessTopicIcon type={icon} /> : <MathAbilityIcon type={icon} />}</span><span className="text-xs font-bold tracking-[0.14em] text-[#1769ff]">0{index + 1}</span></div><h3 className="mt-4 font-semibold text-navy">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{copy}</p></article>)}</div>
}

function InstructorPortrait({ language }) {
  const si = language === 'si'
  return <figure className="relative mx-auto w-full max-w-md">
    <div aria-hidden="true" className="absolute -inset-3 rounded-[2rem] border border-[#40E0D0]/25" />
    <div className="relative overflow-hidden rounded-[1.65rem] border border-white/10 bg-[#102a49] shadow-2xl">
      <img src={instructorPhotoUrl} alt={si ? 'ගණිත සහ චෙස් උපදේශක W.M.H.S. Wickramarathana' : 'Mathematics and Chess instructor W.M.H.S. Wickramarathana'} className="aspect-[4/5] w-full object-cover object-[center_25%]" />
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#061a33] via-[#061a33]/85 to-transparent px-5 pb-5 pt-20 sm:px-7">
        <p className="text-sm font-bold tracking-[0.14em] text-[#b7fbf4]">{si ? 'ගණිතය සහ චෙස්' : 'MATHEMATICS & CHESS'}</p>
        <p className="mt-1 text-sm text-slate-200">{si ? 'උපදේශක' : 'INSTRUCTOR'}</p>
      </figcaption>
    </div>
  </figure>
}

function AboutPage({ language = 'en' }) {
  const si = language === 'si'
  if (si) return <>
    <section className="bg-navy-dark py-14 text-white sm:py-20"><div className={`${wrap} grid items-center gap-10 lg:grid-cols-[1.05fr_.95fr] lg:gap-16`}><div><SectionEyebrow icon="mind">උපදේශකයා ගැන</SectionEyebrow><h1 className="mt-5 max-w-4xl font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02]">සෑම සිසුවෙකුටම <span className="text-[#40E0D0]">සාර්ථක වීමට හැකියාව ඇත.</span></h1><p className="mt-5 text-xl font-semibold">W.M.H.S. Wickramarathana</p><p className="mt-4 max-w-3xl text-lg leading-8 text-slate-300">සෑම සිසුවෙකුම සුවිශේෂී වන අතර, ඔවුන්ගේ හැකියාවන්, ඉගෙනීමේ වේගය සහ ශක්තීන් එකිනෙකාට වෙනස් බව මම විශ්වාස කරමි. මගේ ඉගැන්වීමේ ප්‍රවේශය විෂය නිර්දේශය සම්පූර්ණ කිරීමෙන් පමණක් සීමා නොවේ. එක් එක් සිසුවා තනි තනිව අවබෝධ කරගෙන, ඔවුන්ගේ දුර්වලතා හඳුනාගෙන, ශක්තීන් වර්ධනය කරමින් අඛණ්ඩ දියුණුව කරා මඟපෙන්වීමට මම අවධානය යොමු කරමි.</p><p className="mt-5 max-w-3xl border-l-2 border-[#40E0D0] pl-4 text-lg font-semibold leading-8 text-white">මගේ අරමුණ ගණිතය ඉගැන්වීම සහ චෙස් පුහුණු කිරීම පමණක් නොව, විශ්වාසයෙන් යුත් ස්වාධීන චින්තකයන් බිහිකරමින්, සෑම සිසුවෙකුටම තම ඉහළම හැකියාව කරා ළඟාවීමට උපකාර කිරීමයි.</p><a href="#teaching-approach" className="mt-7 inline-block rounded-lg bg-amber-500 px-5 py-3 font-bold text-navy-dark">ඉගැන්වීමේ ක්‍රමය බලන්න ↓</a></div><InstructorPortrait language={language} /></div></section>
    <section className="bg-white py-14"><div className={wrap}><h2 className={h2}>අධ්‍යාපනික සහ වෘත්තීය ගමන</h2><div className="mt-7 grid gap-5 md:grid-cols-2"><article className="rounded-2xl border p-6"><h3 className="font-serif text-2xl text-navy">භෞතික විද්‍යාව පිළිබඳ විද්‍යාවේදී උපාධිය</h3><p className="mt-2 text-slate-600">රුහුණ විශ්වවිද්‍යාලය</p><p className="mt-4 leading-7 text-slate-600">භෞතික විද්‍යාව පිළිබඳ විද්‍යාවේදී උපාධිය සම්පූර්ණ කිරීමෙන් මගේ ගණිතමය අවබෝධය, විද්‍යාත්මක තර්කනය, විශ්ලේෂණාත්මක සහ සංකල්පීය චින්තනය ශක්තිමත් වූ අතර, න්‍යායාත්මක සහ ප්‍රායෝගික විද්‍යාව පිළිබඳ අගය කිරීම ද වර්ධනය විය.</p></article><article className="rounded-2xl border p-6"><h3 className="font-serif text-2xl text-navy">වෘත්තීය හා තාක්ෂණික පසුබිම</h3><ul className="mt-4 space-y-3 text-slate-600"><li>ජාවා මෘදුකාංග සංවර්ධනය පිළිබඳ පුළුල් පුහුණුව</li><li>කාර්මික පද්ධති ඉංජිනේරුවෙකු ලෙස පළපුරුද්ද</li><li>මෘදුකාංග ඉංජිනේරු පුහුණු අත්දැකීම්</li></ul></article></div></div></section>
    <section id="teaching-approach" className="bg-[#f5f7fa] py-14"><div className={wrap}><h2 className={h2}>සංකල්පය තේරුම් ගන්න. තර්කය හඳුනාගන්න. ස්වාධීනව විසඳන්න.</h2><p className="mt-4 max-w-3xl leading-7 text-slate-600">සූත්‍ර සහ ක්‍රම කටපාඩම් කිරීම වෙනුවට, ගණිත සංකල්ප පිළිබඳ සැබෑ අවබෝධයක් ගොඩනැගීම මගේ ඉගැන්වීමේ අරමුණයි. සිසුන්ට හේතුව විමසීමට, විවිධ අදහස් ගවේෂණය කිරීමට සහ තමන්ගේම විසඳුම් සොයාගැනීමට මඟපෙන්වමි.</p><div className="mt-7 grid gap-4 sm:grid-cols-2">{[['සංකල්ප අවබෝධය','සූත්‍ර භාවිතයට පෙර ගණිත මූලධර්ම තේරුම් ගන්න.'],['තර්කානුකූල සිතීම','සම්බන්ධතා, රටා සහ තාර්කික සබඳතා හඳුනාගන්න.'],['ස්වාධීන ගැටලු විසඳීම','විවිධ විසඳුම් ක්‍රම සලකා ස්වාධීනව සිතන්න.'],['ප්‍රායෝගික අවබෝධය','ගණිතය සැබෑ ජීවිතයේ යෙදුම් සමඟ සම්බන්ධ කරන්න.']].map(([title,copy])=><article key={title} className="rounded-xl border bg-white p-5"><h3 className="font-semibold text-navy">{title}</h3><p className="mt-2 text-slate-600">{copy}</p></article>)}</div></div></section>
    <section className="bg-navy py-14 text-white"><div className={wrap}><h2 className={h2}>ගණිතය සහ චෙස්. එකම අරමුණක්.</h2><p className="mt-4 max-w-3xl leading-7 text-slate-300">විෂයයන් දෙකම තාර්කික තර්කනය, ඉවසීම, විශ්ලේෂණය සහ ස්වාධීන ගැටලු විසඳීම වර්ධනය කරයි. විභාගවලින් ඔබ්බට සිතන, විශ්වාසයෙන් යුත් සිසුන් බිහිකිරීම අපගේ අරමුණයි.</p><AppLink to="/contact" className="mt-6 inline-block rounded-lg bg-amber-500 px-5 py-3 font-bold text-navy-dark">සම්බන්ධ වන්න <Arrow /></AppLink></div></section>
  </>
  const experience = [
    ['Comprehensive Master’s in Java Development', 'Training in structured programming, software development, logical reasoning and systematic problem-solving.'],
    ['Former Industrial Systems Engineer', 'Professional experience in industrial systems and process-oriented thinking, with an understanding of practical systems, efficiency and analytical decisions.'],
    ['Former Software Engineer Intern', 'Exposure to software engineering practices, programming concepts and modern technology.'],
  ]
  const audiences = [
    ['math', 'Young Mathematics Learners', 'Grades 1–9 learners building strong foundations and preparing for school examinations.', '/mathematics/grades-1-9', 'Explore Grades 1–9'],
    ['math', 'O/L Students', 'Learners preparing for G.C.E. Ordinary Level Mathematics and future A/L studies.', '/mathematics/ordinary-level', 'Explore O/L Mathematics'],
    ['math', 'A/L Students', 'Students studying Combined Mathematics who want deeper theoretical and practical understanding.', '/mathematics/advanced-level', 'Explore A/L Mathematics'],
    ['chess', 'Chess Learners', 'Children and young adults up to 20, from first steps through stronger play and competitive preparation.', '/chess-coaching', 'Explore Chess Coaching'],
  ]
  return <>
    <section className="relative overflow-hidden bg-navy-dark text-white">
      <div aria-hidden="true" className="pointer-events-none absolute -right-48 -top-48 size-[38rem] rounded-full border border-white/[0.07]" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-24 -top-24 size-[26rem] rounded-full border border-[#40E0D0]/10" />
      <div className={`${wrap} relative grid items-center gap-10 py-12 sm:py-16 lg:grid-cols-[1.05fr_.95fr] lg:gap-16 lg:py-20`}>
        <div><SectionEyebrow icon="mind">ABOUT THE INSTRUCTOR</SectionEyebrow><h1 className="mt-5 max-w-3xl font-serif text-[clamp(1.7rem,3.8vw,2.7rem)] leading-[1.02]">Every Student Has the <span className="text-[#40E0D0]">Potential to Succeed.</span></h1><p className="mt-5 text-lg font-semibold text-white">W.M.H.S. Wickramarathana</p><p className="mt-3 max-w-2xl leading-7 text-slate-300">I believe that every student is unique, with different abilities, learning speeds and strengths. My teaching approach goes beyond completing the syllabus. I focus on understanding each student individually, identifying their weaknesses, developing their strengths and guiding them towards continuous improvement.</p><p className="mt-5 max-w-2xl border-l-2 border-[#40E0D0] pl-4 text-lg font-semibold leading-7 text-white">My goal is not simply to teach Mathematics and train students in Chess, but to develop confident, independent thinkers and help every student achieve their highest potential.</p><div className="mt-7 flex flex-wrap gap-3"><a href="#teaching-approach" className="inline-flex min-h-12 items-center justify-center rounded-lg bg-amber-500 px-5 py-3 text-sm font-bold text-navy-dark transition hover:-translate-y-0.5">Explore My Teaching Approach <Arrow /></a><AppLink to="/contact" className="inline-flex min-h-12 items-center justify-center rounded-lg border border-white/20 px-5 py-3 text-sm font-semibold text-white transition hover:border-[#40E0D0]/60 hover:bg-white/5">Get in Touch <Arrow diagonal /></AppLink></div></div>
        <InstructorPortrait language={language} />
      </div>
    </section>

    <section className="bg-white py-12 sm:py-16 lg:py-20">
      <div className={wrap}><Intro eyebrow="ACADEMIC & PROFESSIONAL JOURNEY" icon="analysis" title="An analytical foundation. A practical perspective." titleClassName="mt-4 font-serif text-3xl leading-tight sm:text-4xl" copy="Academic study and professional experience across science, industrial systems and software inform a structured, practical approach to learning." />
        <div className="mt-9 grid gap-5 lg:grid-cols-[.8fr_1.2fr]">
          <article className="rounded-2xl border border-[#40E0D0]/30 bg-[#f4fbfa] p-6 sm:p-8"><SectionEyebrow icon="math">ACADEMIC BACKGROUND</SectionEyebrow><h3 className="mt-5 font-serif text-2xl text-navy">B.Sc. in Physical Science</h3><p className="mt-2 font-medium text-slate-600">University of Ruhuna</p><p className="mt-5 leading-7 text-slate-600">Completing my B.Sc. in Physical Science strengthened my mathematical understanding, scientific reasoning, analytical thinking and conceptual understanding, while deepening my appreciation of both theoretical and practical science.</p><div className="mt-6 flex flex-wrap gap-2">{['Mathematical understanding', 'Scientific reasoning', 'Analytical thinking', 'Conceptual learning'].map(tag => <span key={tag} className="rounded-full border border-[#40E0D0]/35 bg-white px-3 py-1.5 text-xs font-semibold text-navy">{tag}</span>)}</div></article>
          <div className="rounded-2xl border border-slate-200 p-6 sm:p-8"><SectionEyebrow icon="analysis">PROFESSIONAL & TECHNICAL BACKGROUND</SectionEyebrow><div className="mt-4 divide-y divide-slate-200">{experience.map(([title, copy]) => <article key={title} className="grid gap-2 py-4 first:pt-2 sm:grid-cols-[.75fr_1.25fr] sm:gap-6"><h3 className="font-semibold leading-6 text-navy">{title}</h3><p className="text-sm leading-6 text-slate-600">{copy}</p></article>)}</div></div>
        </div>
      </div>
    </section>

    <section id="teaching-approach" className="scroll-mt-24 bg-[#f5f7fa] py-12 sm:py-16 lg:py-20">
      <div className={wrap}><div className="max-w-3xl"><SectionEyebrow icon="math">MATHEMATICS EDUCATION</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight text-navy sm:text-4xl">Understand the concept. Discover the logic. Solve independently.</h2><p className="mt-4 leading-7 text-slate-600">My approach to Mathematics teaching focuses on developing a genuine understanding of concepts rather than simply memorising formulas and procedures.</p><p className="mt-3 leading-7 text-slate-600">From building strong mathematical foundations in younger students to exploring the depth of Pure and Applied Mathematics at Advanced Level, I encourage students to understand why mathematical methods work and how they can be applied to unfamiliar problems.</p></div>
        <PrincipleCards items={aboutMathPrinciples} />
        <div className="mt-6 flex flex-wrap gap-3">{[['Grades 1–9 Mathematics','/mathematics/grades-1-9'],['G.C.E. O/L Mathematics','/mathematics/ordinary-level'],['G.C.E. A/L Combined Mathematics','/mathematics/advanced-level']].map(([label, to]) => <AppLink key={to} to={to} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy transition hover:border-[#40E0D0] hover:bg-[#40E0D0]/10">{label} <Arrow diagonal /></AppLink>)}</div>
      </div>
    </section>

    <section className="bg-white py-12 sm:py-16 lg:py-20">
      <div className={wrap}><div className="max-w-3xl"><SectionEyebrow icon="chess">CHESS EDUCATION</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight text-navy sm:text-4xl">Think beyond the board.</h2><p className="mt-4 leading-7 text-slate-600">Chess is more than learning piece movements or memorising openings. It is an opportunity to develop patience, concentration, strategic thinking and independent decision-making.</p><p className="mt-3 leading-7 text-slate-600">My coaching approach focuses on helping students understand positions, evaluate possibilities, calculate variations and learn from their own games. Coaching is available for children and young adults up to 20 years old, from beginner to advanced levels.</p></div>
        <PrincipleCards items={aboutChessPrinciples} chess />
        <AppLink to="/chess-coaching" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-navy transition hover:border-[#40E0D0] hover:bg-[#40E0D0]/10">Explore Chess Coaching <Arrow diagonal /></AppLink>
      </div>
    </section>

    <section className="overflow-hidden bg-navy py-12 text-white sm:py-16 lg:py-20">
      <div className={wrap}><div className="mx-auto max-w-3xl text-center"><SectionEyebrow icon="mind">MATHEMATICS + CHESS</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight sm:text-4xl">Different disciplines. One powerful purpose.</h2><p className="mt-4 leading-7 text-slate-300">Mathematics and Chess may appear different, but both require logical reasoning, analytical thinking, patience and the ability to solve problems independently. Together, they provide meaningful opportunities to develop independent and disciplined thinkers.</p></div>
        <div className="relative mt-9 grid gap-4 md:grid-cols-[1fr_auto_1fr] md:items-stretch"><article className="rounded-2xl border border-white/10 bg-white/[0.045] p-6 sm:p-8"><SectionEyebrow icon="math">MATHEMATICS</SectionEyebrow><ul className="mt-5 grid gap-3 sm:grid-cols-2">{['Logical reasoning','Mathematical analysis','Conceptual understanding','Structured problem-solving'].map(item => <li key={item} className="flex items-center gap-3 text-sm text-slate-200"><span className="size-1.5 rounded-full bg-[#40E0D0]" />{item}</li>)}</ul></article><div className="grid place-items-center"><span className="grid size-12 place-items-center rounded-full border border-[#40E0D0]/35 bg-navy text-lg font-semibold text-[#40E0D0]">+</span></div><article className="rounded-2xl border border-white/10 bg-white/[0.045] p-6 sm:p-8"><SectionEyebrow icon="chess">CHESS</SectionEyebrow><ul className="mt-5 grid gap-3 sm:grid-cols-2">{['Strategic thinking','Decision-making','Concentration','Anticipating possibilities'].map(item => <li key={item} className="flex items-center gap-3 text-sm text-slate-200"><span className="size-1.5 rounded-full bg-amber-400" />{item}</li>)}</ul></article></div>
        <p className="mx-auto mt-7 max-w-4xl border-t border-white/10 pt-7 text-center font-serif text-xl leading-relaxed text-[#b7fbf4] sm:text-2xl">Developing the ability to think is more important than simply memorising the right answer.</p>
      </div>
    </section>

    <section className="bg-[#f5f7fa] py-12 sm:py-16 lg:py-20">
      <div className={wrap}><div className="grid gap-8 lg:grid-cols-[.8fr_1.2fr] lg:items-start"><div><SectionEyebrow icon="mind">TEACHING PHILOSOPHY</SectionEyebrow><h2 className="mt-4 font-serif text-3xl leading-tight text-navy sm:text-4xl">Not just teaching subjects. Developing thinkers.</h2><p className="mt-4 leading-7 text-slate-600">I believe meaningful education should go beyond examinations and immediate results. Students should develop the confidence to question, understand, analyse and solve problems independently.</p><p className="mt-3 leading-7 text-slate-600">My aim is to create a supportive learning environment where students are encouraged to think deeply, explore ideas and develop a genuine interest in what they learn.</p></div>
          <div className="grid gap-3">{[['Understand, Don’t Memorise','Build knowledge through understanding concepts and principles.'],['Think Independently','Encourage curiosity, questioning and independent reasoning.'],['Learn Beyond the Classroom','Develop skills and attitudes that remain valuable beyond examinations.']].map(([title, copy], i) => <article key={title} className="flex gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:p-6"><span className="grid size-11 shrink-0 place-items-center rounded-full bg-navy text-sm font-bold text-[#b7fbf4]">0{i+1}</span><div><h3 className="font-semibold text-navy">{title}</h3><p className="mt-1 text-sm leading-6 text-slate-600">{copy}</p></div></article>)}</div>
        </div></div>
    </section>

    <section className="bg-white py-12 sm:py-16 lg:py-20">
      <div className={wrap}><Intro eyebrow="WHO ARE MY CLASSES FOR?" icon="board" title="Learning journeys for different stages." copy="Each programme is shaped around the learner’s stage, goals and subject." /><div className="mt-8 grid gap-4 sm:grid-cols-2">{audiences.map(([icon, title, copy, to, link]) => <article key={title} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 sm:p-6"><span className="grid size-10 place-items-center rounded-lg bg-[#40E0D0]/15 text-navy">{icon === 'math' ? <MathAbilityIcon type="pattern" /> : <ChessTopicIcon type="strategy" />}</span><h3 className="mt-4 font-serif text-xl text-navy">{title}</h3><p className="mt-2 flex-1 text-sm leading-6 text-slate-600">{copy}</p><AppLink to={to} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#1769ff] hover:text-navy">{link} <Arrow diagonal /></AppLink></article>)}</div></div>
    </section>

    <section className="bg-navy-dark py-12 text-white sm:py-16 lg:py-20"><div className={`${wrap} grid items-center gap-8 lg:grid-cols-[1.15fr_.85fr]`}><div><SectionEyebrow icon="mind">THINK BEYOND LEARNING</SectionEyebrow><h2 className="mt-4 font-serif text-4xl sm:text-5xl">Learn with clarity.<br /><span className="text-[#40E0D0]">Think beyond.</span></h2><p className="mt-5 max-w-3xl leading-7 text-slate-300">Whether through mathematical reasoning or strategic chess thinking, the goal remains the same: helping students develop the knowledge, confidence and independent thinking abilities to approach challenges with purpose.</p></div><div className="grid grid-cols-2 gap-2 rounded-2xl border border-white/10 bg-white/[0.035] p-3" aria-hidden="true">{['∑','π','♞','∞','√','∴','♟','x²'].map((symbol, i) => <div key={i} className={`grid aspect-square place-items-center rounded-xl border border-white/[0.06] font-serif text-3xl ${i % 3 === 0 ? 'bg-[#40E0D0]/10 text-[#b7fbf4]' : 'bg-white/[0.025] text-white/60'}`}>{symbol}</div>)}</div></div></section>

    <section className="bg-white py-12 sm:py-16"><div className={`${wrap} rounded-2xl border border-slate-200 bg-[#f8fafc] p-6 sm:p-8 lg:p-10`}><div className="max-w-3xl"><SectionEyebrow icon="trophy">LET’S BEGIN</SectionEyebrow><h2 className="mt-4 font-serif text-3xl text-navy sm:text-4xl">Let’s begin a meaningful learning journey.</h2><p className="mt-4 leading-7 text-slate-600">Interested in Mathematics classes or Chess Coaching? Get in touch to discuss your learning goals and find the right programme.</p></div><div className="mt-6 flex flex-wrap gap-3"><AppLink to="/mathematics" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-[#40E0D0]">Explore Mathematics <Arrow diagonal /></AppLink><AppLink to="/chess-coaching" className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-navy hover:border-[#40E0D0]">Explore Chess Coaching <Arrow diagonal /></AppLink><AppLink to="/contact" className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-amber-500 px-4 py-2.5 text-sm font-bold text-navy-dark hover:brightness-105">Contact Me <Arrow diagonal /></AppLink></div></div></section>
  </>
}

function NotFound() {
  return <section className="grid min-h-[65vh] place-items-center bg-[#f5f7fa] px-5 text-center"><div><p className="text-sm font-bold tracking-widest text-[#1769ff]">404 · PAGE NOT FOUND</p><h1 className="mt-4 font-serif text-4xl text-navy">That page isn’t here.</h1><p className="mt-4 text-slate-600">Use the navigation to find a course or return home.</p><AppLink to="/" className="mt-7 inline-flex rounded-lg bg-amber-500 px-5 py-3 font-semibold text-white">Back to home</AppLink></div></section>
}

function routePath() { return window.location.pathname.split('/').filter(Boolean).join('/') ? '/' + window.location.pathname.split('/').filter(Boolean).join('/') : '/' }

function CredentialsBanner({ language = 'en', path }) {
  const isSinhala = language === 'si'
  const isChessCoaching = path === '/chess-coaching'
  const viewportRef = useRef(null)
  const dragRef = useRef(null)
  const suppressClickRef = useRef(false)
  const pauseAutoAdvanceRef = useRef(false)
  const lastInteractionRef = useRef(0)
  const englishProgramme = [
    { icon: 'syllabus', title: '100% Syllabus Coverage', detail: 'Complete coverage of the prescribed syllabus, ensuring that every subject area and topic is thoroughly taught.' },
    { icon: 'concept', title: 'Concept-Based Learning', detail: 'Developing a strong foundation and deep understanding of mathematical concepts rather than relying solely on memorisation.' },
    { icon: 'student', title: 'Individual Student Attention', detail: "Identifying each student's weaknesses and providing additional guidance and support to improve their academic performance." },
    { icon: 'calendar', title: 'Term Examination Preparation', detail: 'Special preparation and targeted practice for every school term examination.' },
    { icon: 'progress', title: 'Continuous Progress Monitoring', detail: 'Regular assessments and monitoring of individual student progress to ensure consistent academic improvement.' },
    { icon: 'solve', title: 'Step-by-Step Problem Solving', detail: 'Providing clear explanations and structured methods to solve mathematical problems accurately and confidently.' },
    { icon: 'pastpaper', title: 'Past Paper Discussions', detail: 'Systematic discussion of previous examination papers, focusing on important questions, marking schemes and effective examination techniques.' },
    { icon: 'model', title: 'Model Paper Discussions', detail: 'Comprehensive model paper practice to develop examination readiness, accuracy and time-management skills.' },
  ]
  const sinhalaProgramme = [
    ['100% විෂය නිර්දේශ ආවරණය', 'නියමිත විෂය නිර්දේශය සම්පූර්ණයෙන් ආවරණය කරමින්, සෑම විෂය කොටසක්ම සහ පාඩමක්ම හොඳින් උගන්වනු ලැබේ.'],
    ['සංකල්ප මත පදනම් වූ ඉගෙනීම', 'කටපාඩම් කිරීම මත පමණක් රඳා නොසිට, ගණිත සංකල්ප පිළිබඳ ශක්තිමත් පදනමක් සහ ගැඹුරු අවබෝධයක් ගොඩනඟමු.'],
    ['එක් එක් සිසුවාට පුද්ගලික අවධානය', 'සෑම සිසුවෙකුගේම දුර්වලතා හඳුනාගෙන, අධ්‍යාපනික දියුණුව සඳහා අමතර මඟපෙන්වීම සහ සහාය ලබා දෙමු.'],
    ['වාර විභාග සඳහා සූදානම', 'සෑම පාසල් වාර විභාගයක් සඳහාම විශේෂ සූදානම සහ ඉලක්කගත පුහුණුව ලබා දෙමු.'],
    ['අඛණ්ඩ ප්‍රගති අධීක්ෂණය', 'අධ්‍යාපනික දියුණුව අඛණ්ඩව පවත්වා ගැනීමට නිතිපතා ඇගයීම් සහ එක් එක් සිසුවාගේ ප්‍රගතිය නිරීක්ෂණය කරමු.'],
    ['පියවරෙන් පියවර ගැටලු විසඳීම', 'ගණිත ගැටලු නිවැරදිව සහ විශ්වාසයෙන් විසඳීමට පැහැදිලි විස්තර සහ ක්‍රමානුකූල ක්‍රම ලබා දෙමු.'],
    ['පසුගිය ප්‍රශ්න පත්‍ර සාකච්ඡා', 'වැදගත් ප්‍රශ්න, ලකුණු දීමේ ක්‍රම සහ ඵලදායී විභාග තාක්ෂණ කෙරෙහි අවධානය යොමු කරමින් පසුගිය ප්‍රශ්න පත්‍ර ක්‍රමානුකූලව සාකච්ඡා කරමු.'],
    ['ආදර්ශ ප්‍රශ්න පත්‍ර සාකච්ඡා', 'විභාග සූදානම, නිවැරදිභාවය සහ කාල කළමනාකරණය වර්ධනය කිරීමට පුළුල් ආදර්ශ ප්‍රශ්න පත්‍ර පුහුණුව ලබා දෙමු.'],
  ]
  const programme = englishProgramme.map((item, index) => isSinhala ? { ...item, title: sinhalaProgramme[index][0], detail: sinhalaProgramme[index][1] } : item)
  const sinhalaChessCoachingProgramme = [
    { text: '♟️ දරුවාගේ අනාගතය වෙනුවෙන් අදම චෙස් ක්‍රීඩාවට හුරු කරමු!', emphasis: true },
    { text: 'කුඩා කාලයේ සිටම චෙස් ක්‍රීඩාව ඉගෙන ගැනීම දරුවෙකුගේ ජීවිතයට ලබාදිය හැකි වටිනාම ත්‍යාගයක්.' },
    { text: 'අද චෙස් ක්‍රීඩාවෙන් ලබන පුහුණුව, හෙට දවසේ නව පාසලකට හෝ නව විශ්වවිද්‍යාලයකට පිවිසෙන විට පමණක් නොව, ජීවිතයේ ඕනෑම අභියෝගයකට සාර්ථකව මුහුණ දීමටත් මහඟු ශක්තියක් වේ.' },
    { text: '♟️ වයස අවුරුදු 5 සිට 20 දක්වා දූ දරුවන් සඳහා,' },
    { text: 'චෙස් ක්‍රීඩාවේ A අකුරේ සිට Z දක්වා සියලුම මූලික හා උසස් දැනුම සමඟ ක්‍රමානුකූල පුහුණුවක් ලබාදීමට මම සූදානම්.', emphasis: true },
    { text: 'චෙස් ක්‍රීඩාව තුළින් දරුවාට,' },
    { text: '🧠 බුද්ධිමය හැකියාව වර්ධනය කරගැනීමට' },
    { text: '🎯 අවධානය සහ මතක ශක්තිය දියුණු කරගැනීමට' },
    { text: '💡 තීරණ ගැනීමේ හැකියාව වැඩි කරගැනීමට' },
    { text: '♟️ උපායශීලීව සිතීමට' },
    { text: '🏆 ජය පරාජය සම සිතින් භාරගැනීමට' },
    { text: '💪 ආත්මවිශ්වාසය වර්ධනය කරගැනීමට' },
    { text: 'අවස්ථාව ලැබේ.' },
    { text: 'අද පුංචි පියවරක් තබන්න. හෙට දවසේ දක්ෂ චෙස් ක්‍රීඩකයෙකු බිහි කරන්න!', emphasis: true },
    { text: "♟️ Let's Learn Chess – From A to Z!", italic: true },
  ]
  const englishChessCoachingProgramme = [
    { text: '♟️ Help your child discover chess today for a brighter future!', emphasis: true },
    { text: 'Learning chess from an early age is one of the most valuable gifts you can give a child.' },
    { text: 'The training children gain through chess today gives them strength not only when entering a new school or university tomorrow, but also to face any challenge in life successfully.' },
    { text: '♟️ For children aged 5 to 20,' },
    { text: 'I am ready to provide structured coaching from A to Z in chess, covering all essential fundamentals and advanced knowledge.', emphasis: true },
    { text: 'Chess gives children the opportunity to:' },
    { text: '🧠 Develop intellectual ability' },
    { text: '🎯 Improve concentration and memory' },
    { text: '💡 Strengthen decision-making skills' },
    { text: '♟️ Think strategically' },
    { text: '🏆 Learn to accept winning and losing with composure' },
    { text: '💪 Build self-confidence' },
    { text: 'Take a small step today. Help shape tomorrow’s skilled chess player!', emphasis: true },
    { text: "♟️ Let's Learn Chess – From A to Z!", italic: true },
  ]
  const chessCoachingProgramme = isSinhala ? sinhalaChessCoachingProgramme : englishChessCoachingProgramme
  const bannerItems = isChessCoaching ? chessCoachingProgramme : programme
  const iconPaths = {
    academy: 'M3 10 12 3l9 7M5 9v11h14V9M9 20v-6h6v6',
    syllabus: 'm5 12 4 4L19 6M4 4h16v16H4z',
    concept: 'M9 18h6m-5 3h4m-2-18a7 7 0 0 0-4 12.7c.8.5 1 1.3 1 2.3h6c0-1 .2-1.8 1-2.3A7 7 0 0 0 12 3Z',
    student: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm6-7h4m-2-2v4',
    calendar: 'M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z',
    progress: 'M3 3v18h18M7 14l4-4 4 3 6-7',
    solve: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h2m4 0v2m-6 4h2m4-4v4',
    pastpaper: 'M6 3h9l5 5v13H6zM14 3v6h6M9 13h8m-8 4h8',
    model: 'M8 3h8m-7 0v4h6V3m-9 2H5v16h14V5h-1m-9 8 2 2 4-4',
  }
  const programmeLabel = isChessCoaching
    ? chessCoachingProgramme.map(item => item.text).join(' · ')
    : programme.map(item => item.title + '. ' + item.detail).join(' · ')
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const interval = window.setInterval(() => {
      const viewport = viewportRef.current
      if (!viewport || pauseAutoAdvanceRef.current || Date.now() - lastInteractionRef.current < 5000) return
      if (viewport.scrollLeft + viewport.clientWidth >= viewport.scrollWidth - 4) {
        viewport.scrollTo({ left: 0, behavior: 'smooth' })
        return
      }
      const firstItem = viewport.querySelector('.credential-item')
      const track = viewport.querySelector('.credentials-track')
      if (!firstItem || !track) return
      const gap = Number.parseFloat(window.getComputedStyle(track).columnGap) || 0
      viewport.scrollBy({ left: firstItem.getBoundingClientRect().width + gap, behavior: 'smooth' })
    }, 4500)
    return () => window.clearInterval(interval)
  }, [])
  return <section aria-label={isChessCoaching ? isSinhala ? 'චෙස් පුහුණුව පිළිබඳ තොරතුරු' : 'Chess coaching information' : isSinhala ? 'චෙස් සහ ගණිත ඇකඩමියේ ඉගැන්වීමේ ක්‍රමවේදය සහ අධ්‍යයන කැපවීම්' : 'Chess and Maths Academy teaching methodology and academic commitments'} className={`credentials-banner site-chrome sticky top-[4.5rem] z-40 border-y border-sky-300/15 text-white${isChessCoaching ? ' chess-coaching-banner' : ''}`}>
    <div
      className="credentials-carousel"
      onMouseEnter={() => { pauseAutoAdvanceRef.current = true }}
      onMouseLeave={event => { pauseAutoAdvanceRef.current = event.currentTarget.contains(document.activeElement) }}
      onFocusCapture={() => { pauseAutoAdvanceRef.current = true }}
      onBlurCapture={event => { if (!event.currentTarget.contains(event.relatedTarget)) pauseAutoAdvanceRef.current = event.currentTarget.matches(':hover') }}
    >
      <div
        ref={viewportRef}
        className="credentials-viewport"
        role="region"
        aria-roledescription="carousel"
        aria-label={isChessCoaching ? isSinhala ? 'චෙස් පුහුණුව පිළිබඳ විස්තර' : 'Chess coaching details' : isSinhala ? 'ඉගැන්වීමේ විශේෂාංග' : 'Teaching features'}
        onTouchStart={() => { pauseAutoAdvanceRef.current = true }}
        onTouchEnd={event => {
          lastInteractionRef.current = Date.now()
          pauseAutoAdvanceRef.current = event.currentTarget.contains(document.activeElement)
        }}
        onTouchCancel={() => { pauseAutoAdvanceRef.current = false }}
        onPointerDown={event => {
          if (event.pointerType !== 'mouse' || event.button !== 0) return
          dragRef.current = { pointerId: event.pointerId, startX: event.clientX, scrollLeft: event.currentTarget.scrollLeft, moved: false }
          event.currentTarget.setPointerCapture(event.pointerId)
          pauseAutoAdvanceRef.current = true
        }}
        onPointerMove={event => {
          const drag = dragRef.current
          if (!drag || drag.pointerId !== event.pointerId) return
          const delta = event.clientX - drag.startX
          if (Math.abs(delta) > 4) drag.moved = true
          if (drag.moved) event.currentTarget.scrollLeft = drag.scrollLeft - delta
        }}
        onPointerUp={event => {
          const drag = dragRef.current
          if (!drag || drag.pointerId !== event.pointerId) return
          if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
          suppressClickRef.current = drag.moved
          dragRef.current = null
          pauseAutoAdvanceRef.current = event.currentTarget.matches(':hover') || event.currentTarget.contains(document.activeElement)
          if (suppressClickRef.current) window.setTimeout(() => { suppressClickRef.current = false }, 0)
        }}
        onPointerCancel={event => {
          dragRef.current = null
          pauseAutoAdvanceRef.current = event.currentTarget.matches(':hover') || event.currentTarget.contains(document.activeElement)
        }}
      >
        <div className="credentials-track">{bannerItems.map(item => <button
          key={isChessCoaching ? item.text : item.title}
          type="button"
          className="credential-item"
          aria-label={isChessCoaching ? item.text : `${item.title}. ${item.detail}`}
          onClick={event => {
            if (suppressClickRef.current) {
              event.preventDefault()
              suppressClickRef.current = false
              return
            }
            const viewport = viewportRef.current
            if (viewport) {
              const itemLeft = event.currentTarget.getBoundingClientRect().left - viewport.getBoundingClientRect().left + viewport.scrollLeft
              viewport.scrollTo({ left: itemLeft, behavior: 'smooth' })
            }
            lastInteractionRef.current = Date.now()
          }}
        >
          <span aria-hidden="true" className="credential-icon">{isChessCoaching
            ? '♟'
            : <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={iconPaths[item.icon]} /></svg>}
          </span>
          {!isChessCoaching && <span aria-hidden="true" className="credential-check">✅</span>}
          <span className="credential-copy">{isChessCoaching
            ? <span className={`credential-message${item.emphasis ? ' emphasis' : ''}${item.italic ? ' italic' : ''}`}>{item.text}</span>
            : <><strong>{item.title}</strong><span>{item.detail}</span></>}
          </span>
          <span className="credentials-separator" aria-hidden="true">✦</span>
        </button>)}</div>
      </div>
    </div>
    <span className="sr-only">{programmeLabel}</span>
  </section>
}
function App() {
  const [path, setPath] = useState(routePath())
  const [language, setLanguage] = useState(() => localStorage.getItem('site-language') || 'en')
  useEffect(() => { localStorage.setItem('site-language', language); document.documentElement.lang = language }, [language])
  useEffect(() => {
    const handlePopState = () => setPath(routePath())
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }) }, [path])
  let page
  if (path === '/') page = <><Hero language={language} /><Mathematics language={language} /><Chess language={language} /><WhyChoose language={language} /><Instructor language={language} /><Steps language={language} /><LearningSignals language={language} /><ContactPreview language={language} /></>
  else if (path === '/mathematics') page = <MathematicsPage language={language} />
  else if (courseDetails[path]) page = <CoursePage course={courseDetails[path]} language={language} route={path} />
  else if (path === '/chess-coaching') page = <ChessPage language={language} />
  else if (path === '/about') page = <AboutPage language={language} />
  else if (path === '/contact') page = <Contact language={language} />
  else page = <NotFound />
  return <><Navbar path={path} language={language} setLanguage={setLanguage} /><div aria-hidden="true" className="h-[4.5rem]" /><CredentialsBanner language={language} path={path} /><main key={path}>{page}</main><div aria-hidden="true" className="h-36 sm:h-24" /><Footer language={language} /></>
}
export default App
