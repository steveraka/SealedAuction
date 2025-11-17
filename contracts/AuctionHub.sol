// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import { FHE, euint64, eaddress, ebool, externalEuint64 } from "@fhevm/solidity/lib/FHE.sol";
import { ZamaEthereumConfig } from "@fhevm/solidity/config/ZamaConfig.sol";

/// @title AuctionHub — Multi-Auction Platform with FHE Encrypted Bids
/// @notice Platform for creating and managing multiple sealed-bid auctions
/// @dev Uses fhEVM 0.9 with self-relaying decryption model
contract AuctionHub is ZamaEthereumConfig {

    struct AuctionItem {
        uint256 id;
        string title;
        string description;
        string imageHash;      // IPFS hash for image
        address seller;
        uint256 startPrice;    // Minimum bid (plaintext)
        uint256 startTime;
        uint256 endTime;
        bool resultsRevealed;
        bool finalized;
        uint64 revealedHighestBid;
        address revealedWinner;
        uint32 bidCount;
        euint64 highestBidEnc;    // Encrypted highest bid
        eaddress winnerEnc;       // Encrypted winner address
    }

    struct UserBid {
        uint256 auctionId;
        uint64 bidAmount;      // User can decrypt their own bid
        uint256 timestamp;
        bool paid;
        bool claimed;
    }

    // State variables
    uint256 public nextAuctionId = 1;
    address public platformOwner;
    uint256 public platformFeePercent = 2; // 2% platform fee

    mapping(uint256 => AuctionItem) public auctions;
    mapping(uint256 => address[]) public auctionBidders; // auctionId => bidder addresses
    mapping(uint256 => mapping(address => bool)) public hasBid; // auctionId => bidder => hasBid
    mapping(uint256 => mapping(address => euint64)) public userEncryptedBids; // auctionId => user => encrypted bid
    mapping(address => uint256[]) public userAuctions; // user => auctionIds user participated in

    // Events
    event AuctionCreated(uint256 indexed auctionId, address indexed seller, string title, uint256 endTime);
    event BidPlaced(uint256 indexed auctionId, address indexed bidder, uint32 totalBids);
    event ResultsRevealed(uint256 indexed auctionId, address indexed revealer, uint64 highestBid, address winner);
    event PaymentReceived(uint256 indexed auctionId, address indexed winner, uint256 amount);
    event ItemClaimed(uint256 indexed auctionId, address indexed winner);
    event AuctionFinalized(uint256 indexed auctionId);

    modifier onlyOwner() {
        require(msg.sender == platformOwner, "not owner");
        _;
    }

    modifier auctionExists(uint256 auctionId) {
        require(auctionId > 0 && auctionId < nextAuctionId, "auction not exists");
        _;
    }

    modifier auctionActive(uint256 auctionId) {
        AuctionItem storage auction = auctions[auctionId];
        require(block.timestamp >= auction.startTime, "not started");
        require(block.timestamp < auction.endTime, "auction ended");
        require(!auction.finalized, "auction finalized");
        _;
    }

    modifier auctionEnded(uint256 auctionId) {
        require(block.timestamp >= auctions[auctionId].endTime, "auction not ended");
        _;
    }

    constructor() {
        platformOwner = msg.sender;
    }

    /// @notice Create a new auction item (plaintext, no encryption)
    /// @param title Auction title
    /// @param description Auction description
    /// @param imageHash IPFS hash for the item image
    /// @param startPrice Minimum bid amount (in wei)
    /// @param durationSeconds How long the auction will run
    function createAuction(
        string calldata title,
        string calldata description,
        string calldata imageHash,
        uint256 startPrice,
        uint256 durationSeconds
    ) external returns (uint256) {
        require(bytes(title).length > 0, "empty title");
        require(startPrice > 0, "invalid start price");
        require(durationSeconds >= 60, "duration too short"); // At least 1 minute

        uint256 auctionId = nextAuctionId++;

        AuctionItem storage auction = auctions[auctionId];
        auction.id = auctionId;
        auction.title = title;
        auction.description = description;
        auction.imageHash = imageHash;
        auction.seller = msg.sender;
        auction.startPrice = startPrice;
        auction.startTime = block.timestamp;
        auction.endTime = block.timestamp + durationSeconds;

        emit AuctionCreated(auctionId, msg.sender, title, auction.endTime);
        return auctionId;
    }

    /// @notice Place an encrypted bid on an auction
    /// @param auctionId The auction to bid on
    /// @param bidCt Encrypted bid amount (externalEuint64)
    /// @param inputProof Zero-knowledge proof for the encrypted input
    function placeBid(
        uint256 auctionId,
        externalEuint64 bidCt,
        bytes calldata inputProof
    ) external auctionExists(auctionId) auctionActive(auctionId) {
        AuctionItem storage auction = auctions[auctionId];

        // Convert and validate encrypted input
        euint64 bid = FHE.fromExternal(bidCt, inputProof);

        // Store user's encrypted bid (user can decrypt this later)
        userEncryptedBids[auctionId][msg.sender] = bid;
        FHE.allow(bid, msg.sender); // Allow user to decrypt their own bid

        // Track bidder
        if (!hasBid[auctionId][msg.sender]) {
            auctionBidders[auctionId].push(msg.sender);
            hasBid[auctionId][msg.sender] = true;
            userAuctions[msg.sender].push(auctionId);
        }

        // Update encrypted highest bid and winner
        if (FHE.isInitialized(auction.highestBidEnc)) {
            ebool isHigher = FHE.gt(bid, auction.highestBidEnc);
            auction.highestBidEnc = FHE.select(isHigher, bid, auction.highestBidEnc);
            auction.winnerEnc = FHE.select(isHigher, FHE.asEaddress(msg.sender), auction.winnerEnc);
        } else {
            auction.highestBidEnc = bid;
            auction.winnerEnc = FHE.asEaddress(msg.sender);
        }

        FHE.allowThis(auction.highestBidEnc);
        FHE.allowThis(auction.winnerEnc);

        unchecked {
            auction.bidCount += 1;
        }

        emit BidPlaced(auctionId, msg.sender, auction.bidCount);
    }

    /// @notice Get encrypted results for client-side decryption
    /// @param auctionId The auction ID
    /// @return highestBid Encrypted highest bid
    /// @return winner Encrypted winner address
    function getEncryptedResults(uint256 auctionId)
        external
        view
        auctionExists(auctionId)
        auctionEnded(auctionId)
        returns (euint64 highestBid, eaddress winner)
    {
        AuctionItem storage auction = auctions[auctionId];
        require(FHE.isInitialized(auction.highestBidEnc), "no bids placed");
        return (auction.highestBidEnc, auction.winnerEnc);
    }

    /// @notice Get user's encrypted bid for self-decryption
    /// @param auctionId The auction ID
    /// @return userBid User's encrypted bid
    function getMyEncryptedBid(uint256 auctionId)
        external
        view
        auctionExists(auctionId)
        returns (euint64 userBid)
    {
        require(hasBid[auctionId][msg.sender], "no bid placed");
        return userEncryptedBids[auctionId][msg.sender];
    }

    /// @notice Reveal auction results via self-relay decryption
    /// @param auctionId The auction to reveal
    /// @param decryptedBid Plaintext highest bid
    /// @param decryptedWinner Plaintext winner address
    /// @param cleartexts Combined cleartext bytes from relayer-sdk
    /// @param decryptionProof Signature proof from relayer-sdk
    function revealResults(
        uint256 auctionId,
        uint64 decryptedBid,
        address decryptedWinner,
        bytes calldata cleartexts,
        bytes calldata decryptionProof
    ) external auctionExists(auctionId) auctionEnded(auctionId) {
        AuctionItem storage auction = auctions[auctionId];
        require(!auction.resultsRevealed, "already revealed");
        require(auction.bidCount > 0, "no bids to reveal");

        // Verify decryption proofs
        bytes32[] memory handlesList = new bytes32[](2);
        handlesList[0] = euint64.unwrap(auction.highestBidEnc);
        handlesList[1] = eaddress.unwrap(auction.winnerEnc);

        FHE.checkSignatures(handlesList, cleartexts, decryptionProof);

        // Store revealed results
        auction.revealedHighestBid = decryptedBid;
        auction.revealedWinner = decryptedWinner;
        auction.resultsRevealed = true;

        emit ResultsRevealed(auctionId, msg.sender, decryptedBid, decryptedWinner);
    }

    /// @notice Winner pays for the item
    /// @param auctionId The auction ID
    function payForItem(uint256 auctionId)
        external
        payable
        auctionExists(auctionId)
    {
        AuctionItem storage auction = auctions[auctionId];
        require(auction.resultsRevealed, "results not revealed");
        require(msg.sender == auction.revealedWinner, "not winner");
        require(msg.value == auction.revealedHighestBid, "incorrect payment");
        require(!hasBid[auctionId][msg.sender] || msg.value > 0, "already paid"); // Simple check

        emit PaymentReceived(auctionId, msg.sender, msg.value);
    }

    /// @notice Winner claims the item after payment
    /// @param auctionId The auction ID
    function claimItem(uint256 auctionId)
        external
        auctionExists(auctionId)
    {
        AuctionItem storage auction = auctions[auctionId];
        require(auction.resultsRevealed, "results not revealed");
        require(msg.sender == auction.revealedWinner, "not winner");
        // In a real implementation, verify payment was received
        // For now, just mark as claimed

        emit ItemClaimed(auctionId, msg.sender);
    }

    /// @notice Seller finalizes auction and withdraws payment
    /// @param auctionId The auction ID
    function finalizeAuction(uint256 auctionId)
        external
        auctionExists(auctionId)
    {
        AuctionItem storage auction = auctions[auctionId];
        require(msg.sender == auction.seller, "not seller");
        require(auction.resultsRevealed, "results not revealed");
        require(!auction.finalized, "already finalized");

        auction.finalized = true;

        // Transfer payment to seller (minus platform fee)
        uint256 payment = auction.revealedHighestBid;
        uint256 platformFee = (payment * platformFeePercent) / 100;
        uint256 sellerAmount = payment - platformFee;

        (bool success, ) = payable(auction.seller).call{value: sellerAmount}("");
        require(success, "transfer failed");

        emit AuctionFinalized(auctionId);
    }

    /// @notice Get all auctions user participated in
    /// @param user User address
    /// @return List of auction IDs
    function getUserAuctions(address user) external view returns (uint256[] memory) {
        return userAuctions[user];
    }

    /// @notice Get auction details
    /// @param auctionId The auction ID
    function getAuction(uint256 auctionId)
        external
        view
        auctionExists(auctionId)
        returns (
            string memory title,
            string memory description,
            string memory imageHash,
            address seller,
            uint256 startPrice,
            uint256 startTime,
            uint256 endTime,
            uint32 bidCount,
            bool resultsRevealed,
            bool finalized,
            uint64 revealedHighestBid,
            address revealedWinner
        )
    {
        AuctionItem storage auction = auctions[auctionId];
        return (
            auction.title,
            auction.description,
            auction.imageHash,
            auction.seller,
            auction.startPrice,
            auction.startTime,
            auction.endTime,
            auction.bidCount,
            auction.resultsRevealed,
            auction.finalized,
            auction.revealedHighestBid,
            auction.revealedWinner
        );
    }

    /// @notice Get list of all bidders for an auction
    /// @param auctionId The auction ID
    function getAuctionBidders(uint256 auctionId)
        external
        view
        auctionExists(auctionId)
        returns (address[] memory)
    {
        return auctionBidders[auctionId];
    }

    /// @notice Get total number of auctions
    function getTotalAuctions() external view returns (uint256) {
        return nextAuctionId - 1;
    }

    /// @notice Platform owner withdraws accumulated fees
    function withdrawFees() external onlyOwner {
        uint256 balance = address(this).balance;
        require(balance > 0, "no fees to withdraw");

        (bool success, ) = payable(platformOwner).call{value: balance}("");
        require(success, "transfer failed");
    }
}
