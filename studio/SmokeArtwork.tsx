// Original illustrations for the Studio. The surface filter samples the rendered SVG.
export function SmokeArtwork({ scene }: { scene: string }) {
  const eclipse = scene === 'Eclissi'
  const plain = scene === 'Chiaro' || scene === 'Scuro'
  return (
    <svg className="smoke-art" viewBox="0 0 760 480" preserveAspectRatio="xMidYMid slice"
      role="img" aria-label={plain ? 'Onde concentriche' : eclipse ? 'Disco scuro in controluce' : 'Coppa con ciliegia al tramonto'}>
      {plain ? (
        <g fill="none" stroke="currentColor" opacity=".34">
          {Array.from({ length: 44 }, (_, i) =>
            <ellipse key={i} cx="488" cy="238" rx={50 + i * 6} ry={35 + i * 3.8}
              transform={`rotate(${i * 3.2 - 60} 488 238)`} />)}
        </g>
      ) : <>
        <defs>
          <radialGradient id="sunset" cx=".62" cy=".48" r=".7">
            <stop stopColor="#fff4c9" /><stop offset=".23" stopColor="#ffba72" />
            <stop offset=".45" stopColor="#ff5621" /><stop offset=".68" stopColor="#a62a0d" />
            <stop offset=".88" stopColor="#441511" /><stop offset="1" stopColor="#1c1316" />
          </radialGradient>
          <linearGradient id="sun" x2="0" y2="1">
            <stop stopColor="#fff7d5" /><stop offset=".52" stopColor="#ffac57" />
            <stop offset="1" stopColor="#e7451d" />
          </linearGradient>
          <radialGradient id="eclipse" cx=".46" cy=".4" r=".6">
            <stop stopColor="#161417" /><stop offset=".81" stopColor="#21191b" />
            <stop offset=".97" stopColor="#511811" /><stop offset="1" stopColor="#ff6332" />
          </radialGradient>
          <linearGradient id="crystal">
            {['#fff6bc','#fff','#71200c','#ffd995','#fff','#8e270b','#280d10','#fff2c3','#fff'].map((color, i) =>
              <stop key={i} offset={i / 8} stopColor={color} />)}
          </linearGradient>
          <linearGradient id="bitter" x2=".12" y2="1">
            <stop stopColor="#ff9d27" /><stop offset=".16" stopColor="#f93a00" />
            <stop offset=".55" stopColor="#c71f00" /><stop offset="1" stopColor="#530c08" />
          </linearGradient>
          <radialGradient id="cherry" cx=".33" cy=".23" r=".78">
            <stop stopColor="#ff7952" /><stop offset=".22" stopColor="#b21709" />
            <stop offset=".7" stopColor="#430609" /><stop offset="1" stopColor="#210e0b" />
          </radialGradient>
          <linearGradient id="shade">
            <stop stopColor="#180f15" stopOpacity=".84" /><stop offset="1" stopColor="#250f11" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect width="760" height="480" fill="url(#sunset)" />
        <circle cx="473" cy="229" r="189" fill={eclipse ? 'url(#eclipse)' : 'url(#sun)'} />
        {eclipse ? (
          <g stroke="url(#crystal)" fill="none" opacity=".8" transform="rotate(-32 473 229)">
            {Array.from({ length: 40 }, (_, i) =>
              <ellipse key={i} cx="473" cy="229" rx={211 + i * 4} ry={28 + i * 2.45} />)}
          </g>
        ) : (
          <g transform="translate(473 0)">
            <ellipse cx="22" cy="424" rx="195" ry="12" fill="#490c11" opacity=".46" />
            <ellipse cy="418" rx="92" ry="12" fill="url(#bitter)" stroke="url(#crystal)" />
            <path fill="url(#crystal)" d="M-89 417Q-12 411 -7 387Q-3 355 -7 291Q-8 261 -41 250H41Q8 261 7 291Q3 355 7 387Q12 411 89 417Q0 434 -89 417" />
            <path fill="#fff5c8" opacity=".24" stroke="white" d="M-161 148C-150 222 -71 264 0 264S150 222 161 148Z" />
            <path fill="url(#bitter)" d="M-149 170C-126 225 -58 255 0 255S126 225 149 170Z" />
            <ellipse cy="170" rx="149" ry="14" fill="#ff6916" stroke="#ffe0a2" />
            <ellipse cy="171" rx="140" ry="10" fill="url(#bitter)" />
            <ellipse cy="148" rx="161" ry="15" fill="none" stroke="url(#crystal)" />
            <path d="M-161 148C-150 222 -71 264 0 264S150 222 161 148M-161 148C-161 169 161 169 161 148" fill="none" stroke="url(#crystal)" />
            <g stroke="url(#crystal)" fill="none">
              {Array.from({ length: 37 }, (_, i) => {
                const x = Math.sin((i - 18) * .084)
                const height = 15 * Math.sqrt(1 - x * x)
                return <path key={i} opacity={.16 + .34 * Math.abs(x)}
                  d={`M${x * 160} ${148 + height}Q${x * 131} ${224 + height} ${x * 14} 261`} />
              })}
            </g>
            <path d="M-156 150Q-140 207 -73 236Q-125 208 -144 154Z M143 154Q124 204 87 228Q135 201 149 152Z" fill="#fff9cc" opacity=".8" />
            <path d="M-85 177L98 76" stroke="#47200e" />
            <circle cx="98" cy="76" r="4" fill="url(#crystal)" />
            <circle cx="-16" cy="139" r="24" fill="url(#cherry)" />
            <path d="M-32 132Q-29 124 -21 123" stroke="#ffe8b1" fill="none" strokeLinecap="round" />
          </g>
        )}
        <rect width="360" height="480" fill="url(#shade)" />
      </>}
    </svg>
  )
}
