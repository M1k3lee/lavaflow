/**
 * Deployment Service
 * Handles smart contract deployment with platform fee collection
 */

import { ethers } from 'ethers'
import { getChainConfig, calculatePlatformFee, formatGasCost } from './deployment-utils'
import { DeploymentConfig } from './contract-generator'

export interface DeploymentResult {
  contractAddress: string
  transactionHash: string
  gasUsed: bigint
  platformFee: bigint
  totalCost: bigint
}

export interface DeploymentEstimate {
  estimatedGas: bigint
  estimatedGasCost: bigint
  platformFee: bigint
  totalCost: bigint
  nativeSymbol: string
}

/**
 * Estimate deployment costs including platform fee
 */
export async function estimateDeployment(
  contractCode: string,
  chainId: string,
  signer: ethers.Signer
): Promise<DeploymentEstimate | null> {
  try {
    const chainConfig = getChainConfig(chainId)
    if (!chainConfig) {
      throw new Error(`Unsupported chain: ${chainId}`)
    }

    // Get gas price
    const provider = signer.provider
    if (!provider) throw new Error('Provider not available')

    const feeData = await provider.getFeeData()
    const gasPrice = feeData.gasPrice || BigInt(0)

    // Estimate gas for deployment
    // Note: In production, you'd compile the contract first
    // For now, we'll use a rough estimate
    const estimatedGas = BigInt(2000000) // Typical ERC-20 deployment uses ~1.5-2M gas
    
    const estimatedGasCost = estimatedGas * gasPrice
    const platformFee = calculatePlatformFee(estimatedGasCost, 2) // 2%
    const totalCost = estimatedGasCost + platformFee

    return {
      estimatedGas,
      estimatedGasCost,
      platformFee,
      totalCost,
      nativeSymbol: chainConfig.nativeCurrency.symbol,
    }
  } catch (error) {
    console.error('Error estimating deployment:', error)
    return null
  }
}

/**
 * Deploy contract and collect platform fee
 */
export async function deployContract(
  contractBytecode: string,
  contractAbi: any[],
  constructorArgs: any[],
  chainId: string,
  signer: ethers.Signer,
  platformFeeRecipient: string
): Promise<DeploymentResult> {
  try {
    const chainConfig = getChainConfig(chainId)
    if (!chainConfig) {
      throw new Error(`Unsupported chain: ${chainId}`)
    }

    // Create contract factory
    const factory = new ethers.ContractFactory(contractAbi, contractBytecode, signer)

    // Estimate gas before deployment
    const deploymentTx = await factory.getDeployTransaction(...constructorArgs)
    const provider = signer.provider
    if (!provider) throw new Error('Provider not available')

    const estimatedGas = await provider.estimateGas(deploymentTx)
    const feeData = await provider.getFeeData()
    const gasPrice = feeData.gasPrice || BigInt(0)
    const estimatedGasCost = estimatedGas * gasPrice
    const platformFee = calculatePlatformFee(estimatedGasCost, 2)

    // Deploy contract
    const contract = await factory.deploy(...constructorArgs, {
      gasLimit: estimatedGas + (estimatedGas / BigInt(10)), // Add 10% buffer
      gasPrice,
    })

    // Wait for deployment
    await contract.waitForDeployment()
    const contractAddress = await contract.getAddress()

    // Get actual gas used
    const receipt = await provider.getTransactionReceipt(contract.deploymentTransaction()?.hash!)
    const actualGasUsed = receipt?.gasUsed || estimatedGas
    const actualGasCost = actualGasUsed * gasPrice
    const actualPlatformFee = calculatePlatformFee(actualGasCost, 2)

    // Collect platform fee by sending native token
    // Note: In production, you might want to use a separate transaction or different mechanism
    if (actualPlatformFee > 0 && platformFeeRecipient && platformFeeRecipient !== ethers.ZeroAddress) {
      try {
        const feeTx = await signer.sendTransaction({
          to: platformFeeRecipient,
          value: actualPlatformFee,
          gasLimit: 21000, // Standard transfer gas
        })
        await feeTx.wait()
      } catch (feeError) {
        console.warn('Failed to send platform fee:', feeError)
        // Continue anyway - fee collection failure shouldn't block deployment
      }
    }

    return {
      contractAddress,
      transactionHash: contract.deploymentTransaction()?.hash || '',
      gasUsed: actualGasUsed,
      platformFee: actualPlatformFee,
      totalCost: actualGasCost + actualPlatformFee,
    }
  } catch (error: any) {
    console.error('Error deploying contract:', error)
    throw new Error(error.message || 'Failed to deploy contract')
  }
}

