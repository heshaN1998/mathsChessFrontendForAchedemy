import { useState } from 'react'

const courses = [
  { id: 'grade-1-9', number: '01', icon: '∑', title: 'Grade 1–9 Mathematics', description: 'Build a confident foundation in mathematics, one clear idea at a time.', points: ['Grade-appropriate lessons', 'Calculation and concept practice', 'Exercises, revision and individual attention'], tag: 'Strong foundations' },
  { id: 'ol-mathematics', number: '02', icon: '↗', title: 'O/L Mathematics', description: 'Understand the syllabus deeply and approach every exam question with a plan.', points: ['Complete syllabus coverage', 'Past papers and model papers', 'Structured revision and time management'], tag: 'Exam preparation' },
  { id: 'al-combined-mathematics', number: '03', icon: 'π', title: 'A/L Combined Mathematics', description: 'Make sense of advanced concepts and develop the tools to solve challenging problems.', points: ['Pure and Applied Mathematics', 'Tutorials and advanced problem-solving', 'Past papers and structured preparation'], tag: 'Advanced learning' },
]

const navLinks = [
  ['Home', 'home'], ['Mathematics', 'mathematics'], ['Grade 1–9', 'grade-1-9'], ['O/L Mathematics', 'ol-mathematics'], ['A/L Combined Mathematics', 'al-combined-mathematics'], ['Chess Coaching', 'chess'], ['About', 'instructor'], ['Contact', 'contact'],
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
const whitePieces = '♔♕♖♗♘♙'
const heroPieces = { 1: '♞', 6: '♞', 8: '♟', 15: '♟', 48: '♙', 55: '♙', 57: '♘', 62: '♘' }
const miniPieces = { 3: '♚', 4: '♛', 11: '♟', 12: '♟', 19: '♞', 28: '♟', 35: '♙', 44: '♙', 51: '♘', 59: '♕', 60: '♔' }

function Arrow({ diagonal = false }) { return <span aria-hidden="true">{diagonal ? '↗' : '→'}</span> }

function Board({ pieces, className = '' }) {
  return <div aria-hidden="true" className={`grid aspect-square w-full grid-cols-8 grid-rows-8 ${className}`}>
    {Array.from({ length: 64 }, (_, i) => <span key={i} className={`grid place-items-center text-[clamp(1.25rem,6vw,2.25rem)] leading-none ${(Math.floor(i / 8) + i) % 2 ? 'bg-navy' : 'bg-cream'} ${whitePieces.includes(pieces[i] || ' ') ? 'text-gold' : 'text-slate-500'}`}>{pieces[i]}</span>)}
  </div>
}

function Brand() {
  return <a href="#home" className="flex items-center gap-3">
    <span className="grid size-10 place-items-center bg-navy font-serif text-xl text-gold ring-1 ring-gold/40">W</span>
    <span className="font-serif text-lg font-semibold leading-tight">Wickramarathana<span className="block font-sans text-[10px] tracking-[0.2em] text-gold">MATHEMATICS · CHESS</span></span>
  </a>
}

function Navbar() {
  const [open, setOpen] = useState(false)
  return <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 text-navy shadow-sm backdrop-blur">
    <nav aria-label="Main navigation" className={`${wrap} !max-w-7xl flex flex-wrap items-center justify-between gap-x-6 py-3`} onClick={e => e.target.closest('a') && setOpen(false)} onKeyDown={e => e.key === 'Escape' && setOpen(false)}>
      <Brand />
      <button type="button" className="grid size-10 place-items-center rounded-sm border border-slate-300 text-sm font-semibold transition hover:border-navy lg:hidden" aria-expanded={open} aria-label={open ? 'Close navigation menu' : 'Open navigation menu'} onClick={() => setOpen(!open)}><span className="text-lg">{open ? '×' : '☰'}</span></button>
      <div className={`${open ? 'flex' : 'hidden'} order-3 w-full flex-col border-t border-slate-100 py-3 text-sm font-medium lg:order-none lg:flex lg:w-auto lg:flex-row lg:items-center lg:gap-1 lg:border-0 lg:py-0`}>
        {navLinks.map(([label, id]) => <a key={id} href={`#${id}`} className="rounded px-3 py-2 transition hover:bg-soft hover:text-gold lg:text-xs xl:text-sm">{label}</a>)}
      </div>
      <a href="#contact" className="hidden rounded-sm bg-navy px-4 py-3 text-xs font-semibold text-white transition hover:bg-navy-dark 2xl:inline-flex">Get in touch <span className="ml-2 text-gold">↗</span></a>
    </nav>
  </header>
}

function Hero() {
  return <section id="home" className="relative isolate overflow-hidden bg-navy-dark text-white">
    <div aria-hidden="true" className="pointer-events-none absolute -right-32 top-1/4 size-96 rounded-full border border-white/10" />
    <div className={`${wrap} grid items-center gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_.9fr] lg:gap-20 lg:py-24`}>
      <div>
        <p className={eyebrow}>MATHEMATICS & CHESS COACHING</p>
        <h1 className="mt-6 font-serif text-[clamp(2.9rem,8vw,5.6rem)] leading-[1.02] tracking-tight">Learn with clarity.<br /><em className="text-gold">Think beyond.</em></h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-slate-300">Build knowledge, sharpen your thinking and find confidence in every challenge — in mathematics and chess.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <a href="#mathematics" className={`${btn} bg-gold text-navy-dark hover:brightness-110`}>Explore mathematics <Arrow /></a>
          <a href="#chess" className={`${btn} border border-white/30 hover:border-gold hover:text-gold`}>Discover chess coaching <Arrow /></a>
        </div>
      </div>
      <figure className="mx-auto w-full max-w-md rounded-sm border border-white/15 bg-white/[0.03] p-3 shadow-2xl sm:p-5">
        <div className="mb-3 flex items-center justify-between px-1 text-[0.62rem] font-semibold tracking-[0.18em] text-slate-300"><span>THINK · PLAN · GROW</span><span>01 / LEARNING</span></div>
        <Board pieces={heroPieces} className="border-8 border-white/10 shadow-2xl" />
        <figcaption className="mt-4 text-center font-serif italic text-slate-300">Every great move begins with understanding.</figcaption>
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
      {courses.map(c => <article key={c.id} id={c.id} className="group flex scroll-mt-28 flex-col rounded-sm border border-slate-200 bg-white p-6 shadow-[0_8px_30px_#102a5608] transition duration-300 hover:-translate-y-1 hover:border-gold/70 hover:shadow-[0_18px_40px_#102a5618] sm:p-8">
        <div className="flex items-center justify-between"><span aria-hidden="true" className="grid size-12 place-items-center bg-soft font-serif text-3xl text-gold">{c.icon}</span><span className="text-[0.65rem] font-bold uppercase tracking-[0.16em] text-slate-500">{c.tag}</span></div>
        <h3 className="mt-6 font-serif text-2xl leading-snug text-navy">{c.title}</h3>
        <p className="mt-3 leading-relaxed text-slate-600">{c.description}</p>
        <ul className="my-6 space-y-3 border-t border-slate-200 pt-6 text-sm">{c.points.map(p => <li key={p} className="flex gap-3"><span aria-hidden="true" className="text-gold">✓</span>{p}</li>)}</ul>
        <a href="#contact" className="mt-auto text-sm font-bold text-navy hover:text-gold">Contact for classes <Arrow diagonal /></a>
      </article>)}
    </div>
  </div></section>
}

function Chess() {
  const topics = ['Rules & fundamentals', 'Opening principles', 'Middlegame strategy', 'Endgame technique', 'Tactics & calculation', 'Game analysis']
  return <section id="chess" className="relative overflow-hidden bg-navy py-20 text-white lg:py-28"><div className="absolute inset-y-0 right-0 hidden w-1/3 bg-white/[0.025] lg:block" /><div className={`${wrap} relative grid items-center gap-12 lg:grid-cols-2 lg:gap-20`}>
    <figure className="mx-auto w-full max-w-lg rounded-sm border border-white/10 bg-white/[0.03] p-4 sm:p-6"><Board pieces={miniPieces} className="border-4 border-gold/30" /><figcaption className="mt-4 text-center font-serif italic text-slate-300">A game of patience, perspective and possibility.</figcaption></figure>
    <div>
      <p className={eyebrow}>02 / CHESS COACHING</p>
      <h2 className={h2}>Make your <em className="text-gold">next move</em> a thoughtful one.</h2>
      <p className="mt-5 leading-relaxed text-slate-300">Chess is a wonderful way to practise clear thinking. Learn the principles behind the pieces, then build the confidence to make them your own.</p>
      <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">{topics.map((t, i) => <li key={t} className="flex items-center gap-4 border-b border-white/15 py-3 text-sm"><span className="text-xs tracking-widest text-gold">0{i + 1}</span>{t}</li>)}</ul>
      <p className="mt-5 text-sm text-slate-300">For beginners through advanced players, including preparation for competitive play.</p>
      <a href="#contact" className={`${btn} mt-8 bg-gold text-navy-dark hover:brightness-110`}>Ask about chess coaching <Arrow /></a>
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
  return <section id="contact" className="bg-white py-20 text-navy lg:py-28"><div className={`${wrap} grid items-stretch gap-8 lg:grid-cols-[1.05fr_.95fr] lg:gap-14`}>
    <div className="flex flex-col justify-center rounded-sm bg-navy-dark px-6 py-9 text-white sm:px-10 sm:py-12 lg:px-12">
      <p className={eyebrow}>LET’S TALK</p>
      <h2 className="mt-4 max-w-xl font-serif text-4xl leading-[1.08] tracking-tight sm:text-5xl lg:text-[3.6rem]">Ready to take<br className="hidden sm:block" /> the next step?</h2>
      <p className="mt-5 max-w-md leading-7 text-slate-300">Get in touch to ask about mathematics classes or chess coaching.</p>
      <div className="mt-8 space-y-3">{[['+94715437643', '071 543 7643'], ['+94772487643', '077 248 7643']].map(([tel, label]) => <a key={tel} href={`tel:${tel}`} className="flex min-h-16 items-center justify-between gap-4 border border-white/20 px-5 py-4 font-serif text-xl transition hover:border-gold hover:text-gold sm:text-2xl"><span>{label}</span><span className="shrink-0 font-sans text-[0.65rem] font-bold tracking-widest">CALL ↗</span></a>)}</div>
    </div>
    <div className="flex flex-col justify-center rounded-sm border border-slate-200 bg-[#f7f8fa] px-6 py-9 sm:px-10 sm:py-12 lg:px-12">
      <div className="pb-8"><p className="text-[0.65rem] font-bold tracking-[0.18em] text-gold">LOCATION</p><h3 className="mt-3 font-serif text-2xl text-navy">Class location</h3><p className="mt-3 max-w-md leading-7 text-slate-600">Teaching location to be confirmed. Please contact the instructor for details.</p></div>
      <div className="border-t border-slate-200 py-8"><p className="text-[0.65rem] font-bold tracking-[0.18em] text-gold">ENQUIRIES</p><h3 className="mt-3 font-serif text-2xl text-navy">Mathematics & chess</h3><p className="mt-3 max-w-md leading-7 text-slate-600">For students and families looking for a thoughtful, supportive learning experience.</p></div>
      <a href="tel:+94715437643" className="inline-flex items-center gap-3 self-start border-b border-gold pb-2 text-sm font-bold text-navy transition hover:text-gold">Call to enquire <Arrow diagonal /></a>
    </div>
  </div></section>
}

function Footer() {
  return <footer className="bg-[#091a35] py-8 text-sm text-slate-300"><div className={`${wrap} flex flex-col gap-6 border-t border-white/10 pt-8 text-white sm:flex-row sm:items-center sm:justify-between`}>
    <Brand /><p>© {new Date().getFullYear()} W.M.H.S. Wickramarathana</p><a href="#home" className="hover:text-gold">Back to top ↑</a>
  </div></footer>
}

function App() {
  return <><Navbar /><main><Hero /><Mathematics /><Chess /><WhyChoose /><Instructor /><Steps /><Enquiry /><Contact /></main><Footer /></>
}

export default App
