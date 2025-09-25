import { bscTestnet, Chain } from 'viem/chains';

export const environment = {
    production: false,
    API_BASE_URL: 'https://stageapi.lolmint.fun/api/v1/',
    PROVIDER: 'https://bnb-testnet.g.alchemy.com/v2/7bN-L9LKOykBAlIcAaw8U', // This is the testnet provider
    CONTRACT_ADDRESS: '0xbA380e4C878aCdFfa7D94ea9BB6FFf63297f7095',
    PROJECT_ID: '2c808d627f7265ea99efe2adfe18949c',
    SUPPORTED_NETWORK: [bscTestnet],
    CHAINS_ID:97,
    PINATA_KEY: '701f890b9aa19bc8969a', // client id
    PINATA_SECRET: 'a9da731d7a7e162152c0e534a29715b84293151907351aed7af3ee39fb8bc713', // client secret id
    PINATA_URL: 'https://api.pinata.cloud/pinning/pinFileToIPFS',
    PINATA_URL_JSON: 'https://api.pinata.cloud/pinning/pinJSONToIPFS',
    SOCKET_URL: 'https://stageapi.lolmint.fun',
    IPFS_BASE_URL: 'https://ipfs.io/ipfs/',
    POLYGON_URL: 'https://polygonscan.com/address/',
    HOLESKY_URL: 'https://holesky.etherscan.io/address/',
    TRANSACTION_HASH_URL: "https://testnet.bscscan.com/tx/",
    USD_PRICE_API :"https://api.etherscan.io/api?module=stats&action=ethprice&apikey=PSEN98VTXRV7RQAH69SUVVSU3ZGR4ZWZ63",
    PROJECT_BASE_URL : 'https://stageuser.lolmint.fun/',
    BSC_URL: 'https://testnet.bscscan.com/address/',
    TWITTER: 'https://x.com/lolmintfun',
    TIKTOK : 'https://www.tiktok.com/@lolmint.fun',
    TELEGRAM : 'https://t.me/lolmintfun',
    SYMBOL: 'BNB',
    TRADE_URL: 'https://stageapi.lolmint.fun/graph-data/',
    APP_NAME: 'LOLmint.fun',
    ZERO_ADDRESS: '0x0000000000000000000000000000000000000000',
    PANCAKE_URL: 'https://pancakeswap.finance/swap?inputCurrency=BNB&outputCurrency={tokenAddress}',
    MARKET_CAP_MAX: 30000



  };