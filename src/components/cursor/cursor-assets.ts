/// <reference types="vite/client" />
import rest from './cursor-rest.svg?no-inline'
import hover from './cursor-hover.svg?no-inline'
import press from './cursor-press.svg?no-inline'
import text from './cursor-text.svg?no-inline'
import image from './cursor-image.svg?no-inline'
import card from './cursor-card.svg?no-inline'
import link from './cursor-link.svg?no-inline'
import drag from './cursor-drag.svg?no-inline'
import disabled from './cursor-disabled.svg?no-inline'
import loading from './cursor-loading.svg?no-inline'
import expand from './cursor-expand.svg?no-inline'
import collapse from './cursor-collapse.svg?no-inline'
import previous from './cursor-previous.svg?no-inline'
import next from './cursor-next.svg?no-inline'
import draw from './cursor-draw.svg?no-inline'
import play from './cursor-play.svg?no-inline'
import pause from './cursor-pause.svg?no-inline'
import email from './cursor-email.svg?no-inline'
import phone from './cursor-phone.svg?no-inline'
import download from './cursor-download.svg?no-inline'

export const commonCursors = { rest, hover, press, text, image, card, link, drag, disabled }
export const cursorAssets = { ...commonCursors, loading, expand, collapse, previous, next, draw, play, pause, email, phone, download }
