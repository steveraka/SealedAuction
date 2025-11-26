# 🎨 Sealed Auction Gallery - Privacy-Preserving NFT Auctions with FHE

A sealed-bid NFT auction platform powered by [Zama's fhEVM](https://www.zama.ai/fhevm) (Fully Homomorphic Encryption Virtual Machine). Bidders submit encrypted bids that remain completely private until the seller finalizes the auction.

## 🌟 Features

### Core Functionality
- **🔐 Sealed Bidding**: All bids encrypted using FHE, no on-chain leakage
- **👤 Privacy-Preserving**: Bid amounts never revealed until auction ends
- **🎯 Fair Auctions**: No reactive bidding or frontrunning possible
- **🔓 Controlled Disclosure**: Seller grants decryption permissions after finalization
- **⚡ Real-time Updates**: Live countdown and bid count tracking
- **📊 Event Tracking**: Monitor all bid submissions via blockchain events

### User Experience
- **Simple Interface**: Just enter bid amount, encryption happens automatically
- **Wallet Integration**: Connect with MetaMask or other Web3 wallets
- **Transaction Tracking**: View all transactions on Etherscan
- **Role-Based Access**: Different views for bidders vs. seller
- **Mobile Responsive**: Works on all devices

## 🏗️ Architecture

### Smart Contract (`GallerySealedAuction.sol`)

```solidity
contract GallerySealedAuction {
    // Encrypted state
    euint64  private highestBidEnc;   // Encrypted highest bid (bytes16)
    eaddress private winnerEnc;       // Encrypted winner address (bytes32)

    // Public state
    address public immutable seller;
    uint256 public immutable endTime;
    bool    public ended;
    uint32  public bids;
    string  public imageHash;          // IPFS hash or artwork identifier

    // Permission system
    mapping(address => bool) public canViewAfterEnd;
}
```

**Key Functions**:
- `placeReplicaBid(externalEuint64 bidCt, bytes inputProof)` - Submit encrypted bid
- `finalizeReplica()` - Seller ends auction and enables result viewing
- `grantReplicaView(address viewer)` - Grant single address permission
- `grantReplicaViewToBidders(address[] bidders)` - Grant all bidders permission
- `replicaHighestBidCipher()` returns euint64 - Get encrypted highest bid
- `replicaWinnerCipher()` returns eaddress - Get encrypted winner address
- `replicaGetState()` - Get auction status (isBidding, isEnded, endTime, bids)

### Frontend Architecture

```
frontend/
├── src/
│   ├── components/          # React components
│   │   ├── auction-hero.tsx           # Main auction display
│   │   ├── bid-submission-card.tsx    # Bid submission form (auto-encrypts)
│   │   ├── result-panel.tsx           # Encrypted results viewer
│   │   └── permissions-panel.tsx      # Permission management (seller only)
│   ├── hooks/
│   │   └── useSealedAuction.ts        # Contract integration via wagmi
│   ├── lib/
│   │   └── fhe.ts                     # FHE encryption utilities
│   └── constants/
│       └── contracts.ts               # ABI + contract address
```

## 🔄 User Flows

### 1. Bidder Flow

```mermaid
graph TD
    A[Connect Wallet] --> B[View Auction]
    B --> C{Auction Active?}
    C -->|Yes| D[Enter Bid Amount]
    D --> E[Auto-Encrypt via FHE SDK]
    E --> F[Submit Transaction]
    F --> G[Wait for Confirmation]
    G --> H[Bid Recorded On-Chain]
    H --> I[Wait for Auction End]
    I --> J{Seller Finalized?}
    J -->|Yes| K{Have View Permission?}
    K -->|Yes| L[View Encrypted Results]
    K -->|No| M[Request Permission from Seller]
```

### 2. Seller Flow

```mermaid
graph TD
    A[Deploy Contract] --> B[Share Auction Link]
    B --> C[Monitor Live Bids]
    C --> D{Auction Ended?}
    D -->|Yes| E[Call finalizeReplica]
    E --> F[Grant View Permissions]
    F --> G{Grant to Specific Users?}
    G -->|Single| H[grantReplicaView address]
    G -->|All Bidders| I[grantReplicaViewToBidders array]
    H --> J[Users Can View Encrypted Results]
    I --> J
```

### 3. FHE Encryption Flow

```typescript
// User inputs amount: 0.5 ETH
const amount = 0.5;

// 1. Initialize FHE SDK (from CDN)
const fhe = await window.relayerSDK.createInstance({
  kmsContractAddress,
  aclContractAddress,
  network
});

// 2. Create encrypted input
const input = fhe.createEncryptedInput(contractAddress, userAddress);
input.add64(amount);

// 3. Encrypt and generate proof
const { handles, inputProof } = await input.encrypt();

// 4. Submit to contract
placeReplicaBid(
  handles[0],      // encryptedBid (externalEuint64 = bytes)
  inputProof       // proof (bytes)
);
```

## 📦 Installation

### Prerequisites
- Node.js 18+
- npm or yarn
- MetaMask wallet
- Sepolia testnet ETH ([faucet](https://sepoliafaucet.com))

### Setup

```bash
# Clone repository
cd finance-demo-replicas/SealedAuction

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your private key

# Compile contracts
npx hardhat compile

# Deploy to Sepolia
npm run deploy

# Start frontend
cd frontend
npm run dev
```

## 🔧 Configuration

### Environment Variables

```bash
# Root .env (for contract deployment)
PRIVATE_KEY=0x...              # Deployer private key
SEPOLIA_RPC_URL=https://...    # Sepolia RPC endpoint

# Frontend .env (auto-generated)
VITE_CONTRACT_ADDRESS=0x...    # Deployed contract address
```

### Frontend Config (`frontend/src/constants/contracts.ts`)

```typescript
export const SEALED_AUCTION_ADDRESS: Address =
  "0x..."; // Auto-updated by deploy script

export const SEALED_AUCTION_ABI = [
  // Full ABI with all 13 functions + 2 events
];
```

## 🧪 Testing

### Manual Testing Flow

1. **Deploy Contract**
   ```bash
   npm run deploy
   # Saves address to frontend/src/constants/contracts.ts
   ```

2. **Start Frontend**
   ```bash
   cd frontend
   npm run dev
   # Open http://localhost:5173
   ```

3. **Test Bidding** (as Bidder)
   - Connect wallet with test account
   - Enter bid amount (e.g., 0.1)
   - Submit bid (auto-encrypts)
   - Verify transaction on Etherscan

4. **Test Finalization** (as Seller)
   - Wait for auction to end
   - Click "Finalize Auction"
   - Verify `Finalized` event emitted

5. **Test Permissions** (as Seller)
   - Grant permission to specific address
   - OR grant to all bidders
   - Verify recipients can see encrypted results

6. **Test Result Viewing** (as Authorized Viewer)
   - Switch to authorized wallet
   - View Result Vault panel
   - See encrypted ciphertexts:
     - Highest Bid: `0x...` (euint64, 16 bytes)
     - Winner: `0x...` (eaddress, 32 bytes)

## 🔐 FHE Integration Details

### Type Mappings

| Solidity Type | ABI Type | Byte Size | Usage |
|---------------|----------|-----------|-------|
| `externalEuint64` | `bytes` | Dynamic | Input parameter (bid amount) |
| `euint64` | `bytes16` | 16 bytes | Internal state (highest bid) |
| `eaddress` | `bytes32` | 32 bytes | Internal state (winner address) |

### SDK Loading

```html
<!-- index.html -->
<script src="https://cdn.zama.ai/relayer-sdk-js/0.2.0/relayer-sdk-js.umd.cjs"></script>
```

```typescript
// lib/fhe.ts
const fhe = await window.relayerSDK.createInstance({
  kmsContractAddress: "0x9d6A9C68990F46B9308eD022fF1f0b62a5C2b94f",
  aclContractAddress: "0xFee8407e2f5e3Ee68ad77cAE98c434e637f516e5",
  network: {
    chainId: 11155111, // Sepolia
    url: "https://ethereum-sepolia-rpc.publicnode.com"
  }
});
```

### Decryption (Off-Chain)

After auction finalization, authorized users can decrypt results using Zama's tooling:

```typescript
// Pseudocode - actual decryption requires Zama relayer service
const decryptedBid = await fhe.decrypt(highestBidCipher);
const decryptedWinner = await fhe.decrypt(winnerCipher);
```

## 📊 Contract Events

```solidity
event BidPlaced(address indexed bidder);
event Finalized(address seller);
```

**Usage**:
- Frontend watches `BidPlaced` to update bid count in real-time
- Frontend watches `Finalized` to enable result viewing

## 🎯 Use Cases

1. **Private NFT Auctions**: Sell digital art without revealing bid amounts
2. **Real Estate**: Sealed bids for property sales
3. **Corporate Procurement**: Fair vendor selection without bid disclosure
4. **Charity Auctions**: Preserve bidder privacy while ensuring fairness
5. **Domain Name Auctions**: Prevent strategic bidding based on competitor bids

## 🛡️ Security Considerations

### Contract Security
- ✅ Immutable seller and end time (prevents manipulation)
- ✅ Strict timing checks (no bids after end time)
- ✅ Permission-based result viewing (seller controls access)
- ✅ No plaintext bid amounts ever exposed on-chain
- ✅ FHE ensures computational privacy

### Frontend Security
- ✅ Wallet connection required for all actions
- ✅ Seller-only functions disabled for non-sellers
- ✅ FHE encryption happens in secure environment
- ✅ No sensitive data in localStorage
- ✅ Transaction confirmations required

### Privacy Guarantees
- ❌ **No one** can see bid amounts during auction (including seller)
- ❌ **No one** can determine who is winning
- ✅ After finalization, **only authorized viewers** can decrypt results
- ✅ Blockchain provides transparency of **participation** (not amounts)

## 🚀 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for comprehensive deployment guide including:
- Pre-deployment checklist
- Step-by-step deployment process
- Frontend configuration
- Testing procedures
- Monitoring and maintenance
- Backup and recovery
- Upgrade paths

## 🤝 Contributing

This project is part of the Zama FHE demo collection. Improvements welcome!

### Development Workflow
1. Make changes
2. Test locally
3. Deploy to Sepolia testnet
4. Verify on Etherscan
5. Test frontend interactions
6. Submit PR with detailed description

## 📝 License

MIT License - See LICENSE file for details

## 🔗 Resources

- [Zama fhEVM Docs](https://docs.zama.ai/fhevm)
- [FHE SDK Documentation](https://docs.zama.ai/fhevm/sdk)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Wagmi Documentation](https://wagmi.sh/)
- [React + Vite](https://vitejs.dev/guide/)

## 💬 Support

- GitHub Issues: [Report bugs](https://github.com/...)
- Zama Discord: [Join community](https://discord.fhe.org)
- Documentation: [Read guides](https://docs.zama.ai)

---

**Built with 💜 using Zama fhEVM**
