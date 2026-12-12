import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './App.css'
import App from './App.jsx'
import logoUrl from './assets/Neon Green Maths Logo transparent.png'
import soundtrackUrl from './assets/Interstellar Main Theme Extra Extended Soundtrack by Hans Zimmer.mp3'

function LoadingScreen() {
  return <main className="loading-screen" role="status" aria-label="Loading Mathematics and Chess">
    <section className="loading-panel">
      <img className="loading-logo" src={logoUrl} alt="Think Beyond Mathematics and Chess" />
      <p className="loading-eyebrow">MATHEMATICS <span aria-hidden="true">/</span> CHESS</p>
      <div className="loading-brand">
        <section className="loading-discipline loading-math">
          <span className="loading-index loading-icon" aria-hidden="true">∑</span>
          <h1>Mathematics</h1>
          <p>Learn with clarity.</p>
        </section>
        <span className="loading-divider" aria-hidden="true" />
        <section className="loading-discipline loading-chess">
          <span className="loading-index loading-icon" aria-hidden="true">♞</span>
          <h1>Chess</h1>
          <p>Think beyond.</p>
        </section>
      </div>
      <div className="loading-status"><span>Preparing your learning space</span><div className="loading-bubbles" aria-hidden="true"><span className="signal-bubble signal-red" /><span className="signal-bubble signal-yellow" /><span className="signal-bubble signal-green" /></div></div>
    </section>
  </main>
}
const soundtrack = new Audio(soundtrackUrl)
soundtrack.loop = true
soundtrack.preload = 'auto'
soundtrack.volume = 0.35
window.siteSoundtrack = soundtrack
const notifySoundtrackState = () => window.dispatchEvent(new Event('site-soundtrack-state'))
const retrySoundtrackAfterInteraction = async () => {
  soundtrack.muted = false
  try {
    await soundtrack.play()
    document.removeEventListener('pointerdown', retrySoundtrackAfterInteraction)
    document.removeEventListener('keydown', retrySoundtrackAfterInteraction)
  } catch (error) {
    soundtrack.muted = true
    console.error('Unable to start the background music after user interaction.', error)
  }
  notifySoundtrackState()
}

soundtrack.play().then(notifySoundtrackState).catch(() => {
  soundtrack.muted = true
  notifySoundtrackState()
  document.addEventListener('pointerdown', retrySoundtrackAfterInteraction, { once: true })
  document.addEventListener('keydown', retrySoundtrackAfterInteraction, { once: true })
})

const root = createRoot(document.getElementById('root'))
root.render(<StrictMode><LoadingScreen /></StrictMode>)
window.setTimeout(() => root.render(<StrictMode><App /></StrictMode>), 2000)
