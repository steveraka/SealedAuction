import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
// @ts-ignore
import FlipNumbers from 'react-flip-numbers';

export const AuctionHero: React.FC = () => {
    const [timeLeft, setTimeLeft] = useState({
        hours: 23,
        minutes: 14,
        seconds: 52
    });

    useEffect(() => {
        const timer = setInterval(() => {
            setTimeLeft(prev => {
                if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
                if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
                if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
                return prev;
            });
        }, 1000);
        return () => clearInterval(timer);
    }, []);

    return (
        <section className="relative z-10 w-full max-w-7xl mx-auto px-4 py-12 lg:py-20 grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: NFT Display */}
            <motion.div
                initial={{ opacity: 0, x: -50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8 }}
                className="relative group perspective-1000"
            >
                <div className="nft-frame aspect-square max-w-lg mx-auto bg-black/40 backdrop-blur-sm">
                    <img
                        src="https://images.unsplash.com/photo-1620641788421-7a1c342ea42e?q=80&w=1000&auto=format&fit=crop"
                        alt="Chromatic Dreams #142"
                        className="w-full h-full object-cover"
                    />

                    {/* Overlay Info */}
                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent">
                        <h3 className="text-2xl font-bold text-white mb-1">Chromatic Dreams #142</h3>
                        <p className="text-crypto-cyan font-mono text-sm">Digital Genesis Collection</p>
                    </div>
                </div>

                {/* Floating Badge */}
                <div className="absolute -top-6 -right-6 glass-card px-6 py-3 rounded-full animate-float">
                    <span className="text-crypto-gold font-bold tracking-wider">💎 RARE</span>
                </div>
            </motion.div>

            {/* Right: Auction Info */}
            <motion.div
                initial={{ opacity: 0, y: 50 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                className="space-y-8"
            >
                <div className="space-y-2">
                    <div className="flex items-center gap-3 mb-4">
                        <span className="status-live text-sm uppercase tracking-widest">Live Auction</span>
                        <span className="px-3 py-1 rounded-full bg-red-500/20 text-red-400 text-xs font-bold border border-red-500/30 animate-pulse">
                            🔥 INTENSE
                        </span>
                    </div>

                    <h1 className="display-title">
                        Sealed<br />
                        <span className="text-white">Auction</span>
                    </h1>
                </div>

                {/* Countdown */}
                <div className="glass-card p-8 inline-block">
                    <p className="text-muted-foreground text-sm uppercase tracking-widest mb-4">Time Remaining</p>
                    <div className="flex items-center gap-4">
                        <div className="text-center">
                            <div className="countdown-digit">
                                <FlipNumbers
                                    height={80}
                                    width={60}
                                    color="white"
                                    background="transparent"
                                    play
                                    perspective={1000}
                                    numbers={timeLeft.hours.toString().padStart(2, '0')}
                                />
                            </div>
                            <span className="text-xs text-muted-foreground mt-2 block">HOURS</span>
                        </div>
                        <span className="text-4xl text-crypto-violet font-light">:</span>
                        <div className="text-center">
                            <div className="countdown-digit">
                                <FlipNumbers
                                    height={80}
                                    width={60}
                                    color="white"
                                    background="transparent"
                                    play
                                    perspective={1000}
                                    numbers={timeLeft.minutes.toString().padStart(2, '0')}
                                />
                            </div>
                            <span className="text-xs text-muted-foreground mt-2 block">MINS</span>
                        </div>
                        <span className="text-4xl text-crypto-violet font-light">:</span>
                        <div className="text-center">
                            <div className="countdown-digit">
                                <FlipNumbers
                                    height={80}
                                    width={60}
                                    color="white"
                                    background="transparent"
                                    play
                                    perspective={1000}
                                    numbers={timeLeft.seconds.toString().padStart(2, '0')}
                                />
                            </div>
                            <span className="text-xs text-muted-foreground mt-2 block">SECS</span>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-8">
                    <div>
                        <p className="text-muted-foreground text-sm mb-1">Total Bids</p>
                        <p className="text-3xl font-bold text-white flex items-center gap-2">
                            47
                            <span className="text-sm text-emerald-400 font-normal bg-emerald-400/10 px-2 py-0.5 rounded-full">
                                +12%
                            </span>
                        </p>
                    </div>
                    <div className="h-12 w-px bg-white/10" />
                    <div>
                        <p className="text-muted-foreground text-sm mb-1">Est. Value</p>
                        <p className="text-3xl font-bold text-white">??? ETH</p>
                    </div>
                </div>

                <button
                    onClick={() => document.getElementById('bid-section')?.scrollIntoView({ behavior: 'smooth' })}
                    className="neon-btn w-full md:w-auto group"
                >
                    <span className="relative z-10 flex items-center gap-2">
                        🔒 PLACE ENCRYPTED BID
                        <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                    </span>
                </button>
            </motion.div>
        </section>
    );
};
