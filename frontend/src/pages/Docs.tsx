import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export const Docs: React.FC = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 py-12">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-12 text-center"
      >
        <h1 className="section-title mb-4">How to Use SealedAuction</h1>
        <p className="text-muted-foreground text-lg">
          Privacy-preserving NFT auctions powered by Fully Homomorphic Encryption
        </p>
      </motion.div>

      {/* What is SealedAuction */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass-card p-8 mb-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="text-4xl">🔒</div>
          <h2 className="text-3xl font-bold text-white">What is SealedAuction?</h2>
        </div>
        <p className="text-muted-foreground leading-relaxed mb-4">
          SealedAuction is a revolutionary NFT auction platform that uses Fully Homomorphic Encryption (FHE)
          to keep all bids completely private until the auction ends. Unlike traditional auctions where bid
          amounts are visible, your bid remains encrypted on-chain, ensuring fair competition without
          psychological pressure or bid manipulation.
        </p>
        <div className="grid md:grid-cols-3 gap-4 mt-6">
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="text-2xl mb-2">🎭</div>
            <h3 className="font-bold text-white mb-2">Complete Privacy</h3>
            <p className="text-sm text-muted-foreground">
              Bids are encrypted using FHE - no one can see your bid amount
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="text-2xl mb-2">⚡</div>
            <h3 className="font-bold text-white mb-2">Fair Competition</h3>
            <p className="text-sm text-muted-foreground">
              Without visible bids, everyone competes on equal terms
            </p>
          </div>
          <div className="bg-white/5 rounded-xl p-4 border border-white/10">
            <div className="text-2xl mb-2">🔐</div>
            <h3 className="font-bold text-white mb-2">Trustless & Secure</h3>
            <p className="text-sm text-muted-foreground">
              Smart contracts handle everything automatically
            </p>
          </div>
        </div>
      </motion.section>

      {/* How It Works */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="glass-card p-8 mb-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="text-4xl">⚙️</div>
          <h2 className="text-3xl font-bold text-white">How It Works</h2>
        </div>

        <div className="space-y-6">
          {/* Step 1 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-crypto-violet to-crypto-magenta flex items-center justify-center font-bold text-white text-xl">
                1
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">Browse Active Auctions</h3>
              <p className="text-muted-foreground">
                Explore the auction listings on the homepage. Each auction displays the item details,
                start price, and time remaining. You can see how many bids have been placed, but
                bid amounts remain private.
              </p>
            </div>
          </div>

          {/* Step 2 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-crypto-cyan to-crypto-emerald flex items-center justify-center font-bold text-white text-xl">
                2
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">Connect Your Wallet</h3>
              <p className="text-muted-foreground mb-3">
                Click "Connect Wallet" in the top right corner and connect your Web3 wallet
                (MetaMask, WalletConnect, etc.). Make sure you're on Sepolia Testnet.
              </p>
              <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3">
                <p className="text-amber-200 text-sm">
                  <strong>Note:</strong> You'll need Sepolia ETH for gas fees. Get free testnet ETH
                  from a Sepolia faucet.
                </p>
              </div>
            </div>
          </div>

          {/* Step 3 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-crypto-gold to-orange-600 flex items-center justify-center font-bold text-white text-xl">
                3
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">Place Your Encrypted Bid</h3>
              <p className="text-muted-foreground mb-3">
                Click on an auction to view details, then enter your bid amount. Your bid must
                meet the minimum start price. When you submit:
              </p>
              <ul className="space-y-2 text-muted-foreground ml-4">
                <li className="flex items-start gap-2">
                  <span className="text-crypto-violet">•</span>
                  <span>Your bid is encrypted client-side using FHE</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-crypto-violet">•</span>
                  <span>Only the encrypted data is sent to the blockchain</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-crypto-violet">•</span>
                  <span>You can update your bid anytime before the auction ends</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Step 4 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-600 flex items-center justify-center font-bold text-white text-xl">
                4
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">Wait for Auction to End</h3>
              <p className="text-muted-foreground">
                Track the auction countdown timer. During this time, all bids remain encrypted
                and private. You can view your encrypted bid in "My Bids" page, and even decrypt
                it to verify your own bid amount.
              </p>
            </div>
          </div>

          {/* Step 5 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 flex items-center justify-center font-bold text-white text-xl">
                5
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">Results Revelation</h3>
              <p className="text-muted-foreground mb-3">
                After the auction ends, anyone can trigger the results revelation by clicking
                "Reveal Results". This process:
              </p>
              <ul className="space-y-2 text-muted-foreground ml-4">
                <li className="flex items-start gap-2">
                  <span className="text-crypto-emerald">•</span>
                  <span>Decrypts the highest bid and winner address</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-crypto-emerald">•</span>
                  <span>Publicly displays the auction winner</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-crypto-emerald">•</span>
                  <span>All other bids remain private forever</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Step 6 */}
          <div className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center font-bold text-white text-xl">
                6
              </div>
            </div>
            <div className="flex-1">
              <h3 className="text-xl font-bold text-white mb-2">Winner Claims Item</h3>
              <p className="text-muted-foreground mb-3">
                If you win the auction:
              </p>
              <ul className="space-y-2 text-muted-foreground ml-4">
                <li className="flex items-start gap-2">
                  <span className="text-crypto-gold">✓</span>
                  <span>Pay the winning bid amount</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-crypto-gold">✓</span>
                  <span>Claim your NFT or item</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-crypto-gold">✓</span>
                  <span>Seller receives payment (minus 2% platform fee)</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </motion.section>

      {/* Key Features */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="glass-card p-8 mb-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="text-4xl">✨</div>
          <h2 className="text-3xl font-bold text-white">Key Features</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-2xl">🔐</div>
              <h3 className="text-xl font-bold text-white">Encrypted Bidding</h3>
            </div>
            <p className="text-muted-foreground text-sm">
              All bids are encrypted using FHE technology. Smart contracts can compare encrypted
              values to determine the winner without ever decrypting individual bids.
            </p>
          </div>

          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-2xl">🔄</div>
              <h3 className="text-xl font-bold text-white">Bid Updates</h3>
            </div>
            <p className="text-muted-foreground text-sm">
              Changed your mind? Update your bid anytime before the auction ends. Only your
              latest encrypted bid is stored on-chain.
            </p>
          </div>

          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-2xl">👁️</div>
              <h3 className="text-xl font-bold text-white">Self-Decryption</h3>
            </div>
            <p className="text-muted-foreground text-sm">
              You can decrypt and verify your own bid at any time. Only you have access to
              decrypt your personal bid data - it's truly private.
            </p>
          </div>

          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-2xl">📊</div>
              <h3 className="text-xl font-bold text-white">Bid Tracking</h3>
            </div>
            <p className="text-muted-foreground text-sm">
              The "My Bids" page shows all auctions you've participated in, your encrypted
              bids, and whether you won after results are revealed.
            </p>
          </div>

          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-2xl">⚡</div>
              <h3 className="text-xl font-bold text-white">Fair & Transparent</h3>
            </div>
            <p className="text-muted-foreground text-sm">
              All auction logic runs on smart contracts. No central authority can manipulate
              bids or auction outcomes - it's trustless and verifiable.
            </p>
          </div>

          <div className="bg-white/5 rounded-xl p-6 border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              <div className="text-2xl">💰</div>
              <h3 className="text-xl font-bold text-white">Automatic Settlement</h3>
            </div>
            <p className="text-muted-foreground text-sm">
              Winners pay directly through the smart contract. Sellers receive funds
              automatically after the winner claims their item.
            </p>
          </div>
        </div>
      </motion.section>

      {/* FAQ */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="glass-card p-8 mb-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="text-4xl">❓</div>
          <h2 className="text-3xl font-bold text-white">Frequently Asked Questions</h2>
        </div>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-bold text-white mb-2">
              Q: Can I see other people's bids?
            </h3>
            <p className="text-muted-foreground">
              No, all bids are encrypted on-chain. You can only see the number of bids placed,
              not the amounts. Only the highest bid and winner are revealed after the auction ends.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">
              Q: What happens if I lose the auction?
            </h3>
            <p className="text-muted-foreground">
              Your bid amount remains encrypted forever. You don't need to do anything - there's
              no payment required if you don't win.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">
              Q: Can I cancel my bid?
            </h3>
            <p className="text-muted-foreground">
              You can't cancel a bid, but you can update it to a different amount anytime before
              the auction ends.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">
              Q: What is the platform fee?
            </h3>
            <p className="text-muted-foreground">
              SealedAuction charges a 2% platform fee on successful auctions. This fee is
              automatically deducted when the seller finalizes the auction.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">
              Q: What is Fully Homomorphic Encryption (FHE)?
            </h3>
            <p className="text-muted-foreground">
              FHE is a form of encryption that allows computations to be performed on encrypted
              data without decrypting it. This means smart contracts can compare bid amounts and
              determine the winner while keeping all bids private.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-bold text-white mb-2">
              Q: Is this on mainnet?
            </h3>
            <p className="text-muted-foreground">
              Currently, SealedAuction is deployed on Sepolia Testnet for testing and
              demonstration purposes. Use testnet ETH - never send real money!
            </p>
          </div>
        </div>
      </motion.section>

      {/* Technology Stack */}
      <motion.section
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="glass-card p-8 mb-8"
      >
        <div className="flex items-center gap-3 mb-6">
          <div className="text-4xl">🛠️</div>
          <h2 className="text-3xl font-bold text-white">Technology Stack</h2>
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div className="flex items-center gap-3 bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-2xl">⚙️</div>
            <div>
              <div className="font-bold text-white">Zama fhEVM v0.9</div>
              <div className="text-sm text-muted-foreground">Fully Homomorphic Encryption</div>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-2xl">📜</div>
            <div>
              <div className="font-bold text-white">Solidity Smart Contracts</div>
              <div className="text-sm text-muted-foreground">Trustless auction logic</div>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-2xl">⚡</div>
            <div>
              <div className="font-bold text-white">React + TypeScript</div>
              <div className="text-sm text-muted-foreground">Modern frontend</div>
            </div>
          </div>
          <div className="flex items-center gap-3 bg-white/5 rounded-lg p-4 border border-white/10">
            <div className="text-2xl">🔗</div>
            <div>
              <div className="font-bold text-white">RainbowKit + Wagmi</div>
              <div className="text-sm text-muted-foreground">Web3 wallet integration</div>
            </div>
          </div>
        </div>

        <div className="mt-6 bg-crypto-violet/10 border border-crypto-violet/30 rounded-lg p-4">
          <p className="text-sm text-muted-foreground">
            <strong className="text-white">Learn more:</strong> Visit the{' '}
            <a
              href="https://docs.zama.org"
              target="_blank"
              rel="noopener noreferrer"
              className="text-crypto-violet hover:text-crypto-magenta transition-colors"
            >
              Zama documentation
            </a>{' '}
            to understand how FHE works under the hood.
          </p>
        </div>
      </motion.section>

      {/* CTA */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="text-center"
      >
        <Link
          to="/"
          className="inline-block px-8 py-4 rounded-xl bg-gradient-to-r from-crypto-violet to-crypto-magenta text-white font-bold hover:shadow-[0_0_30px_rgba(168,85,247,0.5)] transition-all"
        >
          Start Bidding Now →
        </Link>
      </motion.div>
    </div>
  );
};
