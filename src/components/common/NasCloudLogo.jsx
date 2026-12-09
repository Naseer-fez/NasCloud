import React from 'react';

export default function NasCloudLogo({ size = 28, className, style }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 100 100" 
      width={size} 
      height={size} 
      className={className}
      style={{ 
        display: 'inline-block', 
        verticalAlign: 'middle',
        overflow: 'visible',
        filter: 'drop-shadow(2px 2px 0px rgba(31, 41, 55, 0.25))',
        ...style 
      }}
    >
      {/* Hand-drawn sketched cloud fill & contour */}
      <path
        d="M 28 65 
           C 18 64, 12 56, 15 45 
           C 17 35, 27 32, 34 35 
           C 38 23, 52 18, 64 24 
           C 74 19, 86 28, 84 41 
           C 92 46, 92 58, 83 65 
           C 75 67, 28 67, 28 65 Z"
        fill="#fef08a"
        stroke="#1f2937"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      
      {/* Secondary jittered pencil sketch stroke */}
      <path
        d="M 27 63 
           C 19 63, 14 55, 16 46 
           C 18 37, 26 34, 33 36 
           C 39 25, 51 20, 63 25 
           C 73 21, 84 29, 82 40 
           C 90 45, 90 56, 82 63"
        fill="none"
        stroke="#1f2937"
        strokeWidth="1.5"
        strokeDasharray="2 2"
        opacity="0.45"
        strokeLinecap="round"
      />

      {/* Sketched 'N' lightning/hand-drawn monogram inside */}
      <path
        d="M 36 55 L 43 38 L 56 56 L 63 39"
        fill="none"
        stroke="#1f2937"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Playful mini 4-pointed sparkle / star doodle */}
      <path
        d="M 76 22 Q 78 26 82 26 Q 78 26 76 30 Q 74 26 70 26 Q 74 26 76 22 Z"
        fill="#ef4444"
        stroke="#1f2937"
        strokeWidth="1.2"
      />
    </svg>
  );
}
