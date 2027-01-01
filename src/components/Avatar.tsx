import { useState } from 'react'
import './Avatar.css'

export type AvatarProps = {
  name: string
  /** Root-relative path to a local profile picture. */
  src?: string
  /** Use when the author's name is already visible next to the avatar. */
  decorative?: boolean
}

export function Avatar({ name, src, decorative = false }: AvatarProps) {
  const label = name.trim() || 'Ospite'
  const initials = label.normalize().toUpperCase().split(/\s+/)
    .map(word => word.match(/[\p{L}\p{N}]\p{M}*/u)?.[0]).filter(Boolean)
  const letters = (initials[0] ?? 'O') + (initials.length > 1 ? initials.at(-1) : '')
  const photo = src && /^\/(?!\/)[^\\\s]+$/.test(src) ? src : undefined

  return (
    <span className="loruni-avatar motion-crossfade" role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label} aria-hidden={decorative || undefined}>
      <Portrait key={label} src={photo} letters={letters} />
    </span>
  )
}

// Keep the loaded image for the reverse fade, never across different authors.
function Portrait({ src, letters }: { src?: string, letters: string }) {
  const [loaded, setLoaded] = useState<string>()
  const image = src ?? loaded
  const ready = !!src && src === loaded
  return (
    <>
      <span data-visible={!ready}>{letters}</span>
      {image && <img key={image} src={image} alt="" data-visible={ready}
        onLoad={() => setLoaded(image)} onError={() => setLoaded(undefined)} />}
    </>
  )
}
