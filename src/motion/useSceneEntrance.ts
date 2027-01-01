import { useRef, type RefObject } from 'react'
import { gsap, useGSAP } from '../lib/gsap'
import { motionTokens } from './scene-tokens'

export function useSceneEntrance(root: RefObject<HTMLElement | null>, reduced: boolean, sections = 'main > *') {
  const skipEntrances = useRef(false)
  useGSAP(() => {
    if (reduced) {
      skipEntrances.current = true
      root.current?.getAnimations({ subtree: true }).forEach(animation => animation.cancel())
      return
    }
    if (skipEntrances.current || !('IntersectionObserver' in window)) return

    // Prepare each entrance inside the GSAP context. Scrolling only starts it once.
    const entrances = new Map<Element, gsap.core.Tween>()
    const observer = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        observer.unobserve(target)
        entrances.get(target)?.play()
      }
    }, { rootMargin: '48px' })
    for (const scene of root.current!.querySelectorAll(sections)) {
      const parts = scene.querySelectorAll('[data-enter]')
      if (!parts.length) continue
      entrances.set(scene, gsap.from(parts, {
        paused: true,
        opacity: 0.65,
        y: motionTokens.distance.reveal,
        stagger: motionTokens.stagger,
        duration: motionTokens.duration.entrance,
        ease: motionTokens.ease.editorial,
        clearProps: 'opacity,transform',
      }))
      observer.observe(scene)
    }
    return () => {
      observer.disconnect()
      entrances.clear()
    }
  }, { scope: root, dependencies: [reduced, sections], revertOnUpdate: true })
}
