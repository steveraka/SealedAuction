import { toast } from 'sonner';
import React from 'react';

const EXPLORER_URL = 'https://sepolia.etherscan.io';

export const txToast = {
  pending: (message: string = 'Waiting for wallet confirmation...') => {
    return toast.loading(message, {
      id: 'tx-pending',
    });
  },

  submitted: (hash: string, message: string = 'Transaction submitted') => {
    toast.dismiss('tx-pending');
    return toast.loading(
      <div className="flex flex-col gap-1">
        <span>{message}</span>
        <a
          href={`${EXPLORER_URL}/tx/${hash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-crypto-violet hover:text-crypto-cyan underline text-sm"
        >
          View on Etherscan
        </a>
      </div>,
      {
        id: 'tx-confirming',
        duration: 60000,
      }
    );
  },

  success: (hash: string, message: string = 'Transaction confirmed!') => {
    toast.dismiss('tx-confirming');
    return toast.success(
      <div className="flex flex-col gap-1">
        <span>{message}</span>
        <a
          href={`${EXPLORER_URL}/tx/${hash}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-crypto-violet hover:text-crypto-cyan underline text-sm"
        >
          View on Etherscan
        </a>
      </div>,
      {
        duration: 5000,
      }
    );
  },

  error: (message: string = 'Transaction failed', hash?: string) => {
    toast.dismiss('tx-pending');
    toast.dismiss('tx-confirming');

    if (hash) {
      return toast.error(
        <div className="flex flex-col gap-1">
          <span>{message}</span>
          <a
            href={`${EXPLORER_URL}/tx/${hash}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-crypto-violet hover:text-crypto-cyan underline text-sm"
          >
            View on Etherscan
          </a>
        </div>,
        {
          duration: 5000,
        }
      );
    }

    return toast.error(message, {
      duration: 5000,
    });
  },

  dismiss: () => {
    toast.dismiss('tx-pending');
    toast.dismiss('tx-confirming');
  },
};

export { toast };
