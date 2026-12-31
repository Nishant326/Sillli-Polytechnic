import { useState } from "react";

const contacts = Array.from({ length: 15 }, (_, i) => (i - 7) * 9);

// The traces live in board coordinates. Project them onto the top plane.
function Board({ y, size, depth, fill, children }) {
  const h = size * 0.5;
  return (
    <g
      transform={`translate(280 ${y})`}
      stroke="#95ddff"
      strokeWidth="1.1"
      strokeLinejoin="round"
    >
      <path
        d={`M-${size} 0 L0 ${h} L${size} 0 v${depth} L0 ${h + depth} L-${size} ${depth}Z`}
        fill="#092645"
      />
      <path
        d={`M0 ${h} l${size} -${h} v${depth} l-${size} ${h}Z`}
        fill="#164d85"
      />
      <g transform="matrix(1 .5 -1 .5 0 0)">
        <rect
          x={-size / 2}
          y={-size / 2}
          width={size}
          height={size}
          fill={fill}
        />
        {children}
      </g>
    </g>
  );
}

export default function ChipDiagram() {
  const [spread, setSpread] = useState(86);
  return (
    <figure className="chip-diagram">
      <svg
        viewBox="0 0 560 410"
        aria-label="Interactive exploded view of a processor"
        role="img"
      >
        <g stroke="#6092c4" strokeWidth="1" fill="none" opacity=".65">
          <path
            d="M30 163l500 250M530 163L30 413M280 5v398M80 288h400"
            strokeDasharray="6 6"
          />
          {[120, 440].map((x) => (
            <path key={x} d={`M${x} 90v240`} strokeDasharray="2 6" />
          ))}
          <path d="M24 294l225 112m62 0l225-112M24 282L280 154l256 128" />
        </g>
        <Board y={280} size={204} depth={10} fill="#0b3964">
          {[0, 90, 180, 270].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              {contacts.map((x, i) => (
                <g key={x}>
                  <path
                    d={`M${x} 34v${21 + (i % 4) * 4}l${x / 3} ${Math.abs(x / 3)}V94`}
                    stroke={i % 4 === 0 ? "#54ffcb" : "#439bcb"}
                    fill="none"
                  />
                  <circle cx={(x * 4) / 3} cy="94" r="2" fill="#aefbe4" />
                </g>
              ))}
              <circle cx="91" cy="91" r="5" fill="#061834" />
            </g>
          ))}
        </Board>
        <Board y={266 - spread * 0.86} size={160} depth={12} fill="#104dd0">
          {[0, 90, 180, 270].map((angle) => (
            <g key={angle} transform={`rotate(${angle})`}>
              {contacts.map((x) => (
                <rect
                  key={x}
                  x={x - 2.3}
                  y="54"
                  width="4.6"
                  height="19"
                  stroke="none"
                  fill="#c3eaff"
                />
              ))}
            </g>
          ))}
          <rect x="-49" y="-49" width="98" height="98" fill="#0f2856" />
        </Board>
        <Board y={249 - spread * 1.69} size={106} depth={16} fill="#74fbd4">
          <rect
            x="-45"
            y="-45"
            width="90"
            height="90"
            fill="#88ffdd"
            stroke="#098d87"
          />
          <text
            textAnchor="middle"
            y="12"
            fontSize="38"
            fontWeight="800"
            fill="#082546"
            stroke="none"
          >
            SP
          </text>
          <circle cx="-38" cy="38" r="3" fill="#082546" stroke="none" />
        </Board>
        <g
          fontFamily="monospace"
          fontSize="12"
          letterSpacing="1.4"
          fill="#bbddff"
        >
          {[
            [386, 249 - spread * 1.69, 1, "DIE"],
            [120, 266 - spread * 0.86, -1, "PACKAGE"],
            [484, 280, 1, "PCB"],
          ].map(([x, y, dir, label]) => (
            <g key={label} transform={`translate(${x} ${y})`}>
              <path
                d={`M0 0l${dir * 25} -25h${dir * 40}`}
                stroke="#74fbd4"
                fill="none"
              />
              <circle r="3" fill="#74fbd4" />
              <text
                x={dir * 32}
                y="-33"
                textAnchor={dir === 1 ? "start" : "end"}
              >
                {label}
              </text>
            </g>
          ))}
        </g>
      </svg>
      <figcaption className="flex items-center gap-4 font-mono text-xs">
        <button type="button" onClick={() => setSpread(0)}>
          Assemble
        </button>
        <input
          type="range"
          aria-label="Processor layer spacing"
          className="min-w-0 flex-1 cursor-ew-resize"
          value={spread}
          onChange={(e) => setSpread(Number(e.target.value))}
        />
        <button type="button" onClick={() => setSpread(100)}>
          Explode
        </button>
      </figcaption>
    </figure>
  );
}
