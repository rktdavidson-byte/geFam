import React from 'react';

export const FatIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" {...props}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M12.75 19.5v-5.25A2.25 2.25 0 0010.5 12h-3a2.25 2.25 0 00-2.25 2.25v5.25m10.5-5.25V12a2.25 2.25 0 00-2.25-2.25h-3a2.25 2.25 0 00-2.25 2.25v5.25" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a8.25 8.25 0 100-16.5 8.25 8.25 0 000 16.5z" />
  </svg>
);