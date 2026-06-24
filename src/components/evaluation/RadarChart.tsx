interface RadarChartProps {
  data: { label: string; value: number }[];
  size?: number;
  color?: string;
}

export function RadarChart({ data, size = 256, color = '#2563EB' }: RadarChartProps) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.38;
  const levels = 5;
  const angleSlice = (2 * Math.PI) / data.length;

  const getPoint = (i: number, value: number) => {
    const angle = angleSlice * i - Math.PI / 2;
    const r = (value / 100) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const getGridPoint = (i: number, level: number) => {
    const angle = angleSlice * i - Math.PI / 2;
    const r = (level / levels) * radius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const polygonPoints = data.map((d, i) => {
    const pt = getPoint(i, d.value);
    return `${pt.x},${pt.y}`;
  }).join(' ');

  const gridCircles = Array.from({ length: levels }, (_, l) => {
    const r = ((l + 1) / levels) * radius;
    return r;
  });

  const labelPoints = data.map((_, i) => {
    const angle = angleSlice * i - Math.PI / 2;
    const labelR = radius + 22;
    return {
      x: cx + labelR * Math.cos(angle),
      y: cy + labelR * Math.sin(angle),
    };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="font-body">
      {/* Grid - concentric polygons */}
      {gridCircles.map((r, level) => (
        <polygon
          key={level}
          points={data.map((_, i) => {
            const pt = getGridPoint(i, level + 1);
            return `${pt.x},${pt.y}`;
          }).join(' ')}
          fill="none"
          stroke={`${color}20`}
          strokeWidth="1"
        />
      ))}

      {/* Grid - axis lines */}
      {data.map((_, i) => (
        <line
          key={`axis-${i}`}
          x1={cx}
          y1={cy}
          x2={getPoint(i, 100).x}
          y2={getPoint(i, 100).y}
          stroke={`${color}15`}
          strokeWidth="1"
        />
      ))}

      {/* Data polygon */}
      <polygon
        points={polygonPoints}
        fill={`${color}25`}
        stroke={color}
        strokeWidth="2"
      />

      {/* Data points */}
      {data.map((d, i) => {
        const pt = getPoint(i, d.value);
        return (
          <circle
            key={`dot-${i}`}
            cx={pt.x}
            cy={pt.y}
            r={3.5}
            fill="white"
            stroke={color}
            strokeWidth="2"
          />
        );
      })}

      {/* Labels */}
      {data.map((d, i) => {
        const pt = labelPoints[i];
        const anchor = pt.x < cx - 5 ? 'end' : pt.x > cx + 5 ? 'start' : 'middle';
        return (
          <text
            key={`label-${i}`}
            x={pt.x}
            y={pt.y}
            textAnchor={anchor}
            dominantBaseline="middle"
            fill="#475569"
            fontSize="11"
            fontWeight="600"
            className="font-heading"
          >
            {d.label}
          </text>
        );
      })}

      {/* Score labels */}
      {data.map((d, i) => {
        const pt = getPoint(i, d.value);
        const dx = pt.x < cx ? -14 : pt.x > cx ? 14 : 0;
        const dy = pt.y < cy ? -10 : 14;
        return (
          <text
            key={`score-${i}`}
            x={pt.x + dx}
            y={pt.y + dy}
            textAnchor="middle"
            fill={color}
            fontSize="10"
            fontWeight="700"
          >
            {d.value}
          </text>
        );
      })}
    </svg>
  );
}
