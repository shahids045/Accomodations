/**
 * ComplianceScoreGauge Component
 *
 * SVG-based gauge component for displaying compliance score (0-100%)
 * Color-coded: red (<60), yellow (<80), green (>=80)
 */

interface ComplianceScoreGaugeProps {
  score: number;
  size?: number;
  showLabel?: boolean;
}

export function ComplianceScoreGauge({
  score,
  size = 200,
  showLabel = true,
}: ComplianceScoreGaugeProps) {
  // Clamp score between 0 and 100
  const normalizedScore = Math.min(Math.max(score, 0), 100);

  // Determine color based on score
  let color = '#ef4444'; // red
  if (normalizedScore >= 80) {
    color = '#22c55e'; // green
  } else if (normalizedScore >= 60) {
    color = '#eab308'; // yellow
  }

  // Calculate rotation (270 degrees total arc, starting from bottom-left)
  const rotation = (normalizedScore / 100) * 270 - 135;

  // SVG dimensions
  const radius = size / 2 - 10;
  const centerX = size / 2;
  const centerY = size / 2;

  // Calculate needle angle in radians
  const angleRad = ((rotation + 135) * Math.PI) / 180;
  const needleX = centerX + Math.cos(angleRad) * (radius * 0.7);
  const needleY = centerY + Math.sin(angleRad) * (radius * 0.7);

  return (
    <div className="flex flex-col items-center justify-center">
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="drop-shadow-lg">
        {/* Background circle */}
        <circle cx={centerX} cy={centerY} r={radius} fill="none" stroke="#374151" strokeWidth="2" />

        {/* Red zone (0-60) */}
        <path
          d={`M ${centerX} ${centerY + radius} A ${radius} ${radius} 0 0 1 ${
            centerX - radius * Math.sin((60 / 100) * (270 * (Math.PI / 180)))
          } ${centerY + radius * Math.cos((60 / 100) * (270 * (Math.PI / 180)))}`}
          fill="none"
          stroke="#ef4444"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Yellow zone (60-80) */}
        <path
          d={`M ${centerX - radius * Math.sin((60 / 100) * (270 * (Math.PI / 180)))} ${
            centerY + radius * Math.cos((60 / 100) * (270 * (Math.PI / 180)))
          } A ${radius} ${radius} 0 0 1 ${
            centerX - radius * Math.sin((80 / 100) * (270 * (Math.PI / 180)))
          } ${centerY + radius * Math.cos((80 / 100) * (270 * (Math.PI / 180)))}`}
          fill="none"
          stroke="#eab308"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Green zone (80-100) */}
        <path
          d={`M ${centerX - radius * Math.sin((80 / 100) * (270 * (Math.PI / 180)))} ${
            centerY + radius * Math.cos((80 / 100) * (270 * (Math.PI / 180)))
          } A ${radius} ${radius} 0 0 1 ${centerX} ${centerY - radius}`}
          fill="none"
          stroke="#22c55e"
          strokeWidth="12"
          strokeLinecap="round"
        />

        {/* Center circle */}
        <circle cx={centerX} cy={centerY} r="8" fill={color} />

        {/* Needle */}
        <line x1={centerX} y1={centerY} x2={needleX} y2={needleY} stroke={color} strokeWidth="3" />

        {/* Tick marks and labels */}
        {[0, 20, 40, 60, 80, 100].map((value) => {
          const tickAngle = ((value / 100) * 270 - 135) * (Math.PI / 180);
          const outerX = centerX + Math.cos(tickAngle) * radius;
          const outerY = centerY + Math.sin(tickAngle) * radius;
          const innerX = centerX + Math.cos(tickAngle) * (radius - 8);
          const innerY = centerY + Math.sin(tickAngle) * (radius - 8);

          return (
            <g key={value}>
              <line
                x1={innerX}
                y1={innerY}
                x2={outerX}
                y2={outerY}
                stroke="#9ca3af"
                strokeWidth="2"
              />
              <text
                x={centerX + Math.cos(tickAngle) * (radius + 15)}
                y={centerY + Math.sin(tickAngle) * (radius + 15)}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="12"
                fill="#d1d5db"
              >
                {value}
              </text>
            </g>
          );
        })}
      </svg>

      {showLabel && (
        <div className="mt-4 text-center">
          <div className="text-3xl font-bold" style={{ color }}>
            {normalizedScore.toFixed(1)}%
          </div>
          <div className="text-sm text-gray-400 mt-1">
            {normalizedScore >= 80 ? 'Compliant' : normalizedScore >= 60 ? 'At Risk' : 'Critical'}
          </div>
        </div>
      )}
    </div>
  );
}

export default ComplianceScoreGauge;
