import React from 'react';

// Logo de Mindway: gráfico rojo con las iniciales que simulan un fractal del mercado
const Logo: React.FC<{ size?: number; className?: string }> = ({ size = 32, className = '' }) => (
  <img
    src="/mindway-logo.png"
    alt="Mindway"
    width={size}
    height={size}
    className={`inline-block rounded-lg shadow-md shadow-red-900/40 ${className}`}
  />
);

export default Logo;
