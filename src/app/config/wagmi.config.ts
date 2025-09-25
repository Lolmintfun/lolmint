import { http, createConfig, createStorage } from '@wagmi/core';
import { bscTestnet } from '@wagmi/core/chains';
import { coinbaseWallet, injected, metaMask, walletConnect } from '@wagmi/connectors';
import { environment } from '../../environments/environment';

export const wagmiConfig = createConfig({
  chains: [bscTestnet],
  connectors: [
    metaMask(),
    coinbaseWallet({ appName: environment.APP_NAME }),
    injected(),
    walletConnect({ projectId: environment.PROJECT_ID }),
  ],
  storage: createStorage({ storage: window.localStorage }),
  transports: {
    [bscTestnet.id]: http(),
  },
});