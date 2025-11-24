import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAccount } from 'wagmi';
import { formatEther } from 'viem';
import { useAuctionHub } from '@/hooks/useAuctionHub';
import { useFHE } from '@/hooks/useFHE';

export const MyBids: React.FC = () => {
  const { address, isConnected } = useAccount();
  const { useUserAuctions } = useAuctionHub();
  const { data: auctionIds, isLoading } = useUserAuctions(address);

  if (!isConnected) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <div className="glass-card p-12">
          <div className="text-6xl mb-6">🔌</div>
          <h2 className="text-3xl font-bold text-white mb-4">Connect Your Wallet</h2>
          <p className="text-muted-foreground mb-8">
            Connect your wallet to view your bids and participation history
          </p>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="glass-card p-12 animate-pulse">
          <div className="h-8 bg-white/5 rounded w-1/3 mb-8" />
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-white/5 rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  const myAuctions = auctionIds as bigint[] || [];

  if (myAuctions.length === 0) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-20 text-center">
        <div className="glass-card p-12">
          <div className="text-6xl mb-6">🎯</div>
          <h2 className="text-3xl font-bold text-white mb-4">No Bids Yet</h2>
          <p className="text-muted-foreground mb-8">
            You haven't placed any bids yet. Start exploring auctions!
          </p>
          <Link
            to="/"
            className="inline-block px-8 py-4 rounded-xl bg-gradient-to-r from-crypto-violet to-crypto-magenta text-white font-bold hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all"
          >
            Browse Auctions
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Header */}
      <div className="mb-12">
        <h1 className="section-title mb-4">My Bids</h1>
        <p className="text-muted-foreground">
          Track your participation across all auctions
        </p>
      </div>

      {/* Stats */}
      <div className="glass-card p-6 mb-8">
        <div className="grid grid-cols-3 gap-8 text-center">
          <div>
            <div className="text-3xl font-bold text-white mb-2">{myAuctions.length}</div>
            <div className="text-sm text-muted-foreground uppercase">Auctions Joined</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-crypto-violet mb-2">🔒</div>
            <div className="text-sm text-muted-foreground uppercase">Encrypted Bids</div>
          </div>
          <div>
            <div className="text-3xl font-bold text-crypto-emerald mb-2">
              {myAuctions.filter((id) => {
                // This would need to check if user won - simplified for now
                return false;
              }).length}
            </div>
            <div className="text-sm text-muted-foreground uppercase">Won</div>
          </div>
        </div>
      </div>

      {/* Bids List */}
      <div className="space-y-6">
        {myAuctions.map((auctionId) => (
          <MyBidCard key={auctionId.toString()} auctionId={Number(auctionId)} userAddress={address!} />
        ))}
      </div>
    </div>
  );
};

const MyBidCard: React.FC<{ auctionId: number; userAddress: string }> = ({
  auctionId,
  userAddress,
}) => {
  const { useAuction, useMyEncryptedBid, payForItem, claimItem, isPending } = useAuctionHub();
  const { auction, refetch } = useAuction(auctionId);
  const { data: encryptedBid } = useMyEncryptedBid(auctionId, userAddress);
  const { isReady: isFheReady, decryptResults, formatWeiToEth } = useFHE();

  const [myBidAmount, setMyBidAmount] = useState<string | null>(null);
  const [isDecrypting, setIsDecrypting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Decrypt user's own bid
  useEffect(() => {
    if (!encryptedBid || !isFheReady || myBidAmount !== null) return;

    const decryptMyBid = async () => {
      setIsDecrypting(true);
      try {
        // The encrypted bid is a euint64 handle
        const bidHandle = encryptedBid as `0x${string}`;
        console.log('[MyBids] Decrypting bid for auction', auctionId, bidHandle);

        const { values } = await decryptResults([bidHandle]);
        const decryptedAmount = values[0];

        setMyBidAmount(formatWeiToEth(BigInt(decryptedAmount)));
        console.log('[MyBids] Decrypted bid:', decryptedAmount);
      } catch (err) {
        console.error('[MyBids] Decryption error:', err);
        setError('Failed to decrypt bid');
      } finally {
        setIsDecrypting(false);
      }
    };

    decryptMyBid();
  }, [encryptedBid, isFheReady, myBidAmount, auctionId, decryptResults, formatWeiToEth]);

  if (!auction) return null;

  const now = Date.now() / 1000;
  const isActive = now < Number(auction.endTime);
  const isWinner = auction.resultsRevealed && auction.revealedWinner.toLowerCase() === userAddress.toLowerCase();

  const handlePay = () => {
    if (!isWinner) return;
    payForItem(auctionId, auction.revealedHighestBid);
  };

  const handleClaim = () => {
    if (!isWinner) return;
    claimItem(auctionId);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="glass-card p-6"
    >
      <div className="flex gap-6">
        {/* Thumbnail */}
        <div className="w-32 h-32 rounded-xl bg-gradient-to-br from-crypto-violet/20 to-crypto-magenta/20 flex-shrink-0 flex items-center justify-center">
          <div className="text-4xl">🖼️</div>
        </div>

        {/* Content */}
        <div className="flex-1">
          <div className="flex justify-between items-start mb-4">
            <div>
              <Link to={`/auction/${auctionId}`} className="text-xl font-bold text-white hover:text-crypto-violet transition-colors">
                {auction.title}
              </Link>
              <p className="text-sm text-muted-foreground mt-1">Auction #{auctionId}</p>
            </div>

            {/* Status Badge */}
            <div className={`px-4 py-2 rounded-full text-xs font-bold ${
              isActive
                ? 'bg-emerald-500/20 border border-emerald-500/50 text-emerald-400'
                : auction.resultsRevealed
                ? 'bg-amber-500/20 border border-amber-500/50 text-amber-400'
                : 'bg-red-500/20 border border-red-500/50 text-red-400'
            }`}>
              {isActive ? '🟢 ACTIVE' : auction.resultsRevealed ? '✅ REVEALED' : '🔒 SEALED'}
            </div>
          </div>

          {/* Bid Info */}
          <div className="grid grid-cols-3 gap-6 mb-4">
            <div>
              <div className="text-xs text-muted-foreground uppercase mb-1">My Bid</div>
              {isDecrypting ? (
                <div className="text-sm text-white animate-pulse">Decrypting...</div>
              ) : myBidAmount ? (
                <div className="text-lg font-bold text-crypto-cyan">{myBidAmount} ETH</div>
              ) : error ? (
                <div className="text-sm text-red-400">{error}</div>
              ) : (
                <div className="text-sm text-muted-foreground">Loading...</div>
              )}
            </div>

            <div>
              <div className="text-xs text-muted-foreground uppercase mb-1">Total Bids</div>
              <div className="text-lg font-bold text-white">{auction.bidCount}</div>
            </div>

            {auction.resultsRevealed && (
              <div>
                <div className="text-xs text-muted-foreground uppercase mb-1">Winning Bid</div>
                <div className="text-lg font-bold text-crypto-gold">
                  {formatEther(auction.revealedHighestBid)} ETH
                </div>
              </div>
            )}
          </div>

          {/* Winner Status */}
          {auction.resultsRevealed && (
            <div className={`p-4 rounded-xl mb-4 ${
              isWinner
                ? 'bg-crypto-gold/10 border border-crypto-gold/30'
                : 'bg-white/5 border border-white/10'
            }`}>
              {isWinner ? (
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-crypto-gold font-bold text-lg mb-1">🏆 Congratulations! You Won!</div>
                    <div className="text-sm text-muted-foreground">
                      Winner: {auction.revealedWinner.slice(0, 6)}...{auction.revealedWinner.slice(-4)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="text-center">
                  <div className="text-white font-bold mb-1">Better luck next time!</div>
                  <div className="text-sm text-muted-foreground">
                    Winner: {auction.revealedWinner.slice(0, 6)}...{auction.revealedWinner.slice(-4)}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Actions */}
          {isWinner && auction.resultsRevealed && !auction.finalized && (
            <div className="flex gap-4">
              <button
                onClick={handlePay}
                disabled={isPending}
                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-crypto-gold to-orange-600 text-white font-bold hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all disabled:opacity-50"
              >
                {isPending ? '⏳ Processing...' : '💳 Pay for Item'}
              </button>
              <button
                onClick={handleClaim}
                disabled={isPending}
                className="flex-1 px-6 py-3 rounded-xl bg-gradient-to-r from-crypto-violet to-crypto-magenta text-white font-bold hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all disabled:opacity-50"
              >
                {isPending ? '⏳ Processing...' : '🎁 Claim Item'}
              </button>
            </div>
          )}

          {isActive && (
            <Link
              to={`/auction/${auctionId}`}
              className="block text-center px-6 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-bold transition-colors"
            >
              View Auction →
            </Link>
          )}
        </div>
      </div>
    </motion.div>
  );
};
