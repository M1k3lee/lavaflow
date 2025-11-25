# 🎯 MFT (Multi-Fungible Token) Deployer - Advanced Documentation

## Table of Contents

1. [Introduction](#introduction)
2. [What are MFTs?](#what-are-mfts)
3. [Architecture Overview](#architecture-overview)
4. [Core Concepts](#core-concepts)
5. [Feature Deep Dives](#feature-deep-dives)
6. [Technical Implementation](#technical-implementation)
7. [Use Cases & Examples](#use-cases--examples)
8. [Best Practices](#best-practices)
9. [Security Considerations](#security-considerations)
10. [API Reference](#api-reference)

---

## Introduction

The MFT (Multi-Fungible Token) Deployer is an advanced smart contract deployment tool that enables the creation of semi-fungible tokens with unprecedented flexibility. Unlike traditional ERC-20 (fully fungible) or ERC-721 (non-fungible) tokens, MFTs combine the best of both worlds, allowing for:

- **Multi-class token systems** where tokens can belong to different classes with unique properties
- **Flexible fungibility** ranging from fully fungible to unique within the same contract
- **Advanced lifecycle management** including evolution, merging, splitting, and class conversion
- **Composability features** for wrapping, bundling, and cross-chain operations
- **Governance and staking** with class-specific configurations

---

## What are MFTs?

### Definition

Multi-Fungible Tokens (MFTs) are a hybrid token standard that allows tokens to exist in multiple classes, each with its own properties, while maintaining fungibility within each class. This creates a flexible system where:

- **Fully Fungible Class**: Tokens are identical and interchangeable (like ERC-20)
- **Semi-Fungible Class**: Tokens share common properties but may have unique attributes
- **Unique Class**: Each token is distinct (like ERC-721)

### Key Advantages

1. **Flexibility**: One contract can handle multiple token types
2. **Gas Efficiency**: Batch operations reduce transaction costs
3. **Scalability**: Add new classes without deploying new contracts
4. **Interoperability**: Compatible with existing DeFi protocols
5. **Composability**: Can wrap, bundle, and interact with other tokens

### Comparison with Other Standards

| Feature | ERC-20 | ERC-721 | ERC-1155 | MFT |
|---------|--------|---------|-----------|-----|
| Fungibility | Fully | Non | Semi | Variable |
| Multiple Classes | ❌ | ❌ | ✅ | ✅ |
| Class-Specific Properties | ❌ | ❌ | ❌ | ✅ |
| Token Evolution | ❌ | ❌ | ❌ | ✅ |
| Class Conversion | ❌ | ❌ | ❌ | ✅ |
| Batch Operations | Limited | Limited | ✅ | Advanced |
| Dynamic Metadata | ❌ | ❌ | Limited | ✅ |

---

## Architecture Overview

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────┐
│                    MFT Deployer UI                      │
│  (Configuration, Validation, Code Generation)           │
└────────────────────┬────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────┐
│              Smart Contract Template Engine            │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │   Core MFT   │  │  Lifecycle   │  │  Composability│ │
│  │   Contract   │  │   Manager    │  │   Layer      │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│  │  Governance  │  │   Staking    │  │  Metadata    │ │
│  │   Module     │  │   Module     │  │   Manager    │ │
│  └──────────────┘  └──────────────┘  └──────────────┘ │
└─────────────────────────────────────────────────────────┘
                      │
                      ▼
┌─────────────────────────────────────────────────────────┐
│              Deployed MFT Contract                     │
│  (On-chain: Ethereum, Polygon, BSC, etc.)              │
└─────────────────────────────────────────────────────────┘
```

### Contract Structure

The MFT contract is modular, consisting of:

1. **Core Contract**: Base token functionality
2. **Class Manager**: Handles token classes and their properties
3. **Lifecycle Manager**: Evolution, merging, splitting, conversion
4. **Batch Processor**: Efficient batch operations
5. **Metadata Manager**: Dynamic and template-based metadata
6. **Governance Module**: Voting and proposals
7. **Staking Module**: Reward distribution
8. **Composability Layer**: Wrapping, bundling, sets

---

## Core Concepts

### Token Classes

A **token class** is a grouping mechanism that defines a set of tokens with shared properties. Each class has:

- **Class ID**: Unique identifier
- **Name & Symbol**: Human-readable identifiers
- **Supply Cap**: Maximum tokens in this class
- **Fungibility Level**: Fully fungible, semi-fungible, or unique
- **Properties**: Class-specific metadata, permissions, royalties

#### Fungibility Levels

**1. Fully Fungible**
- Tokens are identical and interchangeable
- Example: 1000 "Common" tokens, all identical
- Use case: Standard currency-like tokens

**2. Semi-Fungible**
- Tokens share properties but may have variations
- Example: 100 "Premium" tokens with different serial numbers
- Use case: Collectibles with rarity tiers

**3. Unique**
- Each token is distinct
- Example: 10 "Legendary" tokens, each with unique attributes
- Use case: One-of-a-kind items

### Token Lifecycle

MFTs support advanced lifecycle management:

```
┌─────────┐
│  Mint   │
└────┬────┘
     │
     ▼
┌─────────┐     ┌──────────┐     ┌──────────┐
│  Active │ ──▶ │ Evolution │ ──▶ │ Upgraded │
└────┬────┘     └──────────┘     └──────────┘
     │
     ├───▶ ┌─────────┐ ──▶ ┌─────────┐
     │     │  Merge  │     │ Merged  │
     │     └─────────┘     └─────────┘
     │
     ├───▶ ┌─────────┐ ──▶ ┌─────────┐
     │     │  Split  │     │ Split   │
     │     └─────────┘     └─────────┘
     │
     ├───▶ ┌──────────────┐ ──▶ ┌──────────┐
     │     │ Class Convert │     │ Converted│
     │     └──────────────┘     └──────────┘
     │
     └───▶ ┌─────────┐
           │  Burn   │
           └─────────┘
```

---

## Feature Deep Dives

### 1. Token Evolution

**What it is**: Tokens can change their properties, metadata, or class over time based on conditions.

**How it works**:
```solidity
function evolveToken(uint256 tokenId, EvolutionRule rule) external {
    require(evolutionEnabled, "Evolution disabled");
    require(meetsEvolutionCriteria(tokenId, rule), "Criteria not met");
    
    Token memory token = tokens[tokenId];
    applyEvolution(token, rule);
    emit TokenEvolved(tokenId, token.classId, rule.newClassId);
}
```

**Use Cases**:
- **Gaming**: Characters level up, gaining new abilities
- **Loyalty Programs**: Points evolve into higher-tier rewards
- **DeFi**: Staking tokens evolve to earn higher yields

**Configuration**:
- Evolution criteria (time-based, event-based, condition-based)
- Target class or properties
- Evolution cost (if any)
- Reversibility

### 2. Token Merging

**What it is**: Multiple tokens can be combined into a single, more powerful token.

**How it works**:
```solidity
function mergeTokens(
    uint256[] memory tokenIds,
    uint256 targetClassId
) external returns (uint256 mergedTokenId) {
    require(mergingEnabled, "Merging disabled");
    require(tokenIds.length >= 2, "Need at least 2 tokens");
    
    // Validate merge rules
    validateMergeRules(tokenIds, targetClassId);
    
    // Create merged token
    mergedTokenId = mintToken(targetClassId, calculateMergedProperties(tokenIds));
    
    // Burn original tokens
    for (uint i = 0; i < tokenIds.length; i++) {
        _burn(tokenIds[i]);
    }
    
    emit TokensMerged(tokenIds, mergedTokenId);
    return mergedTokenId;
}
```

**Use Cases**:
- **Crafting Systems**: Combine materials to create items
- **Power-ups**: Merge multiple power-ups for enhanced effects
- **Tier Upgrades**: Combine lower-tier tokens for higher tiers

**Configuration**:
- Merge recipes (which tokens can merge)
- Result class and properties
- Merge cost
- Minimum/maximum tokens per merge

### 3. Token Splitting

**What it is**: A single token can be split into multiple tokens.

**How it works**:
```solidity
function splitToken(
    uint256 tokenId,
    uint256[] memory targetClasses,
    uint256[] memory amounts
) external returns (uint256[] memory newTokenIds) {
    require(splittingEnabled, "Splitting disabled");
    require(targetClasses.length == amounts.length, "Arrays mismatch");
    
    Token memory original = tokens[tokenId];
    validateSplitRules(original, targetClasses, amounts);
    
    // Mint new tokens
    newTokenIds = new uint256[](targetClasses.length);
    for (uint i = 0; i < targetClasses.length; i++) {
        newTokenIds[i] = mintToken(targetClasses[i], calculateSplitProperties(original, amounts[i]));
    }
    
    // Burn original
    _burn(tokenId);
    
    emit TokenSplit(tokenId, newTokenIds);
    return newTokenIds;
}
```

**Use Cases**:
- **Fractionalization**: Split high-value tokens into shares
- **Resource Extraction**: Break down composite items
- **Refunds**: Split tokens back to original components

### 4. Class Conversion

**What it is**: Tokens can be converted from one class to another.

**How it works**:
```solidity
function convertClass(
    uint256 tokenId,
    uint256 newClassId
) external {
    require(classConversionEnabled, "Conversion disabled");
    require(isValidConversion(tokens[tokenId].classId, newClassId), "Invalid conversion");
    
    Token storage token = tokens[tokenId];
    uint256 oldClassId = token.classId;
    
    // Apply conversion rules
    applyConversionRules(token, newClassId);
    token.classId = newClassId;
    
    emit ClassConverted(tokenId, oldClassId, newClassId);
}
```

**Use Cases**:
- **Tier Progression**: Bronze → Silver → Gold
- **Status Changes**: Active → Staked → Locked
- **Type Transformations**: Material → Product → Service

**Configuration**:
- Conversion paths (which classes can convert to which)
- Conversion costs
- Property transformations
- One-way vs. reversible conversions

### 5. Advanced Batch Operations

**What it is**: Process multiple tokens across multiple classes in a single transaction.

**How it works**:
```solidity
function batchProcess(
    BatchOperation[] memory operations
) external {
    require(batchEnabled, "Batch operations disabled");
    require(operations.length <= maxBatchSize, "Batch too large");
    
    for (uint i = 0; i < operations.length; i++) {
        BatchOperation memory op = operations[i];
        
        if (op.operationType == OperationType.Mint) {
            batchMint(op.tokenIds, op.classIds, op.amounts);
        } else if (op.operationType == OperationType.Transfer) {
            batchTransfer(op.tokenIds, op.from, op.to);
        } else if (op.operationType == OperationType.Evolve) {
            batchEvolve(op.tokenIds, op.evolutionRules);
        }
        // ... more operations
    }
    
    emit BatchProcessed(operations);
}
```

**Types of Batch Operations**:

1. **Cross-Class Batch**: Process tokens from different classes
   ```solidity
   // Mint 100 Common, 50 Premium, 10 Legendary in one transaction
   batchMint([100, 50, 10], [commonClassId, premiumClassId, legendaryClassId]);
   ```

2. **Conditional Batch**: Execute based on conditions
   ```solidity
   // Only evolve tokens that meet criteria
   conditionalEvolve(tokenIds, evolutionCriteria);
   ```

3. **Batch Metadata Update**: Update metadata for multiple tokens
   ```solidity
   // Update metadata for all tokens in a class
   batchUpdateMetadata(classId, newMetadataURI);
   ```

**Gas Optimization**:
- Single transaction instead of multiple
- Reduced storage operations
- Optimized loops and state updates

### 6. Dynamic Metadata

**What it is**: Metadata that changes based on on-chain or off-chain conditions.

**How it works**:
```solidity
function getTokenURI(uint256 tokenId) public view returns (string memory) {
    Token memory token = tokens[tokenId];
    
    if (dynamicMetadataEnabled) {
        // Calculate dynamic metadata based on current state
        return generateDynamicMetadata(token);
    } else {
        // Return static metadata
        return string(abi.encodePacked(baseURI, tokenId.toString()));
    }
}

function generateDynamicMetadata(Token memory token) internal view returns (string memory) {
    // On-chain data
    uint256 stakingRewards = getStakingRewards(tokenId);
    uint256 governanceVotes = getVoteCount(tokenId);
    
    // Off-chain data (via oracle)
    uint256 externalData = fetchExternalData(tokenId);
    
    // Generate JSON metadata
    return buildMetadataJSON(token, stakingRewards, governanceVotes, externalData);
}
```

**Metadata Sources**:
- **On-chain**: Staking status, governance participation, ownership history
- **Off-chain**: External APIs, IPFS, oracles
- **Hybrid**: Combination of on-chain and off-chain data

**Metadata Templates**:
```json
{
  "template": "gaming_character",
  "properties": {
    "name": "{class_name} #{token_id}",
    "level": "{staking_level}",
    "power": "{governance_power}",
    "image": "{base_uri}/{class_id}/{token_id}.png"
  }
}
```

### 7. Class-Based Staking

**What it is**: Different staking rewards and mechanisms for different token classes.

**How it works**:
```solidity
struct StakingPool {
    uint256 classId;
    uint256 apy; // Annual percentage yield
    uint256 lockPeriod; // Minimum lock period
    uint256 totalStaked;
    mapping(address => StakingPosition) positions;
}

function stake(uint256 tokenId, uint256 poolId) external {
    require(tokens[tokenId].classId == stakingPools[poolId].classId, "Class mismatch");
    
    StakingPool storage pool = stakingPools[poolId];
    StakingPosition storage position = pool.positions[msg.sender];
    
    // Transfer token to contract
    _transfer(msg.sender, address(this), tokenId);
    
    // Record staking position
    position.tokenId = tokenId;
    position.stakeTime = block.timestamp;
    position.poolId = poolId;
    
    pool.totalStaked++;
    emit Staked(msg.sender, tokenId, poolId);
}

function calculateRewards(address staker, uint256 poolId) public view returns (uint256) {
    StakingPosition memory position = stakingPools[poolId].positions[staker];
    uint256 stakingDuration = block.timestamp - position.stakeTime;
    uint256 apy = stakingPools[poolId].apy;
    
    // Calculate rewards based on class-specific APY
    return (position.amount * apy * stakingDuration) / (365 days * 100);
}
```

**Reward Distribution Methods**:

1. **Equal**: All stakers receive the same rewards
2. **Weighted**: Rewards proportional to amount staked
3. **Class-Based**: Different APY for different classes

**Example**:
- Common Class: 5% APY
- Premium Class: 10% APY
- Legendary Class: 20% APY

### 8. Governance with Class-Based Voting

**What it is**: Governance system where different token classes have different voting weights.

**How it works**:
```solidity
struct Proposal {
    uint256 id;
    string description;
    uint256 classId; // null if global, specific classId if class-specific
    uint256 startTime;
    uint256 endTime;
    uint256 forVotes;
    uint256 againstVotes;
    bool executed;
}

function vote(uint256 proposalId, bool support) external {
    Proposal storage proposal = proposals[proposalId];
    require(block.timestamp >= proposal.startTime, "Not started");
    require(block.timestamp <= proposal.endTime, "Ended");
    
    uint256 votingPower = calculateVotingPower(msg.sender, proposal.classId);
    require(votingPower > 0, "No voting power");
    
    if (support) {
        proposal.forVotes += votingPower;
    } else {
        proposal.againstVotes += votingPower;
    }
    
    emit Voted(msg.sender, proposalId, support, votingPower);
}

function calculateVotingPower(address voter, uint256 classId) internal view returns (uint256) {
    uint256 totalPower = 0;
    
    if (classId == 0) {
        // Global proposal - count all tokens
        for (uint i = 0; i < classes.length; i++) {
            totalPower += balanceOf(voter, classes[i].id) * classes[i].votingWeight;
        }
    } else {
        // Class-specific proposal - only count tokens from that class
        totalPower = balanceOf(voter, classId) * classes[classId].votingWeight;
    }
    
    return totalPower;
}
```

**Voting Weight Examples**:
- Common Class: 1 vote per token
- Premium Class: 5 votes per token
- Legendary Class: 20 votes per token

### 9. Composability Features

#### Token Wrapping

**What it is**: Wrap MFT tokens into standard formats (ERC-20, ERC-721) for compatibility.

**How it works**:
```solidity
function wrapToERC20(uint256 tokenId) external returns (address wrappedToken) {
    require(tokenWrappingEnabled, "Wrapping disabled");
    
    // Create ERC-20 wrapper contract
    wrappedToken = address(new ERC20Wrapper(tokenId, this));
    
    // Lock MFT token
    _transfer(msg.sender, address(this), tokenId);
    lockedTokens[tokenId] = wrappedToken;
    
    emit TokenWrapped(tokenId, wrappedToken);
    return wrappedToken;
}

function unwrapFromERC20(address wrappedToken) external {
    uint256 tokenId = ERC20Wrapper(wrappedToken).tokenId();
    require(lockedTokens[tokenId] == wrappedToken, "Invalid wrapper");
    
    // Burn wrapper tokens
    ERC20Wrapper(wrappedToken).burnFrom(msg.sender, totalSupply);
    
    // Unlock MFT token
    _transfer(address(this), msg.sender, tokenId);
    delete lockedTokens[tokenId];
    
    emit TokenUnwrapped(tokenId, wrappedToken);
}
```

#### Token Bundling

**What it is**: Bundle multiple tokens into a single composite token.

**How it works**:
```solidity
function createBundle(
    uint256[] memory tokenIds,
    string memory bundleMetadata
) external returns (uint256 bundleId) {
    require(tokenBundlingEnabled, "Bundling disabled");
    
    // Create bundle token
    bundleId = mintToken(bundleClassId, bundleMetadata);
    
    // Lock component tokens
    for (uint i = 0; i < tokenIds.length; i++) {
        _transfer(msg.sender, address(this), tokenIds[i]);
        bundleComponents[bundleId].push(tokenIds[i]);
    }
    
    emit BundleCreated(bundleId, tokenIds);
    return bundleId;
}

function unbundle(uint256 bundleId) external {
    require(ownerOf(bundleId) == msg.sender, "Not owner");
    
    uint256[] memory components = bundleComponents[bundleId];
    
    // Unlock component tokens
    for (uint i = 0; i < components.length; i++) {
        _transfer(address(this), msg.sender, components[i]);
    }
    
    // Burn bundle
    _burn(bundleId);
    delete bundleComponents[bundleId];
    
    emit BundleUnbundled(bundleId, components);
}
```

#### Token Sets

**What it is**: Define collections of tokens that unlock special features.

**How it works**:
```solidity
struct TokenSet {
    string name;
    uint256[] requiredClassIds;
    uint256[] requiredAmounts;
    string bonusFeature;
}

function checkSetCompletion(address owner, uint256 setId) public view returns (bool) {
    TokenSet memory set = tokenSets[setId];
    
    for (uint i = 0; i < set.requiredClassIds.length; i++) {
        if (balanceOf(owner, set.requiredClassIds[i]) < set.requiredAmounts[i]) {
            return false;
        }
    }
    
    return true;
}

function activateSetBonus(uint256 setId) external {
    require(checkSetCompletion(msg.sender, setId), "Set incomplete");
    require(!activatedSets[msg.sender][setId], "Already activated");
    
    activatedSets[msg.sender][setId] = true;
    applyBonusFeature(msg.sender, tokenSets[setId].bonusFeature);
    
    emit SetBonusActivated(msg.sender, setId);
}
```

### 10. Advanced Metadata Management

#### Per-Token Metadata Override

**What it is**: Individual tokens can override class-level metadata.

**How it works**:
```solidity
mapping(uint256 => string) private tokenMetadataOverride;

function setTokenMetadata(uint256 tokenId, string memory metadataURI) external {
    require(perTokenMetadataEnabled, "Per-token metadata disabled");
    require(ownerOf(tokenId) == msg.sender || hasRole(METADATA_ROLE, msg.sender), "Not authorized");
    
    tokenMetadataOverride[tokenId] = metadataURI;
    emit TokenMetadataUpdated(tokenId, metadataURI);
}

function getTokenURI(uint256 tokenId) public view returns (string memory) {
    // Check for per-token override
    if (bytes(tokenMetadataOverride[tokenId]).length > 0) {
        return tokenMetadataOverride[tokenId];
    }
    
    // Fall back to class metadata
    Token memory token = tokens[tokenId];
    return classes[token.classId].metadataURI;
}
```

#### Metadata Templates

**What it is**: Pre-defined templates for consistent metadata structure.

**How it works**:
```solidity
struct MetadataTemplate {
    string name;
    string structure; // JSON schema
    mapping(string => string) defaultValues;
}

function applyTemplate(uint256 tokenId, uint256 templateId) external {
    MetadataTemplate memory template = templates[templateId];
    Token memory token = tokens[tokenId];
    
    // Generate metadata from template
    string memory metadata = generateFromTemplate(template, token);
    
    // Set metadata
    tokenMetadataOverride[tokenId] = metadata;
    emit TokenMetadataUpdated(tokenId, metadata);
}
```

---

## Technical Implementation

### Smart Contract Structure

```solidity
// Core MFT Contract
contract MFT is ERC1155, Ownable, ReentrancyGuard {
    // Class Management
    struct TokenClass {
        uint256 id;
        string name;
        string symbol;
        uint256 maxSupply;
        FungibilityLevel fungibility;
        uint256 royaltyPercent;
        bool stakingEnabled;
        ClassPermissions permissions;
    }
    
    // Token Management
    struct Token {
        uint256 id;
        uint256 classId;
        uint256 amount;
        address owner;
        uint256 mintTime;
        string metadataURI;
    }
    
    // Lifecycle
    struct EvolutionRule {
        uint256 fromClassId;
        uint256 toClassId;
        uint256 requiredAmount;
        uint256 cost;
        bool reversible;
    }
    
    // State Variables
    mapping(uint256 => TokenClass) public classes;
    mapping(uint256 => Token) public tokens;
    mapping(uint256 => EvolutionRule[]) public evolutionRules;
    mapping(uint256 => uint256) public classSupply;
    
    // Events
    event ClassCreated(uint256 indexed classId, string name);
    event TokenMinted(uint256 indexed tokenId, uint256 indexed classId, address to);
    event TokenEvolved(uint256 indexed tokenId, uint256 oldClassId, uint256 newClassId);
    event TokensMerged(uint256[] tokenIds, uint256 mergedTokenId);
    event TokenSplit(uint256 indexed tokenId, uint256[] newTokenIds);
    event ClassConverted(uint256 indexed tokenId, uint256 oldClassId, uint256 newClassId);
    
    // Core Functions
    function createClass(TokenClass memory class) external onlyOwner;
    function mint(uint256 classId, uint256 amount, address to) external;
    function evolveToken(uint256 tokenId, uint256 evolutionRuleId) external;
    function mergeTokens(uint256[] memory tokenIds, uint256 targetClassId) external;
    function splitToken(uint256 tokenId, uint256[] memory targetClasses, uint256[] memory amounts) external;
    function convertClass(uint256 tokenId, uint256 newClassId) external;
    
    // Batch Operations
    function batchMint(uint256[] memory classIds, uint256[] memory amounts, address to) external;
    function batchTransfer(uint256[] memory tokenIds, address from, address to) external;
    function batchEvolve(uint256[] memory tokenIds, uint256[] memory evolutionRuleIds) external;
    
    // Additional functions...
}
```

### Gas Optimization Strategies

1. **Batch Operations**: Process multiple tokens in one transaction
2. **Storage Packing**: Optimize struct layout to reduce storage slots
3. **Event Optimization**: Use indexed parameters efficiently
4. **Loop Optimization**: Minimize storage reads/writes in loops
5. **Lazy Evaluation**: Defer expensive operations when possible

### Security Patterns

1. **Reentrancy Guards**: Protect against reentrancy attacks
2. **Access Control**: Role-based permissions
3. **Input Validation**: Validate all user inputs
4. **Overflow Protection**: Use SafeMath or Solidity 0.8+
5. **Pausable**: Emergency stop mechanism

---

## Use Cases & Examples

### 1. Gaming Platform

**Scenario**: A blockchain game with multiple character types and evolution mechanics.

**Configuration**:
- **Classes**: Common Warrior, Rare Mage, Legendary Dragon
- **Evolution**: Characters level up through gameplay
- **Merging**: Combine items to create better equipment
- **Staking**: Stake characters to earn game tokens

**Implementation**:
```javascript
// Deploy MFT for game characters
const mftConfig = {
  name: "GameHeroes",
  symbol: "HERO",
  classes: [
    {
      name: "Common Warrior",
      fungibility: "fully-fungible",
      maxSupply: 10000,
      stakingEnabled: true,
      apy: 5
    },
    {
      name: "Rare Mage",
      fungibility: "semi-fungible",
      maxSupply: 1000,
      stakingEnabled: true,
      apy: 10
    },
    {
      name: "Legendary Dragon",
      fungibility: "unique",
      maxSupply: 10,
      stakingEnabled: true,
      apy: 20
    }
  ],
  evolutionEnabled: true,
  mergingEnabled: true,
  stakingEnabled: true
};
```

### 2. Loyalty Program

**Scenario**: A retail loyalty program with tier progression.

**Configuration**:
- **Classes**: Bronze, Silver, Gold, Platinum
- **Class Conversion**: Points convert to higher tiers
- **Staking**: Stake points to earn rewards
- **Governance**: Higher tiers get more voting power

**Implementation**:
```javascript
const loyaltyConfig = {
  name: "RetailRewards",
  symbol: "REWARD",
  classes: [
    { name: "Bronze", conversionPath: ["Silver"] },
    { name: "Silver", conversionPath: ["Gold"] },
    { name: "Gold", conversionPath: ["Platinum"] },
    { name: "Platinum", conversionPath: [] }
  ],
  classConversionEnabled: true,
  stakingEnabled: true,
  governanceEnabled: true,
  classBasedVoting: true
};
```

### 3. DeFi Yield Farming

**Scenario**: Yield farming tokens with different tiers and compounding.

**Configuration**:
- **Classes**: Basic, Premium, VIP
- **Staking**: Different APY per class
- **Evolution**: Staking evolves tokens to higher tiers
- **Governance**: Vote on protocol changes

**Implementation**:
```javascript
const defiConfig = {
  name: "YieldFarm",
  symbol: "YIELD",
  classes: [
    { name: "Basic", apy: 5, stakingEnabled: true },
    { name: "Premium", apy: 10, stakingEnabled: true },
    { name: "VIP", apy: 20, stakingEnabled: true }
  ],
  tokenEvolutionEnabled: true,
  stakingEnabled: true,
  classBasedStaking: true,
  governanceEnabled: true
};
```

### 4. NFT Collection with Utility

**Scenario**: An NFT collection where tokens can evolve and merge.

**Configuration**:
- **Classes**: Common, Rare, Epic, Legendary
- **Evolution**: Time-based or event-based evolution
- **Merging**: Combine 3 Common to create 1 Rare
- **Splitting**: Split Legendary back to components
- **Marketplace**: Class-specific marketplaces

**Implementation**:
```javascript
const nftConfig = {
  name: "EvolvingNFTs",
  symbol: "EVOLVE",
  classes: [
    { name: "Common", fungibility: "semi-fungible", maxSupply: 10000 },
    { name: "Rare", fungibility: "semi-fungible", maxSupply: 1000 },
    { name: "Epic", fungibility: "unique", maxSupply: 100 },
    { name: "Legendary", fungibility: "unique", maxSupply: 10 }
  ],
  tokenEvolutionEnabled: true,
  tokenMergingEnabled: true,
  tokenSplittingEnabled: true,
  marketplaceEnabled: true,
  classSpecificMarketplaces: true
};
```

---

## Best Practices

### 1. Class Design

- **Start Simple**: Begin with 2-3 classes, add more as needed
- **Clear Purpose**: Each class should have a distinct purpose
- **Balanced Supply**: Consider supply ratios between classes
- **Future-Proof**: Design classes with evolution in mind

### 2. Gas Optimization

- **Use Batch Operations**: Always prefer batch over individual operations
- **Optimize Loops**: Minimize storage operations in loops
- **Cache Values**: Store frequently accessed values in memory
- **Event Optimization**: Use indexed parameters for filtering

### 3. Security

- **Access Control**: Implement role-based access control
- **Input Validation**: Validate all inputs, especially arrays
- **Reentrancy Protection**: Use ReentrancyGuard for state-changing functions
- **Pausable**: Implement emergency pause mechanism

### 4. Metadata

- **IPFS Storage**: Store metadata on IPFS for decentralization
- **Template System**: Use templates for consistency
- **Dynamic Updates**: Plan for metadata updates
- **Fallback Values**: Provide fallback metadata if dynamic fetch fails

### 5. User Experience

- **Clear Documentation**: Document all features and use cases
- **Error Messages**: Provide clear, actionable error messages
- **Event Logging**: Emit comprehensive events for frontend integration
- **Testing**: Thoroughly test all features before deployment

---

## Security Considerations

### Common Vulnerabilities

1. **Reentrancy Attacks**
   - **Risk**: Functions called before state updates
   - **Mitigation**: Use ReentrancyGuard, checks-effects-interactions pattern

2. **Integer Overflow/Underflow**
   - **Risk**: Arithmetic operations exceed type limits
   - **Mitigation**: Use SafeMath or Solidity 0.8+ with built-in checks

3. **Access Control Issues**
   - **Risk**: Unauthorized access to privileged functions
   - **Mitigation**: Implement role-based access control, use OpenZeppelin's AccessControl

4. **Front-Running**
   - **Risk**: Transactions can be front-run
   - **Mitigation**: Use commit-reveal schemes, time delays

5. **Metadata Manipulation**
   - **Risk**: Malicious metadata injection
   - **Mitigation**: Validate metadata URIs, use IPFS, implement metadata freeze

### Security Checklist

- [ ] All external functions have access control
- [ ] Reentrancy guards on state-changing functions
- [ ] Input validation on all user inputs
- [ ] Overflow/underflow protection
- [ ] Emergency pause mechanism
- [ ] Comprehensive event logging
- [ ] Gas optimization without compromising security
- [ ] Third-party audit before mainnet deployment

---

## API Reference

### Core Functions

#### `createClass(TokenClass memory class)`
Creates a new token class.

**Parameters**:
- `class`: TokenClass struct with class properties

**Returns**: `uint256` - Class ID

**Events**: `ClassCreated(uint256 indexed classId, string name)`

#### `mint(uint256 classId, uint256 amount, address to)`
Mints new tokens of a specific class.

**Parameters**:
- `classId`: ID of the class to mint
- `amount`: Number of tokens to mint
- `to`: Address to receive tokens

**Returns**: `uint256[]` - Array of minted token IDs

**Events**: `TokenMinted(uint256 indexed tokenId, uint256 indexed classId, address to)`

#### `evolveToken(uint256 tokenId, uint256 evolutionRuleId)`
Evolves a token according to a specific rule.

**Parameters**:
- `tokenId`: ID of token to evolve
- `evolutionRuleId`: ID of evolution rule to apply

**Events**: `TokenEvolved(uint256 indexed tokenId, uint256 oldClassId, uint256 newClassId)`

#### `mergeTokens(uint256[] memory tokenIds, uint256 targetClassId)`
Merges multiple tokens into a single token.

**Parameters**:
- `tokenIds`: Array of token IDs to merge
- `targetClassId`: Class ID for the merged token

**Returns**: `uint256` - ID of merged token

**Events**: `TokensMerged(uint256[] tokenIds, uint256 mergedTokenId)`

#### `splitToken(uint256 tokenId, uint256[] memory targetClasses, uint256[] memory amounts)`
Splits a token into multiple tokens.

**Parameters**:
- `tokenId`: ID of token to split
- `targetClasses`: Array of target class IDs
- `amounts`: Array of amounts for each target class

**Returns**: `uint256[]` - Array of new token IDs

**Events**: `TokenSplit(uint256 indexed tokenId, uint256[] newTokenIds)`

### Batch Functions

#### `batchMint(uint256[] memory classIds, uint256[] memory amounts, address to)`
Mints tokens from multiple classes in one transaction.

**Parameters**:
- `classIds`: Array of class IDs
- `amounts`: Array of amounts (one per class)
- `to`: Address to receive tokens

**Returns**: `uint256[][]` - 2D array of minted token IDs per class

### Governance Functions

#### `createProposal(string memory description, uint256 classId, bytes memory callData)`
Creates a new governance proposal.

**Parameters**:
- `description`: Proposal description
- `classId`: Class ID (0 for global proposal)
- `callData`: Encoded function call data

**Returns**: `uint256` - Proposal ID

#### `vote(uint256 proposalId, bool support)`
Votes on a proposal.

**Parameters**:
- `proposalId`: ID of proposal
- `support`: true for yes, false for no

**Events**: `Voted(address indexed voter, uint256 indexed proposalId, bool support, uint256 votingPower)`

### Staking Functions

#### `stake(uint256 tokenId, uint256 poolId)`
Stakes a token in a staking pool.

**Parameters**:
- `tokenId`: ID of token to stake
- `poolId`: ID of staking pool

**Events**: `Staked(address indexed staker, uint256 indexed tokenId, uint256 indexed poolId)`

#### `unstake(uint256 tokenId)`
Unstakes a token from a staking pool.

**Parameters**:
- `tokenId`: ID of staked token

**Events**: `Unstaked(address indexed staker, uint256 indexed tokenId, uint256 rewards)`

#### `claimRewards(uint256 poolId)`
Claims staking rewards.

**Parameters**:
- `poolId`: ID of staking pool

**Returns**: `uint256` - Amount of rewards claimed

**Events**: `RewardsClaimed(address indexed staker, uint256 indexed poolId, uint256 amount)`

---

## Conclusion

The MFT Deployer provides a comprehensive solution for creating advanced token systems that go beyond traditional standards. With features like token evolution, class conversion, advanced batch operations, and composability, it enables innovative use cases in gaming, DeFi, loyalty programs, and more.

For questions, support, or contributions, please refer to the main project documentation or contact the development team.

---

**Last Updated**: 2024
**Version**: 1.0.0


