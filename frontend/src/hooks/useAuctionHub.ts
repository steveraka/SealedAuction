import { useEffect, useRef } from 'react';
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';
import { AUCTION_HUB_ADDRESS } from '@/config/contracts';
import { AUCTION_HUB_ABI } from '@/config/abi';
import { txToast } from '@/lib/toast';

export interface AuctionItem {
  id: bigint;
  title: string;
  description: string;
  imageHash: string;
  seller: string;
  startPrice: bigint;
  startTime: bigint;
  endTime: bigint;
  bidCount: number;
  resultsRevealed: boolean;
  finalized: boolean;
  revealedHighestBid: bigint;
  revealedWinner: string;
}

export function useAuctionHub() {
  const { writeContract, data: hash, isPending, error: writeError, reset } = useWriteContract();
  const { isLoading: isConfirming, isSuccess, isError: isConfirmError } = useWaitForTransactionReceipt({ hash });

  // Track previous states to detect changes
  const prevHashRef = useRef<string | undefined>(undefined);
  const prevIsSuccessRef = useRef<boolean>(false);
  const prevIsConfirmErrorRef = useRef<boolean>(false);

  // Handle transaction state changes for toast notifications
  useEffect(() => {
    // Transaction submitted (hash received)
    if (hash && hash !== prevHashRef.current) {
      txToast.submitted(hash, 'Transaction submitted');
      prevHashRef.current = hash;
    }
  }, [hash]);

  useEffect(() => {
    // Transaction confirmed successfully
    if (isSuccess && !prevIsSuccessRef.current && hash) {
      txToast.success(hash, 'Transaction confirmed!');
      prevIsSuccessRef.current = true;
    }
  }, [isSuccess, hash]);

  useEffect(() => {
    // Transaction failed on-chain
    if (isConfirmError && !prevIsConfirmErrorRef.current && hash) {
      txToast.error('Transaction failed on-chain', hash);
      prevIsConfirmErrorRef.current = true;
    }
  }, [isConfirmError, hash]);

  // Handle write errors (wallet rejection, etc.)
  useEffect(() => {
    if (writeError) {
      const errorMessage = writeError.message?.includes('User rejected')
        ? 'Transaction rejected by user'
        : writeError.message?.slice(0, 100) || 'Transaction failed';
      txToast.error(errorMessage);
    }
  }, [writeError]);

  // Reset refs when hash changes to null (new transaction cycle)
  useEffect(() => {
    if (!hash) {
      prevHashRef.current = undefined;
      prevIsSuccessRef.current = false;
      prevIsConfirmErrorRef.current = false;
    }
  }, [hash]);

  // Read total auctions
  const { data: totalAuctions, refetch: refetchTotal } = useReadContract({
    address: AUCTION_HUB_ADDRESS,
    abi: AUCTION_HUB_ABI,
    functionName: 'getTotalAuctions',
  });

  // Get auction details
  const useAuction = (auctionId: number) => {
    const { data, isLoading, error, refetch } = useReadContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'getAuction',
      args: [BigInt(auctionId)],
    });

    if (!data) return { auction: null, isLoading, error, refetch };

    const result = data as readonly [string, string, string, string, bigint, bigint, bigint, number, boolean, boolean, bigint, string];
    const auction: AuctionItem = {
      id: BigInt(auctionId),
      title: result[0],
      description: result[1],
      imageHash: result[2],
      seller: result[3],
      startPrice: result[4],
      startTime: result[5],
      endTime: result[6],
      bidCount: Number(result[7]),
      resultsRevealed: result[8],
      finalized: result[9],
      revealedHighestBid: result[10],
      revealedWinner: result[11],
    };

    return { auction, isLoading, error, refetch };
  };

  // Get user's auctions
  const useUserAuctions = (userAddress?: string) => {
    return useReadContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'getUserAuctions',
      args: userAddress ? [userAddress as `0x${string}`] : undefined,
      query: {
        enabled: !!userAddress,
      },
    });
  };

  // Get user's encrypted bid
  const useMyEncryptedBid = (auctionId: number, userAddress?: string) => {
    return useReadContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'getMyEncryptedBid',
      args: [BigInt(auctionId)],
      query: {
        enabled: !!userAddress,
      },
    });
  };

  // Get encrypted results
  const useEncryptedResults = (auctionId: number) => {
    return useReadContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'getEncryptedResults',
      args: [BigInt(auctionId)],
    });
  };

  // Place bid
  const placeBid = (auctionId: number, bidHandle: `0x${string}`, proof: `0x${string}`) => {
    txToast.pending('Confirm transaction in wallet...');
    writeContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'placeBid',
      args: [BigInt(auctionId), bidHandle, proof],
    });
  };

  // Reveal results
  const revealResults = (
    auctionId: number,
    decryptedBid: bigint,
    decryptedWinner: `0x${string}`,
    cleartexts: `0x${string}`,
    proof: `0x${string}`
  ) => {
    txToast.pending('Confirm transaction in wallet...');
    writeContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'revealResults',
      args: [BigInt(auctionId), decryptedBid, decryptedWinner, cleartexts, proof],
    });
  };

  // Pay for item
  const payForItem = (auctionId: number, amount: bigint) => {
    txToast.pending('Confirm transaction in wallet...');
    writeContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'payForItem',
      args: [BigInt(auctionId)],
      value: amount,
    });
  };

  // Claim item
  const claimItem = (auctionId: number) => {
    txToast.pending('Confirm transaction in wallet...');
    writeContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'claimItem',
      args: [BigInt(auctionId)],
    });
  };

  // Finalize auction
  const finalizeAuction = (auctionId: number) => {
    txToast.pending('Confirm transaction in wallet...');
    writeContract({
      address: AUCTION_HUB_ADDRESS,
      abi: AUCTION_HUB_ABI,
      functionName: 'finalizeAuction',
      args: [BigInt(auctionId)],
    });
  };

  return {
    totalAuctions: totalAuctions ? Number(totalAuctions) : 0,
    refetchTotal,
    useAuction,
    useUserAuctions,
    useMyEncryptedBid,
    useEncryptedResults,
    placeBid,
    revealResults,
    payForItem,
    claimItem,
    finalizeAuction,
    isPending,
    isConfirming,
    isSuccess,
    writeError,
    hash,
    reset,
  };
}
