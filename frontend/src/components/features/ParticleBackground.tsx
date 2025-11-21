import React from 'react';

export const ParticleBackground: React.FC = () => {
    return (
        <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
            <div className="particle-bg" />
            <div className="scan-lines opacity-30" />

            {/* Ambient Glows */}
            <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-crypto-violet/20 blur-[120px] rounded-full mix-blend-screen animate-pulse" />
            <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] bg-crypto-magenta/10 blur-[150px] rounded-full mix-blend-screen" />
        </div>
    );
};
