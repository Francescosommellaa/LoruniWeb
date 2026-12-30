import {
  Activity, AlignEndVertical, AlignHorizontalJustifyStart, AlignHorizontalSpaceAround,
  ArrowLeftRight, ArrowRightLeft, ArrowUpDown, ArrowUpToLine, Badge, Ban, Bell, BetweenHorizontalStart,
  BetweenVerticalStart, Blend, Bold, BookOpen, CalendarDays, CaseSensitive, CaseUpper, ChartBar, ChartPie,
  ChartSpline, ChevronDown, ChevronsDown, ChevronsDownUp, ChevronsUp, CircleAlert, CircleCheck, CircleDot,
  CircleSmall, CircleStar, CircleUserRound, Clock, Columns2, Columns3, Command, Component, Copy, Crop, Crosshair,
  Ellipsis, ExternalLink, Eye, FileImage, FileText, FileUp, Focus, Funnel, Gauge, Goal, Grid2X2, Grid3X3,
  Group, Hash, Highlighter, Hourglass, Image, Inbox, Info, Keyboard, Layers, LayoutDashboard, Lightbulb,
  Link2, ListChecks, ListCollapse, ListFilter, ListOrdered, ListPlus, ListTodo, ListTree, LoaderCircle,
  Locate, LockKeyhole, Martini, Megaphone, Menu, MessageSquareDashed, MessageSquareMore, MessageSquareQuote,
  MessageSquareText, Minus, MonitorPlay, MonitorSmartphone, MousePointer2, MousePointerClick, Move,
  MoveHorizontal, MoveVertical, Palette, PanelBottom, PanelBottomDashed, PanelLeft, PanelRight,
  PanelRightDashed, PanelRightOpen, PanelTop, PanelTopDashed, PanelsLeftBottom, PanelsTopLeft, Pause, Pin,
  Play, RectangleEllipsis, RectangleHorizontal, Route, Rows3, Ruler, Scaling, Search, SearchX,
  SeparatorHorizontal, SeparatorVertical, Shapes, ShieldAlert, Signpost, SlidersHorizontal, Smartphone,
  Sparkle, Spline, Square, SquareCheck, SquareDashed, SquareMousePointer, SquareRoundCorner, Stamp, Star,
  SunMoon, SwatchBook, TableCellsMerge, Tag, TextAlignStart, TextCursor, TextCursorInput, TextInitial,
  Smile, ToggleRight, Trash2, TriangleAlert, Type, Undo2, Video, X, Zap,
  type LucideIcon,
} from 'lucide-react'

const pages: Record<string, LucideIcon> = {
  panoramica: LayoutDashboard, componenti: Component,
  colori: Palette, tipografia: Type, gradienti: Blend, spaziature: AlignHorizontalSpaceAround,
  raggi: SquareRoundCorner, materiali: Layers, dimensioni: Ruler, movimento: Spline, marchio: Stamp,

  button: MousePointerClick, link: Link2, 'navigation-link': Signpost, breadcrumbs: Route,
  'action-button': SquareMousePointer, 'split-button': PanelRight, switch: ToggleRight,

  input: TextCursorInput, label: Tag, 'number-input': Hash, textarea: TextAlignStart,
  'destructive-confirmation-input': ShieldAlert, select: ListCollapse, combobox: ListFilter,
  multiselect: ListChecks, filtri: Funnel, 'date-picker': CalendarDays, 'time-picker': Clock,
  checkbox: SquareCheck, 'radio-button': CircleDot, choicebox: ListTodo, slider: SlidersHorizontal,
  'range-slider': MoveHorizontal, 'file-upload': FileUp, feedback: MessageSquareText, fieldset: Group,

  toast: Bell, error: CircleAlert, banner: Megaphone, tooltip: MessageSquareMore,
  collapse: ChevronsDownUp, 'mostra-altro': ChevronsDown, misura: Gauge,
  'progress-bar': ChartBar, griglia: Grid2X2, scroller: MoveVertical,
  separatore: Minus, modal: PanelsTopLeft, foglio: PanelRightOpen, 'destructive-action-modal': Trash2,
  skeleton: RectangleEllipsis, 'empty-state': Inbox, shaker: Martini, badge: Badge, 'icon-circle': CircleStar,
  'status-dot': CircleSmall, avatar: CircleUserRound, video: Video, brace: PanelRightDashed, cursor: MousePointer2,
}

// Shared examples keep the same sign across guides. The base example uses its page icon.
const examples: Record<string, LucideIcon> = {
  indirizzo: TextAlignStart, continuo: Spline, regolazioni: SlidersHorizontal, estremi: MoveHorizontal,
  superficie: FileUp, deposito: Inbox, raccolta: Grid2X2, 'pagina-corrente': Locate, scena: Image, gesti: MousePointerClick,
  guida: BookOpen, dimensioni: Ruler, varianti: Shapes, icona: Sparkle, icone: BetweenHorizontalStart,
  rounded: SquareRoundCorner, arrotondati: SquareRoundCorner, disabled: Ban, disabilitate: Ban,
  loading: LoaderCircle, attesa: Hourglass, caricamento: LoaderCircle, larghezza: MoveHorizontal, 'due-livelli': ListTree,
  testo: TextCursor, 'nuova-scheda': ExternalLink, 'menu-verticale': Rows3, 'menu-orizzontale': Columns3,
  direzioni: ArrowLeftRight, copia: Copy, menu: Menu, 'dots-menu': Ellipsis, chiudi: X, password: Eye,
  contatore: ListPlus, cerca: Search, calendario: CalendarDays, orologio: Clock, comando: Command,
  chevron: ChevronDown, 'back-to-top': ArrowUpToLine, prefisso: PanelLeft, tema: SunMoon,
  affissi: BetweenHorizontalStart, segmenti: Columns2, ricerca: Search, scorciatoia: Keyboard,
  validazione: CircleCheck, etichetta: Tag, 'sola-lettura': LockKeyhole, campo: TextCursorInput, grafia: CaseSensitive,
  multipli: ListChecks, lista: ListFilter, suggerimenti: Lightbulb, permanenti: Pin, 'si-no': ToggleRight,
  singola: CircleDot, multipla: ListChecks, opzione: Ban, gruppo: Group, 'in-linea': AlignHorizontalJustifyStart,
  select: ListCollapse, metadati: Info, 'senza-piede': PanelBottomDashed, 'senza-titolo': PanelTopDashed,
  gruppi: PanelsTopLeft, errore: CircleAlert, avviso: TriangleAlert, righe: Rows3, jsx: Bold, link: Link2,
  persistente: Pin, azione: MousePointerClick, annulla: Undo2, successo: CircleCheck, 'senza-etichetta': MessageSquareDashed,
  card: RectangleHorizontal, 'card-azione': SquareMousePointer, riferimento: Hash, posizione: Locate,
  immediato: Zap, allineamento: AlignEndVertical, contenuto: TextInitial, stato: Activity, aspetto: MessageSquareText,
  default: PanelTop, multiple: Rows3, stati: SlidersHorizontal, contenuti: ListTree, aperto: ChevronsUp,
  'senza-bordo': SquareDashed, valore: Hash, scala: Palette, intervalli: SlidersHorizontal, secondario: Blend,
  archi: ChartSpline, spicchio: ChartPie, 'spicchio-dimensioni': Scaling, 'spicchio-colori': SwatchBook,
  massimo: Goal, soglie: Gauge, colori: Palette, fasi: ListOrdered, larghezze: MoveHorizontal, spessori: BetweenVerticalStart,
  guide: Grid3X3, unite: TableCellsMerge, responsive: MonitorSmartphone, 'unite-responsive': PanelsLeftBottom,
  colonne: Columns3, sovrapposte: Layers, ritaglio: Crop, croci: Crosshair, tratteggio: SquareDashed, pagina: FileImage,
  verticale: MoveVertical, orizzontale: MoveHorizontal, libero: Move, 'verticale-pulsanti': ArrowUpDown,
  'orizzontale-pulsanti': ArrowLeftRight, scheda: RectangleHorizontal, scorrimento: PanelTop,
  riquadro: Square, focus: Focus, mobile: Smartphone, combobox: ListFilter, toast: Bell,
  dettaglio: PanelRight, filtri: PanelLeft, nota: PanelBottom, irreversibile: Trash2, reversibile: Undo2,
  forme: Shapes, statico: Pause, risultati: SearchX, colore: Palette, pulsante: MousePointerClick,
  evidenza: Highlighter, giudizio: Smile, percorso: Link2, passaggi: ArrowRightLeft, foto: Image, iniziali: CaseUpper,
  recensione: MessageSquareQuote, valutazione: Star, 'senza-ripetizione': Play, 'senza-controlli': MonitorPlay,
}

export function searchIcon(href: string) {
  const [section, page = section, example] = href.slice(1).split('/')
  if (page === 'action-button' && example === 'scorrimento') return MoveHorizontal
  if (page === 'separatore' && example === 'orizzontale') return SeparatorHorizontal
  if (page === 'separatore' && example === 'verticale') return SeparatorVertical
  if (page === 'input' && example === 'icone') return Shapes
  return examples[example] ?? pages[page] ?? FileText
}
