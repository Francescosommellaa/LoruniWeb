import { motionMedia } from '../motion/runtime'
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Maximize, Minimize, Pause, Play, RotateCcw } from 'lucide-react'
import { Button } from './Button'
import { Slider } from './Slider'
import { SmokeEffect } from '../motion/SmokeEffect'
import './Video.css'

type Playback = { action: string, playing: boolean, toggle: () => void }

export type VideoProps = {
  /** Root-relative paths to a silent film and its cover. */
  src: string
  poster: string
  label: string
  loop?: boolean
  surface?: 'light' | 'dark'
} & (
  | { controls?: true, children?: never }
  | { controls: false, children: (playback: Playback) => ReactNode }
)

// A timeupdate may render just one player before the media query dispatches
// change. Publish the new preference to all players in the same event.
const motion = typeof window === 'undefined' ? null :
  window.matchMedia(motionMedia.visual)
const listeners = new Set<() => void>()
let motionAllowed = motion?.matches ?? false
const notify = () => {
  motionAllowed = motion?.matches ?? false
  listeners.forEach(update => update())
}
function subscribe(update: () => void) {
  if (!listeners.size) {
    motionAllowed = motion?.matches ?? false
    motion?.addEventListener('change', notify)
  }
  listeners.add(update)
  return () => {
    listeners.delete(update)
    if (!listeners.size) motion?.removeEventListener('change', notify)
  }
}

const local = (path: string) => /^\/(?!\/)[^\\\s]+$/.test(path)
const clock = (s: number) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0')

export function Video(props: VideoProps) {
  return <Player key={props.src} {...props} />
}

function Player({ src, poster, label, loop = true, surface = 'light', children: Controls }: VideoProps) {
  const panel = useRef<HTMLDivElement>(null)
  const media = useRef<HTMLVideoElement>(null)
  const animated = useSyncExternalStore(subscribe, () => motionAllowed, () => false)
  const [playing, setPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [duration, setDuration] = useState(0)
  const [ended, setEnded] = useState(false)
  const [failed, setFailed] = useState(!local(src))
  const [fullscreen, setFullscreen] = useState(false)
  const controlsSurface = fullscreen ? 'dark' : surface
  const [expandable, setExpandable] = useState(() => typeof document !== 'undefined' && document.fullscreenEnabled)

  useEffect(() => {
    if (!animated) media.current?.pause()
  }, [animated])

  useEffect(() => {
    const node = panel.current!
    const video = media.current!
    const update = () => setFullscreen(document.fullscreenElement === node)
    node.addEventListener('fullscreenchange', update)
    return () => {
      node.removeEventListener('fullscreenchange', update)
      video.pause()
    }
  }, [])

  const toggle = () => {
    const video = media.current!
    if (!video.paused) video.pause()
    else {
      void video.play().catch(error => {
        // A quick second activation can cancel play before its promise resolves.
        if (error.name !== 'AbortError') setFailed(true)
      })
    }
    // paused changes synchronously. The play event may arrive much later on a cold start.
    setPlaying(!video.paused)
    if (!video.paused) setEnded(false)
  }
  const action = playing ? 'Pausa' : ended ? 'Rivedi' : elapsed ? 'Riprendi' : 'Riproduci'
  const toggleScreen = () => {
    const request = fullscreen ? document.exitFullscreen() : panel.current!.requestFullscreen()
    void request.catch(() => setExpandable(!!document.fullscreenElement))
  }
  const seek = (value: number) => {
    media.current!.currentTime = value
    setElapsed(value)
    setEnded(false)
  }

  return <div className="loruni-video" role="group" aria-label={label} ref={panel}>
    <div className="video-window">
      <div className="video-frame">
        <video ref={media} src={local(src) ? src : undefined} poster={local(poster) ? poster : undefined}
          style={{ maxWidth: '100%' }}
          preload="none" muted playsInline loop={loop && animated} aria-label={label}
          data-cursor-action={failed || Controls ? undefined : playing ? 'pause' : 'play'}
          onClick={failed || Controls ? undefined : toggle}
          onPlay={event => { setPlaying(!event.currentTarget.paused); setEnded(false) }}
          onPause={event => setPlaying(!event.currentTarget.paused)}
          onEnded={() => setEnded(true)}
          onError={() => setFailed(true)}
          onLoadedMetadata={event => {
            if (Number.isFinite(event.currentTarget.duration)) setDuration(event.currentTarget.duration)
          }}
          onTimeUpdate={event => setElapsed(event.currentTarget.currentTime)} />
        {!failed && <SmokeEffect />}
      </div>
    </div>
    {failed ? <span role="status">Video non disponibile.</span> : Controls ? <Controls action={action} playing={playing} toggle={toggle} /> :
      <div className="video-controls" data-surface={controlsSurface}>
        <Button rounded iconPosition="only" aria-label={action} onClick={toggle}
          data-cursor-action={playing ? 'pause' : 'play'}
          icon={<span className="video-symbol motion-swap" data-playing={playing} data-ended={ended}>
            <Play /><Pause /><RotateCcw />
          </span>} />
        <Slider label="Posizione nel video" surface={controlsSurface} size="compact" showValue={false} min={0} step={0.1}
          max={duration || 1} disabled={!duration} value={elapsed} formatValue={clock} onValueChange={seek} />
        <span className="video-time">{clock(elapsed)}{duration > 0 && <span> / {clock(duration)}</span>}</span>
        {expandable && <Button rounded variant="ghost" iconPosition="only" onClick={toggleScreen}
          aria-label={fullscreen ? 'Esci da schermo intero' : 'Schermo intero'}
          icon={fullscreen ? <Minimize /> : <Maximize />} />}
      </div>}
  </div>
}
