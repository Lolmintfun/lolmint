import { Injectable } from '@angular/core';
import { environment } from '../../environments/environment';
import { bxToken, ercToken } from './contracts/development-contract';
import { parseEther } from 'viem';
import { readContract, writeContract } from '@wagmi/core';
import { wagmiConfig } from '../config/wagmi.config';

@Injectable({
  providedIn: 'root'
})
export class ContractService {

  constructor() { }

  /**
   * @description
   * Creates a new coin on the blockchain
   * @param walletAddress The address of the wallet that will own the coin
   * @param tokenName The name of the token
   * @param tokenSymbol The symbol for the token
   * @returns A Promise that resolves to the newly created coin
   */
  async createCoin(walletAddress: string,tokenName: string, tokenSymbol: string, ipfsHash: string,creationFee: any): Promise<{ hash: `0x${string}`}> {
    console.log('Creating coin...',walletAddress,tokenName,tokenSymbol,ipfsHash);
    const coin = await writeContract(wagmiConfig,{
      address: environment.CONTRACT_ADDRESS as any,
      abi:bxToken,
      functionName: 'createToken',
      args: [tokenName, tokenSymbol, ipfsHash],
      value: parseEther(creationFee.toString()), // Convert creation fee to wei
      account: walletAddress as any,
      });
      return { hash: coin };
  }

  /**
   * @description
   * Fetches the IPFS hash for the given token address
   * @param tokenAddress The address of the token for which to fetch the IPFS hash
   * @returns A Promise that resolves to the IPFS hash for the given token
   */
  async getTokenDetails(tokenAddress: any) {
    const token = await readContract(wagmiConfig,{
      address:  environment.CONTRACT_ADDRESS as any,
      abi:bxToken,
      functionName:'getIPFSHash',
      args:[tokenAddress]
      });
      return token;
  }


  /**
   * @description
   * Fetches the initial price for the given token
   * @returns A Promise that resolves to the initial price for the given token
   */
  async getTokenInitialPrice(){
    const initialPrice = await readContract(wagmiConfig,{
      address:  environment.CONTRACT_ADDRESS as any,
      abi:bxToken,
      functionName:'initialPrice'
      });
      return  initialPrice;
  }

  /**
   * @description
   * Fetches the current price for the given token
   * @param tokenAddress The address of the token for which to fetch the price
   * @returns A Promise that resolves to the current price for the given token
   */
  async getTokenPrice(tokenAddress:any){
    const price = await readContract(wagmiConfig,{
      address: tokenAddress as any,
      abi:ercToken,
      functionName:'getCurrentTokenPrice',
      args:[]
      });
      return  price;
  }

  /**
   * Token creation fee
   * @returns 
   */
  async creationFee() {
    const fee = await readContract(wagmiConfig,{
      address: environment.CONTRACT_ADDRESS as any,
      abi: bxToken,
      functionName: 'creationFee',
      args: []
    });
    return Number(fee)
  }

  /**
   * @description
   * Calculates the cost in native currency for the given amount of tokens
   * @param tokenAddress The address of the token for which to calculate the cost
   * @param tokenAmount The amount of tokens to calculate the cost for
   * @returns A Promise that resolves to the cost in native currency
   */
  async getNativePrice (tokenAddress: any,tokenAmount:any){
    console.log('checking native',tokenAddress,tokenAmount);
    const native = await readContract(wagmiConfig,{
      address : tokenAddress as any,
      abi: ercToken,
      functionName: 'calculateCost',
      args: [tokenAmount],
    })
    return native;
  }
  /**
   * @description
   * Buys a given amount of tokens from the contract
   * @param walletAddress The address of the wallet that is buying the tokens
   * @param buyTokens The amount of tokens to buy
   * @param _totalAmount The total amount of wei to spend
   * @returns A Promise that resolves when the transaction has been sent
   */
  async buyToken(tokenAddress: any, tokenAmount: any, buyValue: any, optionalBuy: boolean): Promise<any> {
    console.log('Buying token', tokenAmount, buyValue);
    const referral = localStorage.getItem('referralBy');

    if (!referral) {
      // Custom error with message
      throw new Error('Referral code not found');
    }

    try {
      const value = parseEther(buyValue.toString());
      const buy = await writeContract(wagmiConfig, {
        address: tokenAddress,
        abi: ercToken,
        functionName: 'buyTokens',
        args: [tokenAmount, referral, optionalBuy],
        value: value
      });
      return buy;
    } catch (error) {
      console.error('Buy token error:', error);
      throw error;  // Rethrow to be caught in the component
    }
  }

// This is the Old method for only reference purposes

  // async sendTransaction(tokenAbi: any, toAddress: any, value?: any) {
  //     const config = await prepareSendTransaction({
  //       to: toAddress,
  //       data: tokenAbi,
  //       value: value
  //     });

  //     return new Promise(async (resolve, reject) => {
  //       await sendTransaction(config)
  //         .then(async (receipt: any) => {
  //           await waitForTransaction({ hash: receipt.hash })
  //             .then((response: any) => {
  //               resolve({ status: true, data: response });
  //             })
  //             .catch((error: any) => {
  //               reject({ status: false, data: error });
  //             });
  //         })
  //         .catch((error: any) => {
  //           reject({ status: false, data: error });
  //         });
  //     });
  // }

  // This is the Old method for only reference purposes
  // async sendTransaction(tokenAbi: any, toAddress: any, value?: bigint) {
  //   const hash = await walletClient.sendTransaction({
  //     to: toAddress,
  //     data: tokenAbi,
  //     value,
  //     account: (await walletClient.getAddresses())[0]
  //   });
  //   return await waitForTransactionReceipt(wagmiConfig,{ hash });
  // }


  /**
   * Calculates the refund amount for a given amount of tokens to sell
   * @param tokenAddress The address of the token contract to interact with
   * @param totalSellAmount The total amount of tokens to sell
   * @returns A Promise that resolves with the refund amount
   */
  async refundCalculate(tokenAddress: any,totalSellAmount: any) {
    const refound = await readContract(wagmiConfig,{
      address: tokenAddress as any,
      abi:ercToken,
      functionName:'calculateRefund',
      args: [totalSellAmount]
      });
      return refound;
  }
  
  async getMaxSupply(tokenAddress: any) {
    const supply = await readContract(wagmiConfig, {
      address: tokenAddress as any,
      abi: ercToken,
      functionName: 'MAX_SUPPLY',
      args: []
    });
    return supply;
  }

  /**
   * @description
   * Sells a given amount of tokens to the contract
   * @param walletAddress The address of the wallet that is selling the tokens
   * @param _totalAmount The amount of tokens to sell
   * @returns A Promise that resolves when the transaction has been sent
   */
  async sellToken(walletAddress: any,tokenAddress: any,totalSellAmount: any): Promise<any> {
     console.log('Buying token', tokenAddress, totalSellAmount);
    const referral = localStorage.getItem('referralBy');

    if (!referral) {
      // Custom error with message
      throw new Error('Referral code not found');
    }
     try {
    const sell = await writeContract(wagmiConfig,{
      address: tokenAddress as any,
      abi: ercToken,
      functionName: 'sellTokens',
      account: walletAddress as any,
      args: [totalSellAmount,referral],
      });
      return sell;
    } catch (error) {
      console.error('Sell token error:', error);
      throw error;  // Rethrow to be caught in the component
    }
  }

  /**
   * @description
   * Calculates the cost of buying a given amount of tokens
   * @param walletAddres The address of the wallet that is buying the tokens
   * @param _totalAmount The amount of tokens to buy
   * @returns A Promise that resolves to the cost of buying the tokens
   */
  async calculateCost(walletAddres: string,_totalAmount: number) {
    const cost = await readContract(wagmiConfig,{
      address: walletAddres as any,
      abi:ercToken,
      functionName:'calculateCost',
      args: [_totalAmount]
      });
      return cost;
  }

/**
 * @description
 * Fetches all coins associated with the provided wallet address from the blockchain.
 * @param walletAddress The wallet address for which to fetch the associated coins
 * @returns A Promise that resolves to the list of coins for the given wallet address
 */
  async getAllCoins(walletAddress: any) {
    const coins = await readContract(wagmiConfig,{
      address: environment.CONTRACT_ADDRESS as any,
      abi:bxToken,
      functionName:'getTokens',
      args:[walletAddress]
      });
      return coins;
  }

  /**
   * @description
   * Retrieves the wallet address of the owner of the given token
   * @param tokenAddress The address of the token
   * @returns A Promise that resolves to the owner's wallet address
   */
  async getUserWaletAddress(tokenAddress:any){
    const userAddress = await readContract(wagmiConfig,{
      address: tokenAddress as any,
      abi:ercToken,
      functionName:'owner',
      args:[]
      });
      return userAddress;
  }

  /**
   * @description
   * Retrieves the balance of tokens for the given wallet address from the contract address.
   * @param walletAddress The wallet address for which to fetch the balance
   * @returns A Promise that resolves to the balance of tokens for the given wallet address in the particular contract adress
   */
  async getBalance(walletAddress: any,tokenAddress:any){
    const balance = await readContract(wagmiConfig,{
      address: tokenAddress as any,
      abi:ercToken,
      functionName:'balanceOf',
      account: walletAddress as any,
      args:[walletAddress]
      });
      return balance;
  }
  
  /**
   * Gets funding supply which is a default value
   * @param tokenAddress 
   * @returns  
   */
  async getFundingSupply(tokenAddress:any){
    const supply = await readContract(wagmiConfig,{
      address: tokenAddress as any,
      abi:ercToken,
      functionName:'FUNDING_SUPPLY',
      args:[]
      });
      return supply;
  }

  
  /**
   * Gets total supply which depends on the overall buy happened in the contract of the coin
   * @param tokenAddress 
   * @returns  
   */
  async getTotalSupply(tokenAddress:any){
    const supply = await readContract(wagmiConfig,{
      address: tokenAddress as any,
      abi:ercToken,
      functionName:'totalSupply',
      args:[]
      });
      return supply;
  }


/**
 * @description
 * Retrieves the token balance for a specific wallet address from the given token contract.
 * @param tokenAddress The address of the token contract.
 * @param walletAddress The wallet address for which to fetch the token balance.
 * @returns A Promise that resolves to the balance of tokens for the given wallet address.
 */

  async getTokenBalance(tokenAddress: any, walletAddress: any) {
    console.log('Fetching token balance for:', tokenAddress, 'and wallet:', walletAddress);
    const balance = await readContract(wagmiConfig, {
      address: tokenAddress as any,
      abi: ercToken,
      functionName: 'balanceOf',
      args: [walletAddress]
    });
    return balance;
  }

  /**
   * @description
   * Retrieves the decimals for a given token contract address
   * @param tokenAddress The address of the token contract
   * @returns A Promise that resolves to the decimals for the given token contract address
   */
  async getDecimals(tokenAddress: any) {
    console.log('Fetching decimals for token:', tokenAddress);
    const decimals = await readContract(wagmiConfig, {
      address: tokenAddress as any,
      abi: ercToken,
      functionName: 'decimals',
      args: []
    });
    return decimals;
  }


  /**
   * Get the cost of buying the token
   * @param tokenAddress 
   * @param amount 
   * @returns 
   */
  async purchaseToken(tokenAddress: any, amount: any) {
    console.log('Purchasing token:', tokenAddress, 'with amount:', amount);
    const value = await readContract(wagmiConfig, {
      address: tokenAddress as any,
      abi: ercToken,
      functionName: 'calculateCost',
      args: [amount]
    });
    return value;
  }


}

