import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface ActivityItem {
    id: number;
    address: string;
    encryptedBid: string;
    timestamp: string;
    type: 'bid' | 'reveal';
}

const generateMockActivity = (id: number): ActivityItem => ({
    id,
    address: `0x${Math.random().toString(16).substr(2, 4).toUpperCase()}...${Math.random().toString(16).substr(2, 4).toUpperCase()}`,
    encryptedBid: `0x${Math.random().toString(16).substr(2, 40)}`,
    timestamp: 'Just now',
    type: 'bid'
});

export const LiveActivity: React.FC = () => {
    const [activities, setActivities] = useState<ActivityItem[]>([]);

    useEffect(() => {
        // Initial population
        const initial = Array.from({ length: 20 }).map((_, i) => generateMockActivity(i));
        setActivities(initial);

        // Simulate live updates
        const interval = setInterval(() => {
            setActivities(prev => [generateMockActivity(Date.now()), ...prev]);
        }, 3000);

        return () => clearInterval(interval);
    }, []);

    return (
        <div className="glass-card h-[400px] flex flex-col">
            <div className="p-4 border-b border-white/10 flex items-center justify-between bg-black/20">
                <h3 className="font-bold text-white flex items-center gap-2">
                    <span className="relative flex h-3 w-3">
                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                    Live Activity
                </h3>
                <span className="text-xs text-muted-foreground">{activities.length} events</span>
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar">
                <div className="py-2">
                    {activities.map((item) => (
                        <div key={item.id} className="px-4 py-2">
                            <div className="flex items-center gap-4 text-sm">
                                <div className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]" />
                                <div className="flex-1">
                                    <div className="flex items-center justify-between mb-1">
                                        <span className="font-mono text-white/90">{item.address}</span>
                                        <span className="text-xs text-muted-foreground">{item.timestamp}</span>
                                    </div>
                                    <div className="font-mono text-xs text-crypto-violet truncate opacity-60">
                                        {item.encryptedBid}
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <div className="p-2 text-center border-t border-white/10 bg-black/20">
                <button className="text-xs text-crypto-violet hover:text-white transition-colors uppercase tracking-wider font-bold">
                    View All On Chain →
                </button>
            </div>
        </div>
    );
};
