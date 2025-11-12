import React from 'react';
import { useTheme } from '../../contexts/ThemeProvider';
import mascotTeal from '../../assets/mascot_teal.svg';
import mascotWhite from '../../assets/mascot_white.svg';

export interface MascotProps {
  size?: 'sm' | 'md' | 'lg' | 'xl' | '2xl';
  className?: string;
  animate?: boolean;
}

export const Mascot: React.FC<MascotProps> = ({ 
  size = 'md', 
  className = '',
  animate = true
}) => {
  const { theme } = useTheme();
  
  // console.log('[Mascot] Rendering with theme:', theme, 'size:', size);
  
  const sizeClasses = {
    sm: 'w-24 h-24',
    md: 'w-32 h-32',
    lg: 'w-48 h-48',
    xl: 'w-64 h-64',
    '2xl': 'w-80 h-80',
  };
  
  // Directly use theme to select mascot source - this ensures instant updates
  const mascotSrc = theme === 'dark' ? mascotWhite : mascotTeal;
  // console.log('[Mascot] Selected mascot source:', mascotSrc, 'for theme:', theme);
  // console.log('[Mascot] mascotTeal:', mascotTeal);
  // console.log('[Mascot] mascotWhite:', mascotWhite);
  
  return (
    <img 
      key={theme}
      src={mascotSrc} 
      alt="Loading" 
      className={`${sizeClasses[size]} ${animate ? 'animate-bounce' : ''} ${className}`}
    />
  );
};
