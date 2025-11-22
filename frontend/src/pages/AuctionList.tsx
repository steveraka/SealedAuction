import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuctionHub } from '@/hooks/useAuctionHub';
import { formatEther } from 'viem';
import { getAuctionImage } from '@/config/images';

export const AuctionList: React.FC = () => {
  const { totalAuctions } = useAuctionHub();

  return (
    <div className="max-w-7xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="text-center mb-16">
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="display-title mb-6"
        >
          Featured Auctions
        </motion.h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Explore exclusive NFT auctions with encrypted bids powered by FHE technology
        </p>
      </div>

      {/* Stats Bar */}
      <div className="glass-card p-6 mb-12">
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-white mb-2">{totalAuctions}</div>
            <div className="text-sm text-muted-foreground uppercase tracking-wider">Active Auctions</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-crypto-violet mb-2">100%</div>
            <div className="text-sm text-muted-foreground uppercase tracking-wider">Privacy Protected</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-crypto-emerald mb-2">FHE</div>
            <div className="text-sm text-muted-foreground uppercase tracking-wider">Encrypted Bids</div>
          </div>
        </div>
      </div>

      {/* Auction Grid */}
      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {Array.from({ length: totalAuctions }, (_, i) => i + 1).map((auctionId) => (
          <AuctionCard key={auctionId} auctionId={auctionId} />
        ))}
      </div>

      {totalAuctions === 0 && (
        <div className="text-center py-20">
          <div className="text-6xl mb-4">🎨</div>
          <h3 className="text-2xl font-bold text-white mb-2">No Auctions Yet</h3>
          <p className="text-muted-foreground">Check back soon for exciting NFT auctions!</p>
        </div>
      )}
    </div>
  );
};

const AuctionCard: React.FC<{ auctionId: number }> = ({ auctionId }) => {
  const { useAuction } = useAuctionHub();
  const { auction, isLoading } = useAuction(auctionId);

  if (isLoading || !auction) {
    return (
      <div className="glass-card p-6 animate-pulse">
        <div className="aspect-square bg-white/5 rounded-xl mb-4" />
        <div className="h-6 bg-white/5 rounded mb-3" />
        <div className="h-4 bg-white/5 rounded w-2/3" />
      </div>
    );
  }

  const now = Date.now() / 1000;
  const isActive = now < Number(auction.endTime);
  const timeRemaining = Number(auction.endTime) - now;
  const daysRemaining = Math.floor(timeRemaining / 86400);
  const hoursRemaining = Math.floor((timeRemaining % 86400) / 3600);

  return (
    <Link to={`/auction/${auctionId}`}>
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: auctionId * 0.1 }}
        className="glass-card p-6 hover:scale-[1.02] transition-transform duration-300 cursor-pointer group"
      >
        {/* NFT Image */}
        <div className="aspect-square rounded-xl bg-gradient-to-br from-crypto-violet/20 to-crypto-magenta/20 mb-4 flex items-center justify-center overflow-hidden relative">
          <div className="absolute inset-0 bg-gradient-to-br from-crypto-violet/10 via-transparent to-crypto-magenta/10 opacity-0 group-hover:opacity-100 transition-opacity" />
          {(() => {
            const imageData = getAuctionImage(auction.imageHash);
            if (imageData) {
              if (imageData.type === 'video') {
                return (
                  <video
                    src={imageData.url}
                    className="w-full h-full object-cover"
                    autoPlay
                    loop
                    muted
                    playsInline
                  />
                );
              }
              return (
                <img
                  src={imageData.url}
                  alt={auction.title}
                  className="w-full h-full object-cover"
                />
              );
            }
            return <div className="text-6xl">🖼️</div>;
          })()}

          {/* Status Badge */}
          <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold ${
            isActive
              ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-400'
              : 'bg-amber-500/20 border border-amber-500/50 text-amber-400'
          }`}>
            {isActive ? '🟢 LIVE' : '⏰ ENDED'}
          </div>
        </div>

        {/* Auction Info */}
        <h3 className="text-xl font-bold text-white mb-2 truncate group-hover:text-crypto-violet transition-colors">
          {auction.title}
        </h3>

        <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
          {auction.description}
        </p>

        {/* Stats */}
        <div className="space-y-3 mb-4">
          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground uppercase">Starting Price</span>
            <span className="text-sm font-bold text-white">
              {formatEther(auction.startPrice)} ETH
            </span>
          </div>

          <div className="flex justify-between items-center">
            <span className="text-xs text-muted-foreground uppercase">Bids</span>
            <span className="text-sm font-bold text-crypto-cyan">{auction.bidCount}</span>
          </div>

          {isActive ? (
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground uppercase">Ends In</span>
              <span className="text-sm font-bold text-crypto-emerald">
                {daysRemaining > 0 ? `${daysRemaining}d ${hoursRemaining}h` : `${hoursRemaining}h`}
              </span>
            </div>
          ) : (
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground uppercase">Status</span>
              <span className="text-sm font-bold text-amber-400">
                {auction.resultsRevealed ? '✅ Revealed' : '🔒 Sealed'}
              </span>
            </div>
          )}
        </div>

        {/* CTA Button */}
        <button className="w-full py-3 rounded-xl bg-gradient-to-r from-crypto-violet to-crypto-magenta text-white font-bold text-sm hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all">
          {isActive ? '🔒 Place Bid' : '👁️ View Results'}
        </button>
      </motion.div>
    </Link>
  );
};
