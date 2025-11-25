import React from 'react';
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom';
import { ConnectButton } from '@rainbow-me/rainbowkit';
import { Toaster } from 'sonner';
import { ParticleBackground } from './components/features/ParticleBackground';
import { AuctionList } from './pages/AuctionList';
import { AuctionDetail } from './pages/AuctionDetail';
import { MyBids } from './pages/MyBids';
import { Docs } from './pages/Docs';

function AppContent() {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground relative overflow-x-hidden selection:bg-crypto-violet/30 selection:text-white">
      <ParticleBackground />

      {/* Navbar */}
      <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-black/20 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-crypto-violet to-crypto-magenta flex items-center justify-center font-bold text-white">
                S
              </div>
              <span className="font-bold text-lg tracking-tight">
                Sealed<span className="text-crypto-violet">Auction</span>
              </span>
            </Link>

            {/* Nav Links */}
            <div className="hidden md:flex items-center gap-6">
              <Link
                to="/"
                className={`text-sm font-medium transition-colors ${
                  location.pathname === '/'
                    ? 'text-white'
                    : 'text-muted-foreground hover:text-white'
                }`}
              >
                Auctions
              </Link>
              <Link
                to="/my-bids"
                className={`text-sm font-medium transition-colors ${
                  location.pathname === '/my-bids'
                    ? 'text-white'
                    : 'text-muted-foreground hover:text-white'
                }`}
              >
                My Bids
              </Link>
              <Link
                to="/docs"
                className={`text-sm font-medium transition-colors ${
                  location.pathname === '/docs'
                    ? 'text-white'
                    : 'text-muted-foreground hover:text-white'
                }`}
              >
                How to Play
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ConnectButton />
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative pt-20 pb-32 min-h-screen">
        <Routes>
          <Route path="/" element={<AuctionList />} />
          <Route path="/auction/:id" element={<AuctionDetail />} />
          <Route path="/my-bids" element={<MyBids />} />
          <Route path="/docs" element={<Docs />} />
        </Routes>
      </main>

      {/* Footer */}
      <footer className="border-t border-white/5 bg-black/40 py-12 relative z-10">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-crypto-violet to-crypto-magenta flex items-center justify-center font-bold text-white">
                  S
                </div>
                <span className="font-bold text-lg">SealedAuction</span>
              </div>
              <p className="text-sm text-muted-foreground">
                Privacy-preserving NFT auctions powered by Fully Homomorphic Encryption
              </p>
            </div>

            <div>
              <h4 className="font-bold text-white mb-4">Platform</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Browse Auctions
                  </Link>
                </li>
                <li>
                  <Link to="/my-bids" className="hover:text-white transition-colors">
                    My Bids
                  </Link>
                </li>
                <li>
                  <Link to="/docs" className="hover:text-white transition-colors">
                    How to Play
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold text-white mb-4">Technology</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li>
                  <a
                    href="https://docs.zama.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    Zama fhEVM ↗
                  </a>
                </li>
                <li>
                  <a
                    href="https://sepolia.etherscan.io/address/0xE64Cd60b48F2D80a0c297b3d5660A20E1FD80Ab8"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    View Contract ↗
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="border-t border-white/5 mt-8 pt-8 text-center">
            <p className="text-muted-foreground text-sm">
              Powered by <span className="text-white font-bold">fhEVM v0.9</span> • Deployed on Sepolia Testnet
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppContent />
      <Toaster
        position="bottom-right"
        theme="dark"
        toastOptions={{
          style: {
            background: 'rgba(0, 0, 0, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.1)',
            color: '#fff',
          },
          className: 'backdrop-blur-xl',
        }}
      />
    </BrowserRouter>
  );
}

export default App;
