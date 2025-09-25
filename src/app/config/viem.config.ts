import { createPublicClient, createWalletClient, custom, http } from 'viem';
import { bscTestnet } from 'viem/chains';
import { environment } from '../../../../../environments/environment';

// ✅ Public client to read blockchain data
export const publicClient = createPublicClient({
  chain: bscTestnet,
  transport: http(environment.PROVIDER)
});

// ✅ Wallet client to sign transactions
export const walletClient = createWalletClient({
  chain: bscTestnet,
  transport: custom((window as any).ethereum) // must be injected (like MetaMask)
});

// ✅ Example: Get the connected wallet address
export async function getWalletAddress() {
  const accounts = await walletClient.getAddresses();
  return accounts[0];
}
