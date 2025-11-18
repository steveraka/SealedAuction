const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting SealedAuction deployment...\n");

  // Get the deployer account
  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deploying from:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy GallerySealedAuction
  // Parameters: biddingSeconds (7 days), seller address, imageHash
  const biddingSeconds = 7 * 24 * 60 * 60; // 7 days
  const imageHash = "QmSampleImageHashForGalleryArtwork123456789";

  console.log("🔨 Deploying GallerySealedAuction...");
  console.log("   Bidding duration:", biddingSeconds, "seconds (7 days)");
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
    blockNumber: await hre.ethers.provider.getBlockNumber()
  };

  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const deploymentFile = path.join(deploymentsDir, `${hre.network.name}.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\n📝 Deployment info saved to: ${deploymentFile}`);

  console.log("\n🎉 Deployment complete!");
  console.log("\n📚 Next steps:");
  console.log("   1. Verify the contract on Etherscan (optional)");
  console.log("   2. Start the frontend: cd frontend && npm run dev");
  console.log("   3. Place bids before auction ends");
  console.log("   4. Finalize auction after end time");
  console.log("\n🔗 View on Etherscan:");
  console.log(`   https://sepolia.etherscan.io/address/${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
