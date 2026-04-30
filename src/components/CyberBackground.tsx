import React from 'react';

export const CyberBackground: React.FC = () => {
  return (
    <div className="fixed inset-0 z-0 bg-[#050505] overflow-hidden pointer-events-none">
      {/* Dynamic Grid */}
      <div 
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `
            linear-gradient(to right, #00f3ff 1px, transparent 1px),
            linear-gradient(to bottom, #00f3ff 1px, transparent 1px)
          `,
          backgroundSize: '80px 80px',
        }}
      ></div>

      {/* Radial Glows */}
      <div className="absolute top-[-20%] left-[-10%] w-[80vw] h-[80vw] bg-accent-cyan opacity-[0.05] blur-[150px] rounded-full"></div>
      <div className="absolute bottom-[-20%] right-[-10%] w-[80vw] h-[80vw] bg-accent-magenta opacity-[0.05] blur-[150px] rounded-full"></div>

      {/* Decorative Scanlines */}
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]" style={{
        backgroundImage: 'linear-gradient(rgba(18, 16, 16, 0) 50%, rgba(0, 0, 0, 0.25) 50%), linear-gradient(90deg, rgba(255, 0, 0, 0.06), rgba(0, 255, 0, 0.02), rgba(0, 0, 255, 0.06))',
        backgroundSize: '100% 4px, 3px 100%'
      }}></div>
    </div>
  );
};
