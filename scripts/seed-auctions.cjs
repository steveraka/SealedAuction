const hre = require("hardhat");

async function main() {
  console.log("🎨 Seeding auction items...\n");

  const contractAddress = process.env.AUCTION_HUB_ADDRESS || "0x5Fa93e6B7f5E7b0436e4a107b296444753E1F827";

  // Get signers
  const [deployer] = await hre.ethers.getSigners();

  console.log("📍 Contract address:", contractAddress);
  console.log("👤 Seller (Deployer):", deployer.address);
  console.log();

  // Get contract instance
  const AuctionHub = await hre.ethers.getContractAt("AuctionHub", contractAddress);

  // Auction items data (明文创建)
  const auctionItems = [
    {
      title: "Rare Cryptopunk #7804",
      description: "One of the rarest CryptoPunks with unique traits. Historical NFT from 2017.",
      imageHash: "QmCryptoPunk7804Hash",
      startPrice: hre.ethers.parseEther("15"),
      duration: 30 * 24 * 60 * 60, // 30 days
    },
    {
      title: "Beeple's Everydays Collection",
      description: "Digital artwork by renowned artist Beeple. Part of the Everydays series.",
      imageHash: "QmBeepleEverydaysHash",
      startPrice: hre.ethers.parseEther("8"),
      duration: 30 * 24 * 60 * 60, // 30 days
    },
    {
      title: "Bored Ape #1234",
      description: "Premium Bored Ape Yacht Club NFT with rare golden fur trait.",
      imageHash: "QmBoredApe1234Hash",
      startPrice: hre.ethers.parseEther("20"),
      duration: 15 * 24 * 60 * 60, // 15 days - will end sooner
    },
    {
      title: "Vintage Bitcoin Pizza Moment",
      description: "Historical NFT commemorating the first Bitcoin pizza purchase in 2010.",
      imageHash: "QmBitcoinPizzaHash",
      startPrice: hre.ethers.parseEther("5"),
      duration: 7 * 24 * 60 * 60, // 7 days - ending soon
    },
    {
      title: "Genesis Ethereum Block Art",
      description: "Artistic representation of Ethereum's genesis block. Limited edition.",
      imageHash: "QmEthereumGenesisHash",
      startPrice: hre.ethers.parseEther("12"),
      duration: 1 * 60 * 60, // 1 hour - for quick testing
    },
  ];

  console.log("🖼️  Creating auction items...\n");
  const createdAuctions = [];

  for (let i = 0; i < auctionItems.length; i++) {
    const item = auctionItems[i];

    try {
      console.log(`📦 Auction ${i + 1}: ${item.title}`);
      console.log(`   Start Price: ${hre.ethers.formatEther(item.startPrice)} ETH`);
      console.log(`   Duration: ${Math.floor(item.duration / 86400)} days`);

      const tx = await AuctionHub.connect(deployer).createAuction(
        item.title,
        item.description,
        item.imageHash,
        item.startPrice,
        item.duration
      );

      const receipt = await tx.wait();

      // Get auction ID from event
      const event = receipt.logs.find(log => {
        try {
          return AuctionHub.interface.parseLog(log)?.name === "AuctionCreated";
        } catch {
          return false;
        }
      });

      const auctionId = event ? AuctionHub.interface.parseLog(event).args.auctionId : BigInt(i + 1);

      console.log(`   ✅ Created with ID: ${auctionId}`);
      console.log(`   Tx: ${receipt.hash}\n`);

      createdAuctions.push({ id: auctionId, ...item });

      await new Promise(resolve => setTimeout(resolve, 2000));
    } catch (error) {
      console.log(`   ⚠️ Error: ${error.message}\n`);
    }
  }

  // Check final state
  console.log("\n📊 Final State:\n");

  const totalAuctions = await AuctionHub.getTotalAuctions();
  console.log(`Total Auctions: ${totalAuctions}\n`);

  for (let i = 1; i <= Number(totalAuctions); i++) {
    try {
      const auction = await AuctionHub.getAuction(i);
      const bidders = await AuctionHub.getAuctionBidders(i);

      console.log(`Auction #${i}: ${auction[0]}`); // title
      console.log(`   Bids: ${auction[7]}`); // bidCount
      console.log(`   Bidders: ${bidders.length}`);
      console.log(`   End Time: ${new Date(Number(auction[6]) * 1000).toLocaleString()}`);
      console.log(`   Ended: ${Date.now() / 1000 > Number(auction[6])}\n`);
    } catch (error) {
      console.log(`   ⚠️ Could not read auction ${i}\n`);
    }
  }

  console.log("✅ Seeding complete!");
  console.log("\n💡 Next Steps:");
  console.log("   1. Auction #5 will end in 1 hour - perfect for testing reveal");
  console.log("   2. Auction #4 ends in 7 days");
  console.log("   3. Auctions #1, #2, #3 have longer durations (15-30 days)");
  console.log("   4. Use the frontend to:");
  console.log("      - View all auctions");
  console.log("      - Place encrypted bids");
  console.log("      - View 'My Bids' page to see your participation");
  console.log("      - Reveal results after auction ends");
  console.log("      - Pay and claim items if you win");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
