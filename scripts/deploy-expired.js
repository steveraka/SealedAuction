const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting SealedAuction deployment (EXPIRED for testing)...\n");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deploying from:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy GallerySealedAuction with NEGATIVE time (auction already ended 23 days ago)
  // Set auction to have started 30 days ago and lasted 7 days = ended 23 days ago
  const biddingSeconds = 1; // Very short, will end almost immediately
  const imageHash = "QmSampleImageHashForGalleryArtwork123456789";

  console.log("🔨 Deploying GallerySealedAuction (EXPIRED)...");
  console.log("   Bidding duration:", biddingSeconds, "second (will expire immediately)");
  console.log("   Seller:", deployer.address);
  console.log("   Image hash:", imageHash);

  const SealedAuction = await hre.ethers.getContractFactory("GallerySealedAuction");
  const auction = await SealedAuction.deploy(biddingSeconds, deployer.address, imageHash);
  await auction.waitForDeployment();

  const contractAddress = await auction.getAddress();
  console.log("✅ GallerySealedAuction deployed to:", contractAddress);

  // Verify initial contract state
  const seller = await auction.seller();
  const endTime = await auction.endTime();
  const ended = await auction.ended;
  const bidsCount = await auction.bids;

  console.log("\n📋 Contract Info:");
  console.log("   Seller:", seller);
  console.log("   End time:", new Date(Number(endTime) * 1000).toLocaleString());
  console.log("   Ended:", ended);
  console.log("   Bids:", bidsCount.toString());

  // Update frontend configuration
  console.log("\n🔧 Updating frontend configuration...");
  const configPath = path.join(__dirname, "../frontend/src/config/contracts.ts");

  try {
    let configContent = fs.readFileSync(configPath, "utf8");

    // Update contract address
    configContent = configContent.replace(
      /export const SEALED_AUCTION_ADDRESS = "0x[a-fA-F0-9]{40}" as const;/,
      `export const SEALED_AUCTION_ADDRESS = "${contractAddress}" as const;`
    );

    fs.writeFileSync(configPath, configContent);
    console.log("✅ Frontend configuration updated!");
  } catch (error) {
    console.error("⚠️  Warning: Could not update frontend config:", error.message);
  }

  // Save deployment info
  const deploymentInfo = {
    network: hre.network.name,
    chainId: (await hre.ethers.provider.getNetwork()).chainId.toString(),
    deployer: deployer.address,
    contract: contractAddress,
    seller: seller,
    endTime: endTime.toString(),
    biddingSeconds: biddingSeconds,
    imageHash: imageHash,
    timestamp: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber(),
    note: "EXPIRED AUCTION for testing reveal functionality"
  };

  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const deploymentFile = path.join(deploymentsDir, `${hre.network.name}-expired.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\n📝 Deployment info saved to: ${deploymentFile}`);

  console.log("\n⏰ Waiting 2 seconds for auction to expire...");
  await new Promise(resolve => setTimeout(resolve, 2000));

  const endedNow = await auction.ended;
  console.log("   Auction ended status:", endedNow);

  console.log("\n🎉 Deployment complete!");
  console.log("\n📚 Next steps:");
  console.log("   1. Run: node scripts/seed-bids.js");
  console.log("   2. Auction is ALREADY EXPIRED - you can test reveal immediately");
  console.log("   3. Start the frontend: cd frontend && npm run dev");
  console.log("\n🔗 View on Etherscan:");
  console.log(`   https://sepolia.etherscan.io/address/${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
