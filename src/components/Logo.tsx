import React from 'react';

interface LogoProps {
  className?: string;
  iconOnly?: boolean;
  variant?: 'primary' | 'monochrome' | 'reverse';
}

export const Logo: React.FC<LogoProps> = ({ className = '', iconOnly = false, variant = 'primary' }) => {
  const isReverse = variant === 'reverse';
  const isMonochrome = variant === 'monochrome';

  const iconColor = isMonochrome ? 'currentColor' : isReverse ? '#FFFFFF' : 'var(--color-brand-main)';
  const textColor = isMonochrome ? 'currentColor' : isReverse ? '#FFFFFF' : 'var(--color-brand-text)';
  const accentColor = isMonochrome ? 'currentColor' : isReverse ? '#FFFFFF' : 'var(--color-brand-accent)';

  return (
    <div className={`flex items-center gap-3 ${className}`}>
      {/* Circuit Icon Element */}
      <svg
        width="40"
        height="40"
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="flex-shrink-0"
      >
        {/* Hexagon Outline */}
        <path
          d="M50 5L89 27.5V72.5L50 95L11 72.5V27.5L50 5Z"
          stroke={iconColor}
          strokeWidth="4"
          strokeLinejoin="round"
        />
        {/* Inner Hexagon with Nodes */}
        <path
          d="M50 20L76 35V65L50 80L24 65V35L50 20Z"
          stroke={accentColor}
          strokeWidth="2"
          strokeDasharray="4 4"
        />
        {/* Pulse Line */}
        <path
          d="M10 50H35L42 35L50 65L58 35L65 50H90"
          stroke={iconColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Circular Nodes */}
        <circle cx="35" cy="50" r="3" fill={accentColor} />
        <circle cx="65" cy="50" r="3" fill={accentColor} />
        <circle cx="42" cy="35" r="3" fill={accentColor} />
        <circle cx="50" cy="65" r="3" fill={accentColor} />
        <circle cx="58" cy="35" r="3" fill={accentColor} />
      </svg>

      {!iconOnly && (
        <div className="flex flex-col leading-none">
          <span 
            className="text-xl font-black tracking-tight"
            style={{ color: textColor }}
          >
            Integral<span style={{ color: iconColor }}>AI</span>
          </span>
          <span 
            className="text-lg font-bold"
            style={{ color: textColor }}
          >
            Saúde
          </span>
        </div>
      )}
    </div>
  );
};
