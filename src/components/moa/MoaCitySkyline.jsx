import { useMemo } from 'react'

/*
 * Deterministic procedural skyline used in the Command Center hero.
 * Keeps the original prototype's animated city (twinkling windows, beacons
 * and flowing network arcs) while sitting inside the light app theme.
 */
function mulberry32(a) {
  return function random() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function buildScene() {
  const rnd = mulberry32(0x5eed1)

  const stars = Array.from({ length: 80 }, (_, index) => ({
    id: `star-${index}`,
    cx: +(rnd() * 1300).toFixed(1),
    cy: +(rnd() * 120).toFixed(1),
    r: +(rnd() * 1.2 + 0.2).toFixed(2),
    fill: rnd() > 0.3 ? '#a5f3fc' : '#fde68a',
    opacity: +(0.12 + rnd() * 0.45).toFixed(2),
    duration: +(2.4 + rnd() * 4).toFixed(1),
    delay: +(rnd() * 4).toFixed(1),
  }))

  const buildings = []
  let x = -16
  while (x < 1320) {
    const width = 14 + rnd() * 26
    const height = 26 + Math.pow(rnd(), 1.32) * 92
    const y = 200 - height
    const cols = Math.max(1, Math.floor(width / 8))
    const rows = Math.max(1, Math.floor(height / 12))

    const windows = []
    for (let column = 0; column < cols; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        if (rnd() > 0.64) {
          windows.push({
            id: `${buildings.length}-${column}-${row}`,
            x: +(x + 3 + column * 8).toFixed(1),
            y: +(y + 4 + row * 11).toFixed(1),
            warm: rnd() > 0.85,
            opacity: +(0.22 + rnd() * 0.55).toFixed(2),
          })
        }
      }
    }

    const mast = height > 88 && rnd() > 0.45

    buildings.push({
      id: `bldg-${buildings.length}`,
      x: +x.toFixed(1),
      y: +y.toFixed(1),
      width: +width.toFixed(1),
      height: +(height + 2).toFixed(1),
      alt: rnd() > 0.55,
      windows,
      mast,
      mastX: +(x + width / 2).toFixed(1),
      mastY: +(y - 9).toFixed(1),
    })

    x += width + 2 + rnd() * 6
  }

  return { stars, buildings }
}

export default function MoaCitySkyline({ className = '' }) {
  const { stars, buildings } = useMemo(buildScene, [])

  return (
    <svg
      className={className}
      viewBox="0 0 1300 200"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="moa-city-bldg-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#153a61" />
          <stop offset="1" stopColor="#08192e" />
        </linearGradient>
        <linearGradient id="moa-city-bldg-2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1d4875" />
          <stop offset="1" stopColor="#0a2038" />
        </linearGradient>
        <linearGradient id="moa-city-horizon" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0f3b66" stopOpacity="0" />
          <stop offset="1" stopColor="#0f3b66" stopOpacity=".32" />
        </linearGradient>
      </defs>

      <rect x="0" y="118" width="1300" height="82" fill="url(#moa-city-horizon)" />

      <g>
        {stars.map((star) => (
          <circle
            key={star.id}
            className="moa-city-star"
            cx={star.cx}
            cy={star.cy}
            r={star.r}
            fill={star.fill}
            opacity={star.opacity}
            style={{
              animationDuration: `${star.duration}s`,
              animationDelay: `${star.delay}s`,
            }}
          />
        ))}
      </g>

      <g>
        {buildings.map((building) => (
          <g key={building.id}>
            <rect
              x={building.x}
              y={building.y}
              width={building.width}
              height={building.height}
              fill={
                building.alt ? 'url(#moa-city-bldg-2)' : 'url(#moa-city-bldg-1)'
              }
            />
            {building.windows.map((window) => (
              <rect
                key={window.id}
                x={window.x}
                y={window.y}
                width="2.2"
                height="3.4"
                rx=".6"
                fill={window.warm ? '#fbbf24' : '#7dd3fc'}
                opacity={window.opacity}
              />
            ))}
            {building.mast && (
              <>
                <line
                  x1={building.mastX}
                  x2={building.mastX}
                  y1={building.y}
                  y2={building.mastY}
                  stroke="#38bdf8"
                  strokeWidth=".8"
                  opacity=".5"
                />
                <circle
                  className="moa-beacon"
                  cx={building.mastX}
                  cy={building.mastY}
                  r="1.4"
                  fill="#fb7185"
                  opacity=".85"
                />
              </>
            )}
          </g>
        ))}
      </g>

      <g
        fill="none"
        stroke="#38bdf8"
        strokeWidth="1.1"
        strokeDasharray="5 9"
        opacity=".42"
      >
        <path className="moa-city-arc" d="M330 196C430 60 620 18 760 58" />
        <path className="moa-city-arc" d="M470 198C580 70 800 40 960 92" />
        <path className="moa-city-arc" d="M620 200C720 86 920 58 1130 118" />
      </g>

      <g>
        <circle r="2.2" fill="#bff7ff" opacity=".9">
          <animateMotion
            dur="5.5s"
            repeatCount="indefinite"
            path="M330 196C430 60 620 18 760 58"
          />
        </circle>
        <circle r="1.8" fill="#7dffe0" opacity=".85">
          <animateMotion
            dur="7s"
            begin="1.2s"
            repeatCount="indefinite"
            path="M470 198C580 70 800 40 960 92"
          />
        </circle>
        <circle r="2" fill="#9fe4ff" opacity=".9">
          <animateMotion
            dur="6.4s"
            begin="2.4s"
            repeatCount="indefinite"
            path="M620 200C720 86 920 58 1130 118"
          />
        </circle>
      </g>
    </svg>
  )
}
