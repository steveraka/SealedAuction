import { useState, useCallback } from "react";
import { useAccount } from "wagmi";
import {
  encryptBidAmount,
  publicDecryptHandles,
  formatWeiToEth,
  isFheReady,
} from "@/lib/fhe";
import { AUCTION_HUB_ADDRESS } from "@/config/contracts";

export function useFHE() {
  const { address } = useAccount();
  const [isEncrypting, setIsEncrypting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const encryptBid = useCallback(
    async (bidAmount: string) => {
      if (!address) {
        throw new Error("Wallet not connected");
      }

      setIsEncrypting(true);
      setError(null);

      try {
        console.log('[useFHE] Encrypting bid:', bidAmount);
        const result = await encryptBidAmount(
          bidAmount,
          AUCTION_HUB_ADDRESS,
          address
        );
        console.log('[useFHE] Encryption successful');
        return result;
      } catch (err) {
        const errorMsg = err instanceof Error ? err.message : "Encryption failed";
        setError(errorMsg);
        console.error("[useFHE] Encryption error:", err);
        throw new Error(errorMsg);
      } finally {
        setIsEncrypting(false);
      }
    },
    [address]
  );

  const decryptResults = useCallback(async (handles: `0x${string}`[]) => {
    try {
      console.log('[useFHE] Decrypting handles:', handles);
      const result = await publicDecryptHandles(handles);
      console.log('[useFHE] Decryption successful');
      return result;
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : "Decryption failed";
      console.error("[useFHE] Decryption error:", err);
      throw new Error(errorMsg);
    }
  }, []);

  return {
    isReady: true, // Always ready - initialization happens on-demand
    isEncrypting,
    error,
    encryptBid,
    decryptResults,
    formatWeiToEth,
  };
}
