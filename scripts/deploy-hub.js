const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("🚀 Starting AuctionHub deployment...\n");

  const [deployer] = await hre.ethers.getSigners();
  console.log("📍 Deploying from:", deployer.address);

  const balance = await hre.ethers.provider.getBalance(deployer.address);
  console.log("💰 Account balance:", hre.ethers.formatEther(balance), "ETH\n");

  // Deploy AuctionHub
  console.log("🔨 Deploying AuctionHub...");
  const AuctionHub = await hre.ethers.getContractFactory("AuctionHub");
  const hub = await AuctionHub.deploy();
  await hub.waitForDeployment();

  const contractAddress = await hub.getAddress();
  console.log("✅ AuctionHub deployed to:", contractAddress);

  // Verify initial state
  const owner = await hub.platformOwner();
  const feePercent = await hub.platformFeePercent();
  const totalAuctions = await hub.getTotalAuctions();

  console.log("\n📋 Contract Info:");
  console.log("   Platform Owner:", owner);
  console.log("   Platform Fee:", feePercent.toString() + "%");
  console.log("   Total Auctions:", totalAuctions.toString());

  // Update frontend configuration
  console.log("\n🔧 Updating frontend configuration...");
  const configPath = path.join(__dirname, "../frontend/src/config/contracts.ts");

  try {
    let configContent = `// Contract addresses on Sepolia testnet\nexport const AUCTION_HUB_ADDRESS = "${contractAddress}" as const;\n`;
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
    platformOwner: owner,
    platformFeePercent: feePercent.toString(),
    timestamp: new Date().toISOString(),
    blockNumber: await hre.ethers.provider.getBlockNumber()
  };

  const deploymentsDir = path.join(__dirname, "../deployments");
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  const deploymentFile = path.join(deploymentsDir, `${hre.network.name}-hub.json`);
  fs.writeFileSync(deploymentFile, JSON.stringify(deploymentInfo, null, 2));
  console.log(`\n📝 Deployment info saved to: ${deploymentFile}`);

  console.log("\n🎉 Deployment complete!");
  console.log("\n📚 Next steps:");
  console.log("   1. Run: AUCTION_HUB_ADDRESS=" + contractAddress + " node scripts/seed-auctions.cjs");
  console.log("   2. Start the frontend: cd frontend && npm run dev");
  console.log("\n🔗 View on Etherscan:");
  console.log(`   https://sepolia.etherscan.io/address/${contractAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
