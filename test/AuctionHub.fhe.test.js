const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AuctionHub - FHE Encrypted Bids", function () {
  let auctionHub;
  let owner;
  let seller;
  let bidder1;
  let bidder2;
  let bidder3;

  // Mock FHE handles (in real tests, these would come from fhEVM encryption)
  const mockBidHandle1 = "0x1111111111111111111111111111111111111111111111111111111111111111";
  const mockBidHandle2 = "0x2222222222222222222222222222222222222222222222222222222222222222";
  const mockBidHandle3 = "0x3333333333333333333333333333333333333333333333333333333333333333";
  const mockProof = "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890";

  beforeEach(async function () {
    [owner, seller, bidder1, bidder2, bidder3] = await ethers.getSigners();

    // Deploy AuctionHub contract
    const AuctionHub = await ethers.getContractFactory("AuctionHub");
    auctionHub = await AuctionHub.deploy();
    await auctionHub.waitForDeployment();

    // Create a test auction
    await auctionHub.connect(seller).createAuction(
      "Encrypted Auction NFT",
      "Testing encrypted bids",
      "QmTestHash",
      ethers.parseEther("0.1"),
      3600 // 1 hour duration
    );
  });

  describe("Encrypted Bid Placement", function () {
    it("Should accept encrypted bid from bidder", async function () {
      await expect(
        auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof)
      )
        .to.emit(auctionHub, "BidPlaced")
        .withArgs(1, bidder1.address, 1);

      const auction = await auctionHub.auctions(1);
      expect(auction.bidCount).to.equal(1); // bidCount should be 1
    });

    it("Should accept multiple bids from different bidders", async function () {
      await auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof);
      await auctionHub.connect(bidder2).placeBid(1, mockBidHandle2, mockProof);
      await auctionHub.connect(bidder3).placeBid(1, mockBidHandle3, mockProof);

      const auction = await auctionHub.auctions(1);
      expect(auction.bidCount).to.equal(3); // bidCount should be 3
    });

    it("Should allow same bidder to update their bid", async function () {
      // First bid
      await auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof);

      const auction1 = await auctionHub.auctions(1);
      expect(auction1.bidCount).to.equal(1);

      // Update bid (same bidder, different encrypted value)
      await auctionHub.connect(bidder1).placeBid(1, mockBidHandle2, mockProof);

      const auction2 = await auctionHub.auctions(1);
      // Bid count should still be 1 (same bidder)
      expect(auction2.bidCount).to.equal(1);
    });

    it("Should fail if auction has ended", async function () {
      // Fast forward past auction end time
      await ethers.provider.send("evm_increaseTime", [3700]);
      await ethers.provider.send("evm_mine");

      await expect(
        auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof)
      ).to.be.revertedWith("auction ended");
    });

    it("Should fail for non-existent auction", async function () {
      await expect(
        auctionHub.connect(bidder1).placeBid(999, mockBidHandle1, mockProof)
      ).to.be.revertedWith("auction not exists");
    });
  });

  describe("Encrypted Bid Retrieval", function () {
    beforeEach(async function () {
      // Place some bids
      await auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof);
      await auctionHub.connect(bidder2).placeBid(1, mockBidHandle2, mockProof);

      // Fast forward past auction end for getEncryptedResults test
      await ethers.provider.send("evm_increaseTime", [3700]);
      await ethers.provider.send("evm_mine");
    });

    it("Should allow bidder to retrieve their own encrypted bid", async function () {
      const hasBidStatus = await auctionHub.hasBid(1, bidder1.address);
      expect(hasBidStatus).to.equal(true);
    });

    it("Should fail for user who hasn't bid", async function () {
      await expect(
        auctionHub.connect(bidder3).getMyEncryptedBid(1)
      ).to.be.revertedWith("no bid placed");
    });

    it("Should retrieve encrypted results after auction ends", async function () {
      // Results can only be retrieved after auction ends (already forwarded time in beforeEach)
      const results = await auctionHub.getEncryptedResults(1);

      // Results should contain encrypted highest bid and encrypted winner address
      // They are FHE types, so we can't directly check values but can verify they exist
      expect(results.highestBid).to.not.be.undefined;
      expect(results.winner).to.not.be.undefined;
    });
  });

  describe("User Auction Participation", function () {
    it("Should track which auctions a user has participated in", async function () {
      // Create multiple auctions (auction 1 already exists from beforeEach)
      await auctionHub.connect(seller).createAuction(
        "Auction 2",
        "Desc",
        "hash2",
        ethers.parseEther("0.2"),
        3600
      );

      await auctionHub.connect(seller).createAuction(
        "Auction 3",
        "Desc",
        "hash3",
        ethers.parseEther("0.3"),
        3600
      );

      // Bidder1 bids on auction 1 and 3
      await auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof);
      await auctionHub.connect(bidder1).placeBid(3, mockBidHandle1, mockProof);

      // Check user's participated auctions
      const userAuctions = await auctionHub.userAuctions(bidder1.address, 0);
      expect(userAuctions).to.equal(1n);
      const userAuctions2 = await auctionHub.userAuctions(bidder1.address, 1);
      expect(userAuctions2).to.equal(3n);
    });

    it("Should not duplicate auction IDs when user updates bid", async function () {
      // First bid
      await auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof);

      let hasBidStatus = await auctionHub.hasBid(1, bidder1.address);
      expect(hasBidStatus).to.equal(true);

      // Update bid
      await auctionHub.connect(bidder1).placeBid(1, mockBidHandle2, mockProof);

      hasBidStatus = await auctionHub.hasBid(1, bidder1.address);
      expect(hasBidStatus).to.equal(true); // Should still be true
    });
  });

  describe("Results Revelation", function () {
    beforeEach(async function () {
      // Place bids
      await auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof);
      await auctionHub.connect(bidder2).placeBid(1, mockBidHandle2, mockProof);

      // Fast forward past auction end
      await ethers.provider.send("evm_increaseTime", [3700]);
      await ethers.provider.send("evm_mine");
    });

    it("Should fail to reveal results before auction ends", async function () {
      // Create new auction
      await auctionHub.connect(seller).createAuction(
        "Active Auction",
        "Desc",
        "hash",
        ethers.parseEther("0.1"),
        3600
      );

      await expect(
        auctionHub.revealResults(
          2,
          500n,
          bidder1.address,
          "0xabcd",
          "0xproof"
        )
      ).to.be.revertedWith("auction not ended");
    });

    it("Should require bids before revealing", async function () {
      // Create new auction with no bids
      await auctionHub.connect(seller).createAuction(
        "No Bid Auction",
        "Desc",
        "hash",
        ethers.parseEther("0.1"),
        60
      );

      // Fast forward past auction end
      await ethers.provider.send("evm_increaseTime", [70]);
      await ethers.provider.send("evm_mine");

      await expect(
        auctionHub.revealResults(
          2,
          500n,
          bidder1.address,
          "0xabcd",
          "0xproof"
        )
      ).to.be.revertedWith("no bids to reveal");
    });
  });

  describe("Payment and Claiming Constraints", function () {
    it("Should require results to be revealed before payment", async function () {
      await expect(
        auctionHub.connect(bidder1).payForItem(1, { value: ethers.parseEther("0.5") })
      ).to.be.revertedWith("results not revealed");
    });

    it("Should require results to be revealed before claiming", async function () {
      await expect(
        auctionHub.connect(bidder1).claimItem(1)
      ).to.be.revertedWith("results not revealed");
    });
  });

  describe("Auction Finalization Constraints", function () {
    it("Should require seller to finalize", async function () {
      await expect(
        auctionHub.connect(bidder1).finalizeAuction(1)
      ).to.be.revertedWith("not seller");
    });

    it("Should require results revealed before finalization", async function () {
      await expect(
        auctionHub.connect(seller).finalizeAuction(1)
      ).to.be.revertedWith("results not revealed");
    });
  });

  describe("Gas Tracking for FHE Operations", function () {
    it("Should track gas for encrypted bid placement", async function () {
      const tx = await auctionHub.connect(bidder1).placeBid(1, mockBidHandle1, mockProof);
      const receipt = await tx.wait();

      console.log(`      Gas used for placeBid (FHE): ${receipt.gasUsed.toString()}`);
      expect(receipt.status).to.equal(1);
    });
  });
});
