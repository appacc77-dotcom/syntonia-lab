import { useRef, useState } from 'react'
import { TEST_AUDIO } from '../content/testAudio.js'

const clock = (seconds) => {
  const value = Number.isFinite(seconds) ? Math.floor(seconds) : 0
  return `${String(Math.floor(value / 60)).padStart(2, '0')}:${String(value % 60).padStart(2, '0')}`
}

/** Включили одну запись: остальные на странице встают на паузу. */
const pauseOthers = (current) => document.querySelectorAll('audio').forEach((item) => { if (item !== current) item.pause() })

/**
 * Плеер одной записи. Без src показывает, что записи пока нет. Вид: .audio-player в polish.css.
 * mini: строка в списках кабинета, с рисунком звука. duration: длина в секундах, пока файл не загружен.
 */
export function AudioPlayer({ src, title, mini = false, duration = 0 }) {
  const audio = useRef(null)
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [length, setLength] = useState(duration)
  const [failed, setFailed] = useState(false)
  const ready = Boolean(src) && !failed
  const toggle = () => {
    if (!audio.current.paused) audio.current.pause()
    else audio.current.play().catch((error) => { if (error.name !== 'AbortError') setFailed(true) })
  }
  return (
    <>
    <div className={`audio-player${mini ? ' audio-mini' : ''}`} role="group" aria-label={title}>
      <button type="button" className="audio-play" disabled={!ready} onClick={toggle} aria-label={`${playing ? 'Пауза' : 'Слушать'}${mini ? `. ${title}` : ''}`}>
        <svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true">
          <path d={playing ? 'M5 3h3.5v14H5zM11.5 3H15v14h-3.5z' : 'M5 2.5 17 10 5 17.5z'} fill="currentColor" />
        </svg>
      </button>
      {ready ? (
        <>
          <input
            type="range" className="audio-seek" min="0" max={length || 1} step="0.1" value={Math.min(time, length || 1)}
            style={{ '--done': `${length ? (time / length) * 100 : 0}%` }}
            aria-label="Место в записи" aria-valuetext={`${clock(time)} из ${clock(length)}`}
            onChange={(event) => { audio.current.currentTime = Number(event.target.value); setTime(audio.current.currentTime) }}
          />
          <span className="audio-time">{mini ? clock(time || length) : `${clock(time)} / ${clock(length)}`}</span>
        </>
      ) : <span className="audio-empty">{src ? 'Запись не загрузилась. Обнови страницу' : 'Запись скоро появится'}</span>}
      {src ? (
        <audio
          ref={audio} src={src} preload={mini ? 'none' : 'metadata'}
          onLoadedMetadata={(event) => setLength(event.currentTarget.duration)}
          onDurationChange={(event) => setLength(event.currentTarget.duration)}
          onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
          onPlay={(event) => { pauseOthers(event.currentTarget); setPlaying(true) }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
          onError={() => setFailed(true)}
        />
      ) : null}
    </div>
    {!mini && ready && src.endsWith(TEST_AUDIO) ? <p className="audio-note">Пока здесь тестовая запись: лес и птицы</p> : null}
    </>
  )
}
