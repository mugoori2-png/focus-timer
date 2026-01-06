
interface ProgressRingProps {
    radius: number;
    stroke: number;
    progress: number; // 0 to 100
    phase: 'study' | 'rest' | 'finished' | 'warmup';
    color?: string; // Custom override
}

function getSectorPath(x: number, y: number, outerRadius: number, innerRadius: number, startAngle: number, endAngle: number) {
    const startOuter = polarToCartesian(x, y, outerRadius, endAngle);
    const endOuter = polarToCartesian(x, y, outerRadius, startAngle);
    const startInner = polarToCartesian(x, y, innerRadius, endAngle);
    const endInner = polarToCartesian(x, y, innerRadius, startAngle);

    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return [
        "M", startOuter.x, startOuter.y,
        "A", outerRadius, outerRadius, 0, largeArcFlag, 0, endOuter.x, endOuter.y,
        "L", endInner.x, endInner.y,
        "A", innerRadius, innerRadius, 0, largeArcFlag, 1, startInner.x, startInner.y,
        "Z"
    ].join(" ");
}

function polarToCartesian(centerX: number, centerY: number, radius: number, angleInDegrees: number) {
    const angleInRadians = (angleInDegrees - 90) * Math.PI / 180.0;
    return {
        x: centerX + (radius * Math.cos(angleInRadians)),
        y: centerY + (radius * Math.sin(angleInRadians))
    };
}

export function ProgressRing(props: ProgressRingProps) {
    const { radius, stroke, progress, phase } = props;
    const segments = 60;
    const activeSegments = Math.ceil((progress / 100) * segments);

    // Colors
    const defaultColor = phase === 'study' ? '#ffffff' : phase === 'warmup' ? '#22d3ee' : '#facc15';
    const activeColor = props.color || defaultColor;
    const inactiveColor = 'transparent';

    const center = radius;
    const outerRadius = radius;
    const innerRadius = radius - stroke;

    const gapDegrees = 0.75; // Gap between segments
    const segmentDegrees = (360 / segments) - gapDegrees;

    const ticks = Array.from({ length: segments }, (_, i) => i);

    // Markers: 5, 10, ... 60 (or 0)
    // We want numbers just outside the ring.
    // radius + padding
    const markerRadius = radius + 25;
    const markers = [5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60];

    return (
        <div
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
            style={{ width: radius * 2, height: radius * 2 }}
        >
            <div className="absolute inset-0 z-0">
                {/* Markers */}
                {markers.map(num => {
                    // Position: (num / 60) * 360
                    const angle = (num / 60) * 360;
                    const pos = polarToCartesian(radius, radius, markerRadius, angle);

                    // Text style
                    // Since num is 60, it's at top (0 deg). 
                    // Numbers should be upright? or rotated? 
                    // Typically upright.
                    // We need to offset pos because it's the center of the text.
                    return (
                        <div
                            key={num}
                            className="absolute text-white/50 text-sm font-medium transform -translate-x-1/2 -translate-y-1/2"
                            style={{ left: pos.x, top: pos.y }}
                        >
                            {num}
                        </div>
                    );
                })}
            </div>

            <svg
                width={radius * 2}
                height={radius * 2}
                viewBox={`0 0 ${radius * 2} ${radius * 2}`}
                className="transition-all duration-500 relative z-10"
            >
                {ticks.map((i) => {
                    const startAngle = i * (360 / segments);
                    const endAngle = startAngle + segmentDegrees;

                    const isActive = i < activeSegments;

                    return (
                        <path
                            key={i}
                            d={getSectorPath(center, center, outerRadius, innerRadius, startAngle, endAngle)}
                            fill={isActive ? activeColor : inactiveColor}
                            className="transition-colors duration-300"
                        />
                    );
                })}
            </svg>
        </div>
    );
}
