import gsap from 'gsap'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(useGSAP)

// Register ScrollTrigger here when the first scroll scene actually needs it.
export { gsap, useGSAP }
