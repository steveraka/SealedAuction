import { bytesToHex, getAddress, parseEther } from "viem";
import type { Address } from "viem";

declare global {
  interface Window {
    RelayerSDK?: any;
    relayerSDK?: any;
    ethereum?: any;
    okxwallet?: any;
  }
}

let fheInstance: any = null;

const getSDK = () => {
  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires a browser environment");
  }
  const sdk = window.RelayerSDK || window.relayerSDK;
  if (!sdk) {
    throw new Error("Relayer SDK not loaded. Ensure the CDN script tag is present.");
  }
  return sdk;
};

export const initializeFHE = async (provider?: any) => {
  if (fheInstance) return fheInstance;
  if (typeof window === "undefined") {
    throw new Error("FHE SDK requires a browser environment");
  }

  const ethereumProvider =
    provider || window.ethereum || window.okxwallet?.provider || window.okxwallet;
  if (!ethereumProvider) {
    throw new Error("No wallet provider detected. Connect a wallet first.");
  }

  const sdk = getSDK();
  const { initSDK, createInstance, SepoliaConfig } = sdk;
  await initSDK();
  const config = { ...SepoliaConfig, network: ethereumProvider };
  fheInstance = await createInstance(config);
  return fheInstance;
};

const getInstance = async (provider?: any) => {
  if (fheInstance) return fheInstance;
  return initializeFHE(provider);
};

export const isFheReady = (): boolean => {
  return fheInstance !== null;
};

export async function encryptBidAmount(
  bidAmount: string | number,
  contractAddress: Address,
  userAddress: Address,
  provider?: any
): Promise<{
  bidHandle: `0x${string}`;
  proof: `0x${string}`;
}> {
  const bidInWei = typeof bidAmount === 'string'
    ? parseEther(bidAmount)
    : parseEther(bidAmount.toString());

  const MAX_UINT64 = BigInt(2 ** 64 - 1);
  if (bidInWei > MAX_UINT64) {
    throw new Error("Bid amount exceeds maximum supported value (18.4 ETH)");
  }

  console.log('[FHE] Encrypting bid amount:', bidAmount);
  const instance = await getInstance(provider);
  const contractAddr = getAddress(contractAddress);
  const userAddr = getAddress(userAddress);

  console.log('[FHE] Creating encrypted input for:', {
    contract: contractAddr,
    user: userAddr,
  });

  const input = instance.createEncryptedInput(contractAddr, userAddr);
  input.add64(Number(bidInWei));

  console.log('[FHE] Encrypting input...');
  const { handles, inputProof } = await input.encrypt();
  console.log('[FHE] Encryption complete, handles:', handles.length);

  if (handles.length < 1) {
    throw new Error('FHE SDK returned insufficient handles');
  }

  return {
    bidHandle: bytesToHex(handles[0]) as `0x${string}`,
    proof: bytesToHex(inputProof) as `0x${string}`
  };
}

export async function publicDecryptHandles(
  handles: `0x${string}`[],
  provider?: any
) {
  if (handles.length === 0) {
    throw new Error("No handles provided for public decryption");
  }

  console.log('[FHE] Decrypting handles:', handles);
  const instance = await getInstance(provider);

  try {
    const result = await instance.publicDecrypt(handles);

    const normalized: Record<string, number | bigint> = {};
    Object.entries(result.clearValues || {}).forEach(([handle, value]) => {
      const key = handle.toLowerCase();
      normalized[key] = typeof value === "bigint" ? value : Number(value as number);
    });

    const values: (number | bigint)[] = handles.map((handle) => normalized[handle.toLowerCase()] ?? 0);

    return {
      values,
      abiEncoded: result.abiEncodedClearValues as `0x${string}`,
      proof: result.decryptionProof as `0x${string}`
    };
  } catch (error) {
    console.error("[FHE] Public decryption failed:", error);
    throw error;
  }
}

export function formatWeiToEth(weiAmount: bigint | number): string {
  const wei = typeof weiAmount === 'number' ? BigInt(weiAmount) : weiAmount;
  const eth = Number(wei) / 1e18;
  return eth.toFixed(4);
}

export function parseEthToWei(ethAmount: string): bigint {
  return parseEther(ethAmount);
}

export { fheInstance };
