import { bscTestnet, Chain } from 'viem/chains';

export const environment = {
    production: false,
    API_BASE_URL: 'https://devapi.lolmint.fun/api/v1/',
    PROVIDER: 'https://lb.drpc.org/bsc-testnet/Aury-vST9EsFggFlz43hqjXBBlYLbD8R8LL5EklbR4ac',
    CONTRACT_ADDRESS: '0xE2653F6b5312E648cC480Bd871F07Ab16571b61d',
    PROJECT_ID: '2c808d627f7265ea99efe2adfe18949c',
    SUPPORTED_NETWORK: [bscTestnet],
    PINATA_KEY: '9f2bdd507bcb263fb732',
    CHAINS_ID:97,
    PINATA_SECRET: '0d61e2925ce6a1afff6ea7c9f9fe7a18b49a7ca371196698ef082b8ecfdfd785',
    PINATA_URL: 'https://api.pinata.cloud/pinning/pinFileToIPFS',
    PINATA_URL_JSON: 'https://api.pinata.cloud/pinning/pinJSONToIPFS',
    SOCKET_URL: 'https://devapi.lolmint.fun',
    IPFS_BASE_URL: 'https://ipfs.io/ipfs/',
    POLYGON_URL: 'https://polygonscan.com/address/',
    HOLESKY_URL: 'https://holesky.etherscan.io/address/',
    TRANSACTION_HASH_URL: "https://testnet.bscscan.com/tx/",
    USD_PRICE_API :"https://api.etherscan.io/api?module=stats&action=ethprice&apikey=PSEN98VTXRV7RQAH69SUVVSU3ZGR4ZWZ63",
    PROJECT_BASE_URL : 'https://devuser.lolmint.fun/',
    BSC_URL: 'https://testnet.bscscan.com/address/',
    TWITTER: 'https://x.com/lolmintfun',
    TIKTOK : 'https://www.tiktok.com/@lolmint.fun',
    TELEGRAM : 'https://t.me/lolmintfun',
    SYMBOL: 'BNB',
    TRADE_URL: 'https://devapi.lolmint.fun/graph-data/',
    APP_NAME: 'LOLmint.fun',
    ZERO_ADDRESS: '0x0000000000000000000000000000000000000000',
    PANCAKE_URL: 'https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency={tokenAddress}',
    MARKET_CAP_MAX: 30000
    
  };