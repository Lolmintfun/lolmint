export interface Token {
  isVerified: boolean;
  tokenImage: string;
  userId: { profilePicture: string; username: string; walletAddress: string };
  createdAt: string;
  formattedDate: string;
  tokenName: string;
  description: string;
  marketCap: number;
  tradingVolume: number;
  isListed: boolean;
  tokenWalletAddress: string
}