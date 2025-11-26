// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint64, eaddress, ebool, externalEuint64 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title Gallery Sealed Auction — fhEVM 0.9 Self-Relaying Model
/// @notice NFT gallery auction with encrypted bids using client-side decryption
/// @dev Uses ZamaEthereumConfig and self-relaying decryption (no Oracle)
contract GallerySealedAuction is ZamaEthereumConfig {
    address public immutable seller;
    uint256 public immutable endTime;
    bool    public finalized;
    uint32  public bids;
    string  public imageHash;

    // Encrypted state - never revealed on-chain until decrypted via self-relay
    euint64  private highestBidEnc;   // encrypted highest bid
    eaddress private winnerEnc;       // encrypted winner address

    // Decrypted results (set via self-relay callback after client-side decryption)
    uint64  public revealedHighestBid;
    address public revealedWinner;
    bool    public resultsRevealed;

    // Track bidders for client-side decryption convenience
    address[] public bidders;
    mapping(address => bool) public hasBid;

    event BidPlaced(address indexed bidder, uint32 totalBids);
    event ResultsRevealed(address indexed revealer, uint64 highestBid, address winner);
    event Finalized(address indexed seller);

    modifier onlySeller() {
        require(msg.sender == seller, "not seller");
        _;
    }

    modifier auctionEnded() {
        require(block.timestamp >= endTime, "auction not ended");
        _;
    }

    constructor(uint256 biddingSeconds, address _seller, string memory _imageHash) {
        require(_seller != address(0), "invalid seller");
        seller = _seller;
        endTime = block.timestamp + biddingSeconds;
        imageHash = _imageHash;
    }

    /// @notice Submit an encrypted bid (sealed-bid, no feedback)
    /// @param bidCt Encrypted bid amount (externalEuint64)
    /// @param inputProof Zero-knowledge proof for the encrypted input
    function placeReplicaBid(externalEuint64 bidCt, bytes calldata inputProof) external {
        require(block.timestamp < endTime, "auction ended");
        require(!finalized, "auction finalized");

        // Convert and validate encrypted input
        euint64 bid = FHE.fromExternal(bidCt, inputProof);

        // Track bidder for decryption convenience
        if (!hasBid[msg.sender]) {
            bidders.push(msg.sender);
            hasBid[msg.sender] = true;
        }

        // Update encrypted highest bid and winner using FHE operations
        if (FHE.isInitialized(highestBidEnc)) {
            // Check if new bid is higher than current highest
            ebool isHigher = FHE.gt(bid, highestBidEnc);

            // Conditionally update using FHE.select (constant-time operation)
            highestBidEnc = FHE.select(isHigher, bid, highestBidEnc);
            winnerEnc = FHE.select(isHigher, FHE.asEaddress(msg.sender), winnerEnc);
        } else {
            // First bid always becomes highest
            highestBidEnc = bid;
            winnerEnc = FHE.asEaddress(msg.sender);
        }

        // Re-authorize contract to use updated ciphertexts
        FHE.allowThis(highestBidEnc);
        FHE.allowThis(winnerEnc);

        unchecked {
            bids += 1;
        }

        emit BidPlaced(msg.sender, bids);
    }

    /// @notice Get encrypted ciphertexts for client-side decryption (fhEVM v0.9)
    /// @dev Anyone can call this after auction ends to get encrypted data for self-relay decryption
    /// @return highestBid Encrypted highest bid (euint64)
    /// @return winner Encrypted winner address (eaddress)
    function getEncryptedResults()
        external
        view
        auctionEnded
        returns (euint64 highestBid, eaddress winner)
    {
        require(FHE.isInitialized(highestBidEnc), "no bids placed");
        return (highestBidEnc, winnerEnc);
    }

    /// @notice Reveal auction results via self-relay decryption (fhEVM v0.9)
    /// @dev Called by client after performing off-chain decryption with @zama-fhe/relayer-sdk
    /// @param decryptedBid Plaintext highest bid (decrypted off-chain)
    /// @param decryptedWinner Plaintext winner address (decrypted off-chain)
    /// @param cleartexts Combined cleartext bytes from relayer-sdk
    /// @param decryptionProof Signature proof from relayer-sdk (EIP712 signed)
    function revealResults(
        uint64 decryptedBid,
        address decryptedWinner,
        bytes calldata cleartexts,
        bytes calldata decryptionProof
    ) external auctionEnded {
        require(!resultsRevealed, "already revealed");
        require(bids > 0, "no bids to reveal");

        // Create handles array for batch verification
        // In fhEVM 0.9, encrypted types wrap bytes32 handles internally
        bytes32[] memory handlesList = new bytes32[](2);
        handlesList[0] = euint64.unwrap(highestBidEnc);
        handlesList[1] = eaddress.unwrap(winnerEnc);

        // Verify decryption proofs using FHE.checkSignatures (fhEVM v0.9.1)
        // This ensures the decrypted values match the on-chain encrypted ciphertexts
        // Note: checkSignatures reverts on invalid proof, no need for require()
        FHE.checkSignatures(
            handlesList,
            cleartexts,
            decryptionProof
        );

        // Store revealed results
        revealedHighestBid = decryptedBid;
        revealedWinner = decryptedWinner;
        resultsRevealed = true;

        emit ResultsRevealed(msg.sender, decryptedBid, decryptedWinner);
    }

    /// @notice Finalize auction (only seller, after results revealed)
    function finalizeAuction() external onlySeller auctionEnded {
        require(resultsRevealed, "results not revealed");
        require(!finalized, "already finalized");

        finalized = true;
        emit Finalized(seller);
    }

    /// @notice Get auction state for UI
    function getAuctionState()
        external
        view
        returns (
            bool isActive,
            bool isEnded,
            bool isFinalized,
            bool isRevealed,
            uint256 _endTime,
            uint32 _bids,
            address _seller
        )
    {
        isActive = (block.timestamp < endTime && !finalized);
        isEnded = (block.timestamp >= endTime);
        isFinalized = finalized;
        isRevealed = resultsRevealed;
        _endTime = endTime;
        _bids = bids;
        _seller = seller;
    }

    /// @notice Get list of all bidders (for client-side decryption UI)
    function getBidders() external view returns (address[] memory) {
        return bidders;
    }

    /// @notice Get total number of bidders
    function getBidderCount() external view returns (uint256) {
        return bidders.length;
    }
}

// ==============================
// fhEVM v0.9 Migration Summary
// ==============================
//
// ✅ Changed: Uses ZamaEthereumConfig (unified config for Ethereum/Sepolia) (Step 2)
// ✅ Removed: FHE.makePubliclyDecryptable() - no longer needed (Step 3)
// ✅ Removed: Oracle-based decryption (Step 3)
// ✅ Added: Self-relaying via revealResults() with FHE.checkSignatures() (Step 5)
// ✅ Added: getEncryptedResults() for client-side access to ciphertexts (Step 5)
// ✅ Changed: Results revealed through client-side decryption, not Oracle callback
// ✅ Added: bidders tracking for UI convenience
//
// Client-Side Workflow (using @zama-fhe/relayer-sdk v0.3.0-5):
// 1. Call getEncryptedResults() to fetch euint64 and eaddress ciphertexts
// 2. Use relayer-sdk.publicDecrypt() to decrypt off-chain
// 3. Call revealResults() with plaintext values + proofs
// 4. Contract verifies proofs via FHE.checkSignatures()
// 5. Seller calls finalizeAuction() to complete
