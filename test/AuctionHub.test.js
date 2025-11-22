const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("AuctionHub - Basic Tests", function () {
  let auctionHub;
  let owner;
  let seller;
  let bidder1;
  let bidder2;

  beforeEach(async function () {
    [owner, seller, bidder1, bidder2] = await ethers.getSigners();

    // Deploy AuctionHub contract
    const AuctionHub = await ethers.getContractFactory("AuctionHub");
    auctionHub = await AuctionHub.deploy();
    await auctionHub.waitForDeployment();
  });

  describe("Contract Deployment", function () {
    it("Should deploy successfully", async function () {
      expect(await auctionHub.getAddress()).to.be.properAddress;
    });

    it("Should start with auction ID 1", async function () {
      expect(await auctionHub.nextAuctionId()).to.equal(1);
    });
  });

  describe("Auction Creation", function () {
    it("Should create an auction with valid parameters", async function () {
      const title = "Rare NFT #1";
      const description = "A beautiful digital art piece";
      const imageHash = "QmTest123...";
      const startPrice = ethers.parseEther("0.1");
      const duration = 3600; // 1 hour

      const tx = await auctionHub.connect(seller).createAuction(
        title,
        description,
        imageHash,
        startPrice,
        duration
      );

      await expect(tx).to.emit(auctionHub, "AuctionCreated");

      expect(await auctionHub.nextAuctionId()).to.equal(2); // Next ID should be 2 after creating auction with ID 1
    });

    it("Should fail to create auction with zero start price", async function () {
      await expect(
        auctionHub.connect(seller).createAuction(
          "Test",
          "Desc",
          "hash",
          0,
          3600
        )
      ).to.be.revertedWith("invalid start price");
    });

    it("Should fail to create auction with short duration", async function () {
      await expect(
        auctionHub.connect(seller).createAuction(
          "Test",
          "Desc",
          "hash",
          ethers.parseEther("0.1"),
          30 // Less than 60 seconds
        )
      ).to.be.revertedWith("duration too short");
    });

    it("Should fail to create auction with empty title", async function () {
      await expect(
        auctionHub.connect(seller).createAuction(
          "",
          "Desc",
          "hash",
          ethers.parseEther("0.1"),
          3600
        )
      ).to.be.revertedWith("empty title");
    });
  });

  describe("Auction Retrieval", function () {
    beforeEach(async function () {
      // Create a test auction
      await auctionHub.connect(seller).createAuction(
        "Test NFT",
        "Test Description",
        "QmTest",
        ethers.parseEther("0.1"),
        3600
      );
    });

    it("Should retrieve auction details correctly", async function () {
      const auction = await auctionHub.auctions(1); // Auction ID is 1

      expect(auction.title).to.equal("Test NFT");
      expect(auction.description).to.equal("Test Description");
      expect(auction.imageHash).to.equal("QmTest");
      expect(auction.seller).to.equal(seller.address);
      expect(auction.startPrice).to.equal(ethers.parseEther("0.1"));
      expect(auction.bidCount).to.equal(0);
      expect(auction.resultsRevealed).to.equal(false);
      expect(auction.finalized).to.equal(false);
    });

    it("Should fail to retrieve non-existent auction", async function () {
      const auction = await auctionHub.auctions(999);
      expect(auction.id).to.equal(0); // Non-existent auctions have id 0
    });

    it("Should return correct next auction ID", async function () {
      expect(await auctionHub.nextAuctionId()).to.equal(2); // Next ID is 2

      // Create another auction
      await auctionHub.connect(seller).createAuction(
        "NFT #2",
        "Description 2",
        "QmTest2",
        ethers.parseEther("0.2"),
        7200
      );

      expect(await auctionHub.nextAuctionId()).to.equal(3); // Next ID is now 3
    });
  });

  describe("Auction Time Constraints", function () {
    it("Should correctly identify active auction", async function () {
      await auctionHub.connect(seller).createAuction(
        "Active Auction",
        "Description",
        "hash",
        ethers.parseEther("0.1"),
        3600
      );

      const auction = await auctionHub.auctions(1);
      const endTime = auction.endTime;
      const currentTime = (await ethers.provider.getBlock("latest")).timestamp;

      expect(Number(endTime)).to.be.greaterThan(currentTime);
    });

    it("Should simulate auction ending", async function () {
      // Create auction with 60 second duration (minimum)
      await auctionHub.connect(seller).createAuction(
        "Short Auction",
        "Description",
        "hash",
        ethers.parseEther("0.1"),
        60
      );

      // Fast forward time by 61 seconds
      await ethers.provider.send("evm_increaseTime", [61]);
      await ethers.provider.send("evm_mine");

      const auction = await auctionHub.auctions(1);
      const endTime = auction.endTime;
      const currentTime = (await ethers.provider.getBlock("latest")).timestamp;

      expect(Number(endTime)).to.be.lessThan(currentTime);
    });
  });

  describe("User Auction Tracking", function () {
    it("Should track user auctions correctly", async function () {
      // Initially, bidder1 has no auctions
      let userAuctions = await auctionHub.getUserAuctions(bidder1.address);
      expect(userAuctions.length).to.equal(0);

      // Create auction as seller
      await auctionHub.connect(seller).createAuction(
        "NFT #1",
        "Desc",
        "hash",
        ethers.parseEther("0.1"),
        3600
      );

      // Bidder1 should still have no auctions (hasn't bid yet)
      userAuctions = await auctionHub.getUserAuctions(bidder1.address);
      expect(userAuctions.length).to.equal(0);
    });
  });

  describe("Multiple Auctions", function () {
    it("Should handle multiple concurrent auctions", async function () {
      // Create 3 auctions
      for (let i = 0; i < 3; i++) {
        await auctionHub.connect(seller).createAuction(
          `NFT #${i}`,
          `Description ${i}`,
          `hash${i}`,
          ethers.parseEther("0.1"),
          3600
        );
      }

      expect(await auctionHub.nextAuctionId()).to.equal(4); // IDs 1, 2, 3 created, next is 4

      // Verify each auction (IDs start from 1)
      for (let i = 1; i <= 3; i++) {
        const auction = await auctionHub.auctions(i);
        expect(auction.title).to.equal(`NFT #${i-1}`);
      }
    });

    it("Should handle auctions from different sellers", async function () {
      await auctionHub.connect(seller).createAuction(
        "Seller 1 NFT",
        "Desc",
        "hash1",
        ethers.parseEther("0.1"),
        3600
      );

      await auctionHub.connect(bidder1).createAuction(
        "Seller 2 NFT",
        "Desc",
        "hash2",
        ethers.parseEther("0.2"),
        7200
      );

      const auction1 = await auctionHub.auctions(1);
      const auction2 = await auctionHub.auctions(2);

      expect(auction1.seller).to.equal(seller.address);
      expect(auction2.seller).to.equal(bidder1.address);
    });
  });

  describe("Gas Optimization", function () {
    it("Should track gas used for auction creation", async function () {
      const tx = await auctionHub.connect(seller).createAuction(
        "Gas Test NFT",
        "Testing gas consumption",
        "QmGasTest",
        ethers.parseEther("0.1"),
        3600
      );

      const receipt = await tx.wait();
      console.log(`      Gas used for createAuction: ${receipt.gasUsed.toString()}`);

      // Just verify it completes successfully
      expect(receipt.status).to.equal(1);
    });
  });
});
