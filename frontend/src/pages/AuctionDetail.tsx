import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Confetti from 'react-confetti';
import { useAccount } from 'wagmi';
import { formatEther, parseEther } from 'viem';
import { useAuctionHub } from '@/hooks/useAuctionHub';
import { useFHE } from '@/hooks/useFHE';
import { getAuctionImage } from '@/config/images';

export const AuctionDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const auctionId = parseInt(id || '1');
  const { address, isConnected } = useAccount();
  const { encryptBid, isEncrypting } = useFHE();
  const { useAuction, placeBid, isPending, isConfirming, isSuccess } = useAuctionHub();
  const { auction, isLoading, refetch } = useAuction(auctionId);

  const [bidAmount, setBidAmount] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [showSuccess, setShowSuccess] = useState(false);

  useEffect(() => {
    if (isSuccess) {
      setShowSuccess(true);
      setBidAmount('');
      refetch();
      setTimeout(() => setShowSuccess(false), 3000);
    }
  }, [isSuccess, refetch]);

  const handlePlaceBid = async () => {
    if (!isConnected || !address) {
      setError('Please connect your wallet');
      return;
    }

    if (!bidAmount || parseFloat(bidAmount) <= 0) {
      setError('Please enter a valid bid amount');
      return;
    }

    if (!auction) return;

    const bidAmountWei = parseEther(bidAmount);
    if (bidAmountWei < auction.startPrice) {
      setError(`Bid must be at least ${formatEther(auction.startPrice)} ETH`);
      return;
    }

    setError(null);

    try {
      console.log('[AuctionDetail] Encrypting bid:', bidAmount);
      const { bidHandle, proof } = await encryptBid(bidAmount);
      console.log('[AuctionDetail] Encryption complete, submitting...');

      placeBid(auctionId, bidHandle, proof);
    } catch (err) {
      console.error('[AuctionDetail] Error:', err);
      setError(err instanceof Error ? err.message : 'Failed to place bid');
    }
  };

  if (isLoading || !auction) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="glass-card p-12 animate-pulse">
          <div className="h-8 bg-white/5 rounded w-1/2 mb-8" />
          <div className="aspect-video bg-white/5 rounded-xl mb-8" />
          <div className="space-y-4">
            <div className="h-4 bg-white/5 rounded w-3/4" />
            <div className="h-4 bg-white/5 rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  const now = Date.now() / 1000;
  const isActive = now < Number(auction.endTime);
  const timeRemaining = Number(auction.endTime) - now;
  const daysRemaining = Math.floor(timeRemaining / 86400);
  const hoursRemaining = Math.floor((timeRemaining % 86400) / 3600);
  const minutesRemaining = Math.floor((timeRemaining % 3600) / 60);

  return (
    <div className="max-w-6xl mx-auto px-4 py-12">
      {/* Breadcrumb */}
      <div className="mb-8 flex items-center gap-2 text-sm text-muted-foreground">
        <Link to="/" className="hover:text-white transition-colors">
          Auctions
        </Link>
        <span>/</span>
        <span className="text-white">Auction #{auctionId}</span>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Left: Image */}
        <div className="lg:col-span-3">
          <div className="glass-card p-2">
            <div className="aspect-square rounded-xl bg-gradient-to-br from-crypto-violet/20 to-crypto-magenta/20 flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 particle-bg" />
              {(() => {
                const imageData = getAuctionImage(auction.imageHash);
                if (imageData) {
                  if (imageData.type === 'video') {
                    return (
                      <video
                        src={imageData.url}
                        className="w-full h-full object-cover relative z-10"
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
                      className="w-full h-full object-cover relative z-10"
                    />
                  );
                }
                return <div className="text-9xl relative z-10">🖼️</div>;
              })()}

              {/* Status Badge */}
              <div className={`absolute top-4 right-4 px-4 py-2 rounded-full text-sm font-bold backdrop-blur-xl z-20 ${
                isActive
                  ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-400'
                  : 'bg-amber-500/20 border border-amber-500/50 text-amber-400'
              }`}>
                {isActive ? '🟢 LIVE AUCTION' : '⏰ AUCTION ENDED'}
              </div>
            </div>
          </div>

          {/* Auction Info */}
          <div className="glass-card p-8 mt-6">
            <h3 className="text-2xl font-bold text-white mb-4">About This Auction</h3>
            <p className="text-muted-foreground leading-relaxed mb-6">
              {auction.description}
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-muted-foreground uppercase mb-1">Seller</div>
                <div className="text-sm font-mono text-crypto-violet">
                  {auction.seller.slice(0, 6)}...{auction.seller.slice(-4)}
                </div>
              </div>
              <div>
                <div className="text-xs text-muted-foreground uppercase mb-1">Image Hash</div>
                <div className="text-sm font-mono text-white truncate">
                  {auction.imageHash}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Bidding */}
        <div className="lg:col-span-2">
          <div className="glass-card p-8 sticky top-24">
            <h1 className="text-3xl font-bold text-white mb-2">{auction.title}</h1>
            <p className="text-muted-foreground mb-8">Auction #{auctionId}</p>

            {/* Countdown */}
            {isActive && (
              <div className="bg-black/40 rounded-xl p-6 mb-6 border border-crypto-emerald/20">
                <div className="text-xs text-crypto-emerald uppercase tracking-wider mb-3">
                  ⏱️ Time Remaining
                </div>
                <div className="flex gap-4 justify-center">
                  <TimeUnit value={daysRemaining} label="Days" />
                  <TimeUnit value={hoursRemaining} label="Hours" />
                  <TimeUnit value={minutesRemaining} label="Mins" />
                </div>
              </div>
            )}

            {/* Stats */}
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Starting Price</span>
                <span className="text-xl font-bold text-white">
                  {formatEther(auction.startPrice)} ETH
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-muted-foreground">Total Bids</span>
                <span className="text-xl font-bold text-crypto-cyan">{auction.bidCount}</span>
              </div>

              {auction.resultsRevealed && (
                <>
                  <div className="h-px bg-white/10 my-4" />
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Winning Bid</span>
                    <span className="text-2xl font-bold text-crypto-gold">
                      {formatEther(auction.revealedHighestBid)} ETH
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Winner</span>
                    <span className="text-sm font-mono text-crypto-gold">
                      {auction.revealedWinner.slice(0, 6)}...{auction.revealedWinner.slice(-4)}
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Bid Form */}
            {isActive && (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-muted-foreground uppercase tracking-wider mb-2 block">
                    Your Bid (ETH)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={bidAmount}
                    onChange={(e) => setBidAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full bg-black/20 border border-white/10 rounded-xl px-4 py-4 text-2xl font-mono text-white placeholder:text-white/20 focus:outline-none focus:border-crypto-violet/50 transition-colors"
                  />
                  <p className="text-xs text-muted-foreground mt-2">
                    Minimum: {formatEther(auction.startPrice)} ETH
                  </p>
                </div>

                {error && (
                  <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3 text-red-400 text-sm">
                    ⚠️ {error}
                  </div>
                )}

                {isPending && (
                  <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 text-amber-400 text-sm">
                    ⏳ Waiting for wallet confirmation...
                  </div>
                )}

                {isConfirming && (
                  <div className="bg-blue-500/10 border border-blue-500/30 rounded-lg p-3 text-blue-400 text-sm">
                    ⏳ Transaction confirming...
                  </div>
                )}

                <button
                  onClick={handlePlaceBid}
                  disabled={!isConnected || isEncrypting || isPending || isConfirming || !bidAmount}
                  className={`w-full neon-btn ${
                    !isConnected || isEncrypting || isPending || isConfirming || !bidAmount
                      ? 'opacity-50 cursor-not-allowed'
                      : ''
                  }`}
                >
                  {!isConnected
                    ? '⚠️ CONNECT WALLET'
                    : isEncrypting
                    ? '🔐 ENCRYPTING...'
                    : isPending
                    ? '⏳ CONFIRM IN WALLET...'
                    : isConfirming
                    ? '⏳ CONFIRMING...'
                    : '🔒 PLACE ENCRYPTED BID'}
                </button>

                <p className="text-xs text-center text-muted-foreground">
                  🔒 Your bid is encrypted with FHE - no one can see your bid amount
                </p>
              </div>
            )}

            {!isActive && !auction.resultsRevealed && (
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-6 text-center">
                <div className="text-4xl mb-3">🔒</div>
                <div className="text-amber-400 font-bold mb-2">Auction Ended</div>
                <p className="text-sm text-muted-foreground">
                  Waiting for results to be revealed...
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Success Confetti */}
      <AnimatePresence>
        {showSuccess && (
          <>
            <motion.div
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none"
            >
              <div className="glass-card p-8 rounded-full bg-black/80 backdrop-blur-xl border-crypto-emerald/50 shadow-[0_0_50px_rgba(16,185,129,0.5)]">
                <div className="text-center">
                  <div className="text-6xl mb-4">✅</div>
                  <h3 className="text-2xl font-bold text-white mb-2">BID PLACED!</h3>
                  <p className="text-emerald-400">Successfully encrypted and submitted</p>
                </div>
              </div>
            </motion.div>
            <Confetti
              width={window.innerWidth}
              height={window.innerHeight}
              recycle={false}
              numberOfPieces={200}
              gravity={0.3}
            />
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const TimeUnit: React.FC<{ value: number; label: string }> = ({ value, label }) => (
  <div className="text-center">
    <div className="countdown-digit">{String(value).padStart(2, '0')}</div>
    <div className="text-xs text-muted-foreground mt-1">{label}</div>
  </div>
);
