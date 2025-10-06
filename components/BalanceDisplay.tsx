
import React from 'react';

interface BalanceDisplayProps {
  value: number;
  isVisible: boolean;
  className?: string;
  options?: Intl.NumberFormatOptions;
}

export const BalanceDisplay: React.FC<BalanceDisplayProps> = ({ value, isVisible, className, options }) => {
  if (!isVisible) {
    return <span className={className}>•••••• MGA</span>;
  }
  
  const formattedValue = value.toLocaleString('fr-FR', options);

  return (
    <span className={className}>
      {formattedValue} MGA
    </span>
  );
};
