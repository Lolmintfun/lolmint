export interface TokenData {
    name?: string;
    description?: string;
    ticker?: string;
    telegram?: string;
    twitter?: string;
    imageCID?: string;
    timestamp?: string;
     currentPrice: any;
  }

export interface CoinDetails{
  totalBNBinUSDT: string;
  totalBNB: string;
  timestamp: string|undefined;
  tokenName: string;
  description: string;
  tokenTicker: string;
  tokenTelegram: string;
  tokenTwitter: string;
  tokenImage: string;
  createdAt: string;
  updatedAt: string;
  currentPrice: string;
  _id: string;
  token: string;
  tokenWalletAddress: string;
  marketCapital: number;
  marketCap: string;
  isVerified: boolean;
  userId: {
      _id: string;
      walletAddress: string;
      username: string;
      bio: string;
      profilePicture: string;
      likesReceived: number;
      mentionsReceived: number;
      followersCount: number;
  };
}

export interface userInfoData{
  username: string;
  walletAddress: string;
}

export interface TrendingToken {
  _id?: string;
  token: string; // Token wallet address
  tokenName: string;
  tokenWalletAddress: string;
  description: string;
  tokenTicker: string;
  reserveOne: number;
  reserveTwo: number;
  userId: {
    _id?: string;
    walletAddress: string;
    username: string;
    profilePicture: string;
  };
  tokenTelegram?: string | null;
  tokenTwitter?: string | null;
  tokenImage: string;
  tokenCreateTime: string;
  block_number: number;
  tokenBuyerCount: number;
  currentPrice: string;
  isListedOnDex: boolean;
  isCrowned: boolean;
  isAIEnabled: boolean;
  sharedPercentage: number;
  marketCap: string; // API returns as string
  isVerified: boolean;
  bondingCurvePercentage: number;
  createdAt: string;
  updatedAt?: string;
  tradingVolume: number;
  formattedDate?: string; // Added by component
}