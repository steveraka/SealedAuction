import "@rainbow-me/rainbowkit/styles.css";

import { getDefaultConfig, RainbowKitProvider, darkTheme } from "@rainbow-me/rainbowkit";
import { sepolia } from "wagmi/chains";
import { PropsWithChildren, useMemo } from "react";
import { WagmiProvider } from "wagmi";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const config = getDefaultConfig({
  appName: "Sealed Auction",
  projectId: "SEALED-AUCTION-DEMO",
  chains: [sepolia],
  ssr: false
});

const queryClient = new QueryClient();

export function Providers({ children }: PropsWithChildren) {
  const theme = useMemo(
    () =>
      darkTheme({
        borderRadius: "large",
        accentColor: "#a855f7",
        accentColorForeground: "white"
      }),
    []
  );

  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider modalSize="compact" theme={theme}>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}



