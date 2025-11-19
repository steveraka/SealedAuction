const hre = require("hardhat");
const { initSDK, createInstance, SepoliaConfig } = require("@zama-fhe/relayer-sdk-js");

async function main() {
  console.log("🎲 Seeding test bids with real FHE encryption...\n");

  const contractAddress = process.env.SEALED_AUCTION_ADDRESS || "0x01CF724dD1804C1bfbc2510Ea394A9aB26A45cBc";

  // Get signers
  const [deployer, bidder1, bidder2, bidder3] = await hre.ethers.getSigners();

  console.log("📍 Contract address:", contractAddress);
  console.log("👥 Bidders:");
  console.log("   Bidder 1:", bidder1.address);
  console.log("   Bidder 2:", bidder2.address);
  console.log("   Bidder 3:", bidder3.address);
  console.log();

  // Initialize FHE SDK
  console.log("🔐 Initializing FHE SDK...");
  await initSDK();
  const fheInstance = await createInstance({
    ...SepoliaConfig,
    network: hre.ethers.provider
  });
  console.log("✅ FHE SDK initialized\n");

  // Get contract instance
  const SealedAuction = await hre.ethers.getContractAt("GallerySealedAuction", contractAddress);

  // Test bids (in ETH)
  const testBids = [
    { bidder: bidder1, amount: "0.5", label: "Bidder 1" },
    { bidder: bidder2, amount: "1.8", label: "Bidder 2" },
    { bidder: bidder3, amount: "2.3", label: "Bidder 3 (Highest)" },
  ];

  console.log("🔨 Creating encrypted bids...\n");

  for (let i = 0; i < testBids.length; i++) {
    const { bidder, amount, label } = testBids[i];

    try {
      console.log(`💰 ${label}:`);
      console.log(`   Address: ${bidder.address}`);
      console.log(`   Amount: ${amount} ETH`);

      // Convert ETH to wei
      const amountWei = hre.ethers.parseEther(amount);
      console.log(`   Amount (wei): ${amountWei}`);

      // Create encrypted input
      const input = fheInstance.createEncryptedInput(contractAddress, bidder.address);
      input.add64(Number(amountWei));

      // Encrypt
      console.log("   🔐 Encrypting...");
      const { handles, inputProof } = await input.encrypt();

      const bidHandle = "0x" + Buffer.from(handles[0]).toString("hex");
      const proof = "0x" + Buffer.from(inputProof).toString("hex");

      console.log(`   Handle: ${bidHandle.slice(0, 20)}...`);
      console.log(`   Proof: ${proof.slice(0, 20)}...`);

      // Place bid
      console.log("   📤 Submitting to contract...");
      const tx = await SealedAuction.connect(bidder).placeReplicaBid(bidHandle, proof);
      const receipt = await tx.wait();

      console.log(`   ✅ Bid placed! Tx: ${receipt.hash}\n`);

      // Wait between bids
      await new Promise(resolve => setTimeout(resolve, 3000));
    } catch (error) {
      console.log(`   ⚠️ Error: ${error.message}\n`);
      if (error.message.includes("AuctionExpired")) {
        console.log("   ℹ️  Auction has already ended - this is expected for expired test auction\n");
      }
    }
  }

  // Check contract state
  try {
    const bidsCount = await SealedAuction.bids;
    const endTime = await SealedAuction.endTime();
    const ended = await SealedAuction.ended;

    console.log("📊 Final Contract State:");
    console.log(`   Total bids: ${bidsCount}`);
    console.log(`   End time: ${new Date(Number(endTime) * 1000).toLocaleString()}`);
    console.log(`   Ended: ${ended}`);

    if (ended) {
      console.log("\n✨ Auction has ended - you can now test the reveal functionality!");
    } else {
      const timeRemaining = Number(endTime) - Math.floor(Date.now() / 1000);
      console.log(`   Time remaining: ${Math.floor(timeRemaining / 60)} minutes`);
    }
  } catch (error) {
    console.log("⚠️  Could not read contract state:", error.message);
  }

  console.log("\n✅ Bid seeding complete!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
