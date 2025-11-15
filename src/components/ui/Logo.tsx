import React from 'react';
import { useTheme } from '../../contexts/ThemeProvider';
import mainLogoTeal from '../../assets/main_logo_teal.svg';
import mainLogoWhite from '../../assets/main_logo_white.svg';
import fevicon from '../../assets/fevicon.png';

export interface LogoProps {
  variant?: 'full' | 'icon';
  className?: string;
  onClick?: () => void;
}

export const Logo: React.FC<LogoProps> = ({ 
  variant = 'full', 
  className = '',
  onClick 
}) => {
  const { theme } = useTheme();
  
  // console.log('[Logo] Rendering with theme:', theme, 'variant:', variant);
  
  if (variant === 'icon') {
    // console.log('[Logo] Rendering icon variant with fevicon:', fevicon);
    return (
      <img 
        src={fevicon} 
        alt="JOMO" 
        className={className}
        onClick={onClick}
        style={{ cursor: onClick ? 'pointer' : 'default' }}
      />
    );
  }
  
  // Directly use theme to select logo source - this ensures instant updates
  const logoSrc = theme === 'dark' ? mainLogoWhite : mainLogoTeal;
  // console.log('[Logo] Selected logo source:', logoSrc, 'for theme:', theme);
  // console.log('[Logo] mainLogoTeal:', mainLogoTeal);
  // console.log('[Logo] mainLogoWhite:', mainLogoWhite);
  
  return (
    <img 
      key={theme}
      src={logoSrc} 
      alt="JOMO" 
      className={className}
      onClick={onClick}
      style={{ cursor: onClick ? 'pointer' : 'default' }}
    />
  );
};
