import React from 'react';

interface ChartProps {
  data: Array<{ name: string; value: number; color?: string }>;
  type?: 'bar' | 'line' | 'doughnut';
  height?: number;
  className?: string;
}

export const Chart: React.FC<ChartProps> = ({
  data,
  type = 'bar',
  height = 200,
  className = '',
}) => {
  const maxValue = Math.max(...data.map(d => d.value));

  if (type === 'bar') {
    return (
      <div className={`w-full ${className}`} style={{ height }}>
        <div className='flex h-full items-end justify-between space-x-1 px-2'>
          {data.map((item, index) => {
            const barHeight = Math.max((item.value / maxValue) * 85, 5); // Minimum 5% height
            return (
              <div key={index} className='flex flex-1 flex-col items-center'>
                <div
                  className='flex w-full flex-col items-center justify-end'
                  style={{ height: '85%' }}
                >
                  <div
                    className='group relative w-full max-w-8 rounded-t-lg bg-gradient-to-t from-primary via-primary/90 to-primary/70 shadow-sm transition-all duration-500 hover:from-primary/90 hover:to-primary/60'
                    style={{
                      height: `${barHeight}%`,
                      minHeight: '8px',
                      backgroundColor: item.color || undefined,
                    }}
                    title={`${item.name}: ${item.value}`}
                  >
                    {/* Value label on hover */}
                    <div className='absolute -top-8 left-1/2 z-10 -translate-x-1/2 transform whitespace-nowrap rounded bg-foreground px-2 py-1 text-xs text-background opacity-0 transition-opacity duration-200 group-hover:opacity-100'>
                      {item.value}
                    </div>
                  </div>
                </div>
                <span className='mt-2 w-full truncate text-center text-xs text-muted-foreground'>
                  {item.name}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  if (type === 'doughnut') {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let cumulativePercentage = 0;
    const radius = 45;
    const circumference = 2 * Math.PI * radius;

    return (
      <div
        className={`flex items-center justify-center ${className}`}
        style={{ height }}
      >
        <div className='relative'>
          <svg width='140' height='140' className='-rotate-90 transform'>
            {/* Background circle */}
            <circle
              cx='70'
              cy='70'
              r={radius}
              fill='none'
              stroke='hsl(var(--muted))'
              strokeWidth='12'
              opacity='0.3'
            />
            {/* Data circles */}
            {data.map((item, index) => {
              const percentage = (item.value / total) * 100;
              const strokeDasharray = `${(percentage / 100) * circumference} ${circumference}`;
              const strokeDashoffset = -(
                (cumulativePercentage / 100) *
                circumference
              );
              cumulativePercentage += percentage;

              return (
                <circle
                  key={index}
                  cx='70'
                  cy='70'
                  r={radius}
                  fill='none'
                  stroke={item.color || 'hsl(var(--primary))'}
                  strokeWidth='12'
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className='hover:stroke-opacity-80 transition-all duration-700'
                  strokeLinecap='round'
                />
              );
            })}
          </svg>
          <div className='absolute inset-0 flex items-center justify-center'>
            <div className='text-center'>
              <div className='text-2xl font-bold text-foreground'>{total}</div>
              <div className='text-xs text-muted-foreground'>Total</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Line chart (improved)
  if (type === 'line') {
    const padding = 10;
    const chartWidth = 100 - padding * 2;
    const chartHeight = 100 - padding * 2;

    const points = data.map((item, index) => {
      const x = padding + (index / (data.length - 1)) * chartWidth;
      const y = padding + (1 - item.value / maxValue) * chartHeight;
      return { x, y, value: item.value, name: item.name };
    });

    const pathData = points
      .map((point, index) => `${index === 0 ? 'M' : 'L'} ${point.x} ${point.y}`)
      .join(' ');

    return (
      <div className={`w-full ${className}`} style={{ height }}>
        <svg
          width='100%'
          height='100%'
          viewBox='0 0 100 100'
          className='overflow-visible'
        >
          {/* Grid lines */}
          <defs>
            <pattern
              id='grid'
              width='20'
              height='20'
              patternUnits='userSpaceOnUse'
            >
              <path
                d='M 20 0 L 0 0 0 20'
                fill='none'
                stroke='hsl(var(--muted))'
                strokeWidth='0.5'
                opacity='0.3'
              />
            </pattern>
          </defs>
          <rect width='100' height='100' fill='url(#grid)' />

          {/* Area under the line */}
          <path
            d={`${pathData} L ${points[points.length - 1].x} ${padding + chartHeight} L ${points[0].x} ${padding + chartHeight} Z`}
            fill='hsl(var(--primary))'
            fillOpacity='0.1'
          />

          {/* Line */}
          <path
            d={pathData}
            fill='none'
            stroke='hsl(var(--primary))'
            strokeWidth='2.5'
            strokeLinecap='round'
            strokeLinejoin='round'
            className='drop-shadow-sm'
          />

          {/* Data points */}
          {points.map((point, index) => (
            <g key={index}>
              <circle
                cx={point.x}
                cy={point.y}
                r='3'
                fill='hsl(var(--primary))'
                stroke='hsl(var(--background))'
                strokeWidth='2'
                className='hover:r-4 drop-shadow-sm transition-all duration-200'
              />
              {/* Tooltip on hover */}
              <circle
                cx={point.x}
                cy={point.y}
                r='8'
                fill='transparent'
                className='cursor-pointer'
              >
                <title>{`${point.name}: ${point.value}`}</title>
              </circle>
            </g>
          ))}
        </svg>
      </div>
    );
  }

  return null;
};
