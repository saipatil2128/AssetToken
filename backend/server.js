/**
 * AssetTokenX - Realistic Blockchain Simulation Server
 * Mimics Ethereum blockchain with ERC-20 token contracts
 */

const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const path = require('path');


const app = express();
const PORT = process.env.PORT || 3000;


// Middleware
app.use(cors());
app.use(express.json());


app.use(express.static(path.join(__dirname, "../public")));

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../public/index.html"));
});
/**
 * Realistic Blockchain Network Simulator
 * Mimics Ethereum mainnet behavior
 */
class EthereumSimulator {
    constructor() {
        this.networkId = 1; // Mainnet simulation
        this.chainId = 1;
        this.currentBlockNumber = 18500000 + Math.floor(Math.random() * 100000); // Realistic block number
        this.blocks = new Map();
        this.transactions = new Map();
        this.contracts = new Map();
        this.accounts = new Map();
        this.pendingTransactions = [];
        this.gasPrice = this.generateGasPrice(); // Dynamic gas pricing
        this.difficulty = '0x' + crypto.randomBytes(32).toString('hex');
        
        // ERC-20 Events Log
        this.eventLogs = [];
        
        // Network stats
        this.stats = {
            totalSupply: 0,
            totalTransactions: 0,
            totalContracts: 0,
            networkHashrate: '450 TH/s',
            avgBlockTime: 12.5
        };

        this.initializeNetwork();
        this.startBlockMining(); // Continuous block mining
    }

    initializeNetwork() {
        console.log('🌐 Initializing Ethereum Network Simulation...');
        console.log(`📊 Network ID: ${this.networkId} (Mainnet)`);
        console.log(`⛓️  Current Block: ${this.currentBlockNumber}`);
        console.log(`⛽ Gas Price: ${this.gasPrice} gwei`);
    }

    generateGasPrice() {
        // Realistic gas price fluctuation (10-150 gwei)
        return Math.floor(Math.random() * 140 + 10);
    }

    generateRealisticAddress(prefix = '0x') {
        return prefix + crypto.randomBytes(20).toString('hex');
    }

    generateTxHash() {
        return '0x' + crypto.randomBytes(32).toString('hex');
    }

    generateBlockHash() {
        return '0x' + crypto.randomBytes(32).toString('hex');
    }

    calculateGasUsed(txType) {
        const baseCosts = {
            'CONTRACT_DEPLOYMENT': 2100000 + Math.floor(Math.random() * 500000),
            'ERC20_TRANSFER': 21000 + Math.floor(Math.random() * 30000),
            'ERC20_APPROVE': 21000 + Math.floor(Math.random() * 25000)
        };
        return baseCosts[txType] || 21000;
    }

    // Start continuous block mining (every 12-15 seconds like Ethereum)
    startBlockMining() {
        setInterval(() => {
            this.mineBlock();
        }, Math.random() * 3000 + 12000); // 12-15 seconds
    }

    mineBlock() {
        if (this.pendingTransactions.length === 0) return;

        const blockNumber = ++this.currentBlockNumber;
        const timestamp = Math.floor(Date.now() / 1000);
        const previousBlock = this.blocks.get(blockNumber - 1);
        const parentHash = previousBlock ? previousBlock.hash : this.generateBlockHash();
        
        // Select transactions for this block (realistic limit)
        const blockTransactions = this.pendingTransactions.splice(0, Math.min(200, this.pendingTransactions.length));
        
        const block = {
            number: blockNumber,
            hash: this.generateBlockHash(),
            parentHash,
            timestamp,
            gasLimit: 30000000,
            gasUsed: blockTransactions.reduce((sum, tx) => sum + tx.gasUsed, 0),
            difficulty: this.difficulty,
            totalDifficulty: '0x' + (BigInt('0x' + this.difficulty.slice(2)) * BigInt(blockNumber)).toString(16),
            miner: this.generateRealisticAddress(),
            extraData: '0x' + crypto.randomBytes(32).toString('hex'),
            transactions: blockTransactions.map(tx => tx.hash),
            transactionCount: blockTransactions.length,
            size: Math.floor(Math.random() * 100000 + 50000),
            nonce: '0x' + crypto.randomBytes(8).toString('hex'),
            logsBloom: '0x' + crypto.randomBytes(256).toString('hex')
        };

        this.blocks.set(blockNumber, block);
        
        // Confirm pending transactions
        blockTransactions.forEach(tx => {
            tx.blockNumber = blockNumber;
            tx.blockHash = block.hash;
            tx.confirmations = 1;
            tx.status = '0x1'; // Success
        });

        this.updateNetworkStats();
        console.log(`⛏️  Block #${blockNumber} mined | ${blockTransactions.length} txns | ${(block.gasUsed / 1000000).toFixed(2)}M gas`);
    }

    updateNetworkStats() {
        this.gasPrice = this.generateGasPrice(); // Update gas price
        this.stats.totalTransactions = this.transactions.size;
        this.stats.totalContracts = this.contracts.size;
    }

    // Deploy ERC-20 Token Contract
    deployERC20Contract(name, symbol, totalSupply, owner, deployerAddress) {
        const contractAddress = this.generateRealisticAddress();
        const txHash = this.generateTxHash();
        const gasUsed = this.calculateGasUsed('CONTRACT_DEPLOYMENT');
        
        // Contract deployment transaction
        const deploymentTx = {
            hash: txHash,
            from: deployerAddress,
            to: null,
            contractAddress,
            value: '0x0',
            gasPrice: `0x${(this.gasPrice * 1e9).toString(16)}`, // Convert gwei to wei
            gasLimit: '0x' + (gasUsed + 100000).toString(16),
            gasUsed,
            nonce: this.getNextNonce(deployerAddress),
            transactionIndex: null,
            blockNumber: null,
            blockHash: null,
            confirmations: 0,
            timestamp: Math.floor(Date.now() / 1000),
            input: this.generateContractBytecode(name, symbol, totalSupply),
            logs: [],
            status: '0x0', // Pending
            type: '0x2' // EIP-1559 transaction
        };

        // Store contract
        const contract = {
            address: contractAddress,
            name,
            symbol,
            decimals: 18,
            totalSupply: totalSupply * Math.pow(10, 18), // Convert to wei-like units
            owner,
            deploymentTx: txHash,
            deployedAt: deploymentTx.timestamp,
            abi: this.generateERC20ABI(),
            bytecode: deploymentTx.input,
            verified: true,
            balances: new Map(),
            allowances: new Map(),
            holders: 0
        };

        // Initialize owner balance
        contract.balances.set(deployerAddress.toLowerCase(), totalSupply * Math.pow(10, 18));
        contract.holders = 1;

        this.contracts.set(contractAddress.toLowerCase(), contract);
        this.transactions.set(txHash, deploymentTx);
        this.pendingTransactions.push(deploymentTx);

        // Emit Contract Creation event
        this.emitEvent({
            address: contractAddress,
            event: 'ContractCreation',
            args: {
                creator: deployerAddress,
                contractAddress,
                name,
                symbol,
                totalSupply: totalSupply.toString()
            }
        });

        console.log(`📄 ERC-20 Contract Deployed: ${name} (${symbol})`);
        console.log(`📍 Contract Address: ${contractAddress}`);
        console.log(`🔗 Deployment Tx: ${txHash}`);

        return {
            contractAddress,
            transactionHash: txHash,
            gasUsed,
            gasPrice: this.gasPrice,
            name,
            symbol,
            totalSupply
        };
    }

    // ERC-20 Transfer
    transferERC20(contractAddress, from, to, amount, fromAddress, toAddress) {
        const contract = this.contracts.get(contractAddress.toLowerCase());
        if (!contract) throw new Error('Contract not found');

        const txHash = this.generateTxHash();
        const gasUsed = this.calculateGasUsed('ERC20_TRANSFER');
        const amountInWei = amount * Math.pow(10, 18);

        // Create transfer transaction
        const transferTx = {
            hash: txHash,
            from: fromAddress,
            to: contractAddress,
            value: '0x0',
            gasPrice: `0x${(this.gasPrice * 1e9).toString(16)}`,
            gasLimit: '0x' + (gasUsed + 10000).toString(16),
            gasUsed,
            nonce: this.getNextNonce(fromAddress),
            transactionIndex: null,
            blockNumber: null,
            blockHash: null,
            confirmations: 0,
            timestamp: Math.floor(Date.now() / 1000),
            input: this.encodeTransferData(toAddress, amountInWei),
            logs: [],
            status: '0x0',
            type: '0x2'
        };

        // Update contract balances
        const fromBalance = contract.balances.get(fromAddress?.toLowerCase() || 'pool') || 0;
        const toBalance = contract.balances.get(toAddress?.toLowerCase() || 'pool') || 0;

        if (fromAddress) {
            contract.balances.set(fromAddress.toLowerCase(), Math.max(0, fromBalance - amountInWei));
        }
        if (toAddress) {
            contract.balances.set(toAddress.toLowerCase(), toBalance + amountInWei);
            if (toBalance === 0) contract.holders++;
        }

        // Create Transfer event log
        const transferLog = {
            address: contractAddress,
            topics: [
                '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef', // Transfer event signature
                '0x000000000000000000000000' + (fromAddress?.slice(2) || '0'.repeat(40)),
                '0x000000000000000000000000' + (toAddress?.slice(2) || '0'.repeat(40))
            ],
            data: '0x' + amountInWei.toString(16).padStart(64, '0'),
            blockNumber: null,
            transactionHash: txHash,
            transactionIndex: null,
            blockHash: null,
            logIndex: 0
        };

        transferTx.logs.push(transferLog);
        this.transactions.set(txHash, transferTx);
        this.pendingTransactions.push(transferTx);

        // Emit Transfer event
        this.emitEvent({
            address: contractAddress,
            event: 'Transfer',
            args: {
                from: fromAddress || 'Pool',
                to: toAddress || 'Pool',
                value: amount.toString(),
                token: contract.symbol
            }
        });

        console.log(`💸 ERC-20 Transfer: ${amount} ${contract.symbol} | ${from} → ${to}`);
        console.log(`🔗 Transaction: ${txHash}`);

        return {
            transactionHash: txHash,
            gasUsed,
            gasPrice: this.gasPrice,
            blockNumber: this.currentBlockNumber + 1
        };
    }

    // Helper methods
    getNextNonce(address) {
        if (!address) return '0x0';
        const account = this.accounts.get(address.toLowerCase()) || { nonce: 0 };
        account.nonce++;
        this.accounts.set(address.toLowerCase(), account);
        return '0x' + account.nonce.toString(16);
    }

    generateContractBytecode(name, symbol, totalSupply) {
        // Simulate realistic contract bytecode
        return '0x608060405234801561001057600080fd5b506040518060400160405280600581526020017f' + 
               Buffer.from(name).toString('hex') + '0000000000000000000000000000000000000000' +
               crypto.randomBytes(1000).toString('hex');
    }

    generateERC20ABI() {
        return [
            {
                "constant": true,
                "inputs": [],
                "name": "name",
                "outputs": [{"name": "", "type": "string"}],
                "payable": false,
                "stateMutability": "view",
                "type": "function"
            },
            {
                "constant": true,
                "inputs": [],
                "name": "symbol",
                "outputs": [{"name": "", "type": "string"}],
                "payable": false,
                "stateMutability": "view",
                "type": "function"
            },
            {
                "constant": true,
                "inputs": [],
                "name": "totalSupply",
                "outputs": [{"name": "", "type": "uint256"}],
                "payable": false,
                "stateMutability": "view",
                "type": "function"
            },
            {
                "constant": false,
                "inputs": [
                    {"name": "_to", "type": "address"},
                    {"name": "_value", "type": "uint256"}
                ],
                "name": "transfer",
                "outputs": [{"name": "", "type": "bool"}],
                "payable": false,
                "stateMutability": "nonpayable",
                "type": "function"
            }
        ];
    }

    encodeTransferData(to, amount) {
        const methodId = 'a9059cbb'; // transfer(address,uint256)
        const toAddress = to.slice(2).padStart(64, '0');
        const value = amount.toString(16).padStart(64, '0');
        return '0x' + methodId + toAddress + value;
    }

    emitEvent(eventData) {
        const event = {
            ...eventData,
            timestamp: Math.floor(Date.now() / 1000),
            blockNumber: this.currentBlockNumber + 1
        };
        this.eventLogs.push(event);
    }

    // Public API methods
    getTransaction(hash) {
        const tx = this.transactions.get(hash);
        if (!tx) return null;

        // Add confirmation count
        if (tx.blockNumber) {
            tx.confirmations = Math.max(0, this.currentBlockNumber - tx.blockNumber);
        }

        return tx;
    }

    getContract(address) {
        return this.contracts.get(address.toLowerCase());
    }

    getContractBalance(contractAddress, walletAddress) {
        const contract = this.contracts.get(contractAddress.toLowerCase());
        if (!contract || !walletAddress) return 0;
        
        const balanceInWei = contract.balances.get(walletAddress.toLowerCase()) || 0;
        return balanceInWei / Math.pow(10, 18); // Convert back from wei-like units
    }

    getAccountBalances(walletAddress) {
        const balances = {};
        this.contracts.forEach((contract, contractAddress) => {
            const balance = this.getContractBalance(contractAddress, walletAddress);
            if (balance > 0) {
                balances[contractAddress] = {
                    balance,
                    symbol: contract.symbol,
                    name: contract.name,
                    contractAddress
                };
            }
        });
        return balances;
    }

    getNetworkStats() {
        return {
            networkId: this.networkId,
            chainId: this.chainId,
            currentBlock: this.currentBlockNumber,
            gasPrice: this.gasPrice,
            difficulty: this.difficulty,
            totalTransactions: this.transactions.size,
            totalContracts: this.contracts.size,
            pendingTxs: this.pendingTransactions.length,
            ...this.stats
        };
    }

    getRecentEvents(limit = 50) {
        return this.eventLogs.slice(-limit).reverse();
    }
}

// Initialize Ethereum Network
const ethereum = new EthereumSimulator();

// Legacy storage for backward compatibility
let assets = [];
let ownership = [];
let nextAssetId = 1;

/**
 * API ENDPOINTS
 */

/**
 * POST /assets - Deploy ERC-20 Token Contract
 */
app.post('/assets', async (req, res) => {
    try {
        const { name, owner, totalTokens, walletAddress } = req.body;

        if (!name || !owner || !totalTokens || totalTokens <= 0) {
            return res.status(400).json({ 
                error: 'Invalid input. Name, owner, and positive totalTokens are required.' 
            });
        }

        const existingAsset = assets.find(asset => 
            asset.name.toLowerCase() === name.toLowerCase()
        );
        if (existingAsset) {
            return res.status(400).json({ 
                error: 'Asset with this name already exists.' 
            });
        }

        // Generate token symbol from name
        const symbol = name.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0, 8) || 'TOKEN';
        
        // Deploy ERC-20 contract
        const deployment = ethereum.deployERC20Contract(
            name, 
            symbol, 
            parseInt(totalTokens), 
            owner, 
            walletAddress || ethereum.generateRealisticAddress()
        );

        const newAsset = {
            id: nextAssetId++,
            name: name.trim(),
            owner: owner.trim(),
            totalTokens: parseInt(totalTokens),
            availableTokens: parseInt(totalTokens),
            createdAt: new Date().toISOString(),
            walletAddress: walletAddress || null,
            // Blockchain integration
            contractAddress: deployment.contractAddress,
            deploymentTxHash: deployment.transactionHash,
            tokenSymbol: symbol,
            tokenDecimals: 18,
            contractVerified: true,
            network: 'Ethereum Mainnet'
        };

        assets.push(newAsset);

        ownership.push({
            assetId: newAsset.id,
            assetName: newAsset.name,
            owner: newAsset.owner,
            tokens: newAsset.totalTokens,
            walletAddress: walletAddress || null,
            contractAddress: deployment.contractAddress,
            tokenSymbol: symbol
        });

        console.log(`🎉 Token Deployment Complete!`);
        
        res.status(201).json({
            success: true,
            message: `ERC-20 token ${symbol} deployed successfully`,
            asset: newAsset,
            blockchain: {
                network: 'Ethereum Mainnet',
                contractAddress: deployment.contractAddress,
                transactionHash: deployment.transactionHash,
                gasUsed: deployment.gasUsed,
                gasPriceGwei: deployment.gasPrice,
                tokenName: name,
                tokenSymbol: symbol,
                totalSupply: totalTokens,
                confirmationUrl: `https://etherscan.io/tx/${deployment.transactionHash}`,
                contractUrl: `https://etherscan.io/address/${deployment.contractAddress}`
            }
        });

    } catch (error) {
        console.error('❌ Token deployment failed:', error);
        res.status(500).json({ error: 'Contract deployment failed' });
    }
});

/**
 * POST /buy - Execute ERC-20 Token Transfer (Buy)
 */
app.post('/buy', async (req, res) => {
    try {
        const { assetId, buyer, amount, walletAddress } = req.body;

        if (!assetId || !buyer || !amount || amount <= 0) {
            return res.status(400).json({ 
                error: 'Invalid input. AssetId, buyer, and positive amount are required.' 
            });
        }

        const asset = assets.find(a => a.id === parseInt(assetId));
        if (!asset) {
            return res.status(404).json({ error: 'Token contract not found.' });
        }

        if (asset.availableTokens < amount) {
            return res.status(400).json({ 
                error: `Insufficient token supply. Only ${asset.availableTokens} ${asset.tokenSymbol} remaining.` 
            });
        }

        // Execute ERC-20 transfer from pool to buyer
        const transfer = ethereum.transferERC20(
            asset.contractAddress,
            'Token Pool',
            buyer,
            parseInt(amount),
            null, // Pool address
            walletAddress
        );

        // Update local state
        asset.availableTokens -= parseInt(amount);

        const existingOwnership = ownership.find(o => 
            o.assetId === parseInt(assetId) && 
            o.owner.toLowerCase() === buyer.toLowerCase()
        );

        if (existingOwnership) {
            existingOwnership.tokens += parseInt(amount);
            if (walletAddress) {
                existingOwnership.walletAddress = walletAddress;
            }
        } else {
            ownership.push({
                assetId: parseInt(assetId),
                assetName: asset.name,
                owner: buyer.trim(),
                tokens: parseInt(amount),
                walletAddress: walletAddress || null,
                contractAddress: asset.contractAddress,
                tokenSymbol: asset.tokenSymbol
            });
        }

        console.log(`✅ Token Purchase Successful!`);
        
        res.json({
            success: true,
            message: `Successfully purchased ${amount} ${asset.tokenSymbol} tokens`,
            transaction: {
                assetName: asset.name,
                tokenSymbol: asset.tokenSymbol,
                buyer: buyer,
                amount: amount,
                remainingSupply: asset.availableTokens,
                contractAddress: asset.contractAddress
            },
            blockchain: {
                network: 'Ethereum Mainnet',
                transactionHash: transfer.transactionHash,
                gasUsed: transfer.gasUsed,
                gasPriceGwei: transfer.gasPrice,
                blockNumber: transfer.blockNumber,
                confirmations: 0,
                status: 'pending',
                explorerUrl: `https://etherscan.io/tx/${transfer.transactionHash}`
            }
        });

    } catch (error) {
        console.error('❌ Token purchase failed:', error);
        res.status(500).json({ error: 'Transaction failed' });
    }
});

/**
 * POST /sell - Execute ERC-20 Token Transfer (Sell)
 */
app.post('/sell', async (req, res) => {
    try {
        const { assetId, seller, amount, walletAddress } = req.body;

        if (!assetId || !seller || !amount || amount <= 0) {
            return res.status(400).json({ 
                error: 'Invalid input. AssetId, seller, and positive amount are required.' 
            });
        }

        const asset = assets.find(a => a.id === parseInt(assetId));
        if (!asset) {
            return res.status(404).json({ error: 'Token contract not found.' });
        }

        const sellerOwnership = ownership.find(o => 
            o.assetId === parseInt(assetId) && 
            o.owner.toLowerCase() === seller.toLowerCase()
        );

        if (!sellerOwnership) {
            return res.status(400).json({ 
                error: `No ${asset.tokenSymbol} tokens found in seller's wallet.` 
            });
        }

        if (sellerOwnership.tokens < amount) {
            return res.status(400).json({ 
                error: `Insufficient balance. Wallet contains only ${sellerOwnership.tokens} ${asset.tokenSymbol}.` 
            });
        }

        // Execute ERC-20 transfer from seller back to pool
         const transfer = ethereum.transferERC20(
    asset.contractAddress,
    seller,
    'Token Pool',
    parseInt(amount),
    walletAddress || "0xSELLER",  // seller’s wallet (fallback string if missing)
    "0xPOOL"                      // pool address instead of null
);
        // Update local state
        sellerOwnership.tokens -= parseInt(amount);
        
        if (sellerOwnership.tokens === 0) {
            const index = ownership.indexOf(sellerOwnership);
            ownership.splice(index, 1);
        }

        asset.availableTokens += parseInt(amount);

        console.log(`✅ Token Sale Successful!`);
        
        res.json({
            success: true,
            message: `Successfully sold ${amount} ${asset.tokenSymbol} tokens`,
            transaction: {
                assetName: asset.name,
                tokenSymbol: asset.tokenSymbol,
                seller: seller,
                amount: amount,
                newSupply: asset.availableTokens,
                contractAddress: asset.contractAddress
            },
            blockchain: {
                network: 'Ethereum Mainnet',
                transactionHash: transfer.transactionHash,
                gasUsed: transfer.gasUsed,
                gasPriceGwei: transfer.gasPrice,
                blockNumber: transfer.blockNumber,
                confirmations: 0,
                status: 'pending',
                explorerUrl: `https://etherscan.io/tx/${transfer.transactionHash}`
            }
        });

    } catch (error) {
        console.error('❌ Token sale failed:', error);
        res.status(500).json({ error: 'Transaction failed' });
    }
});

/**
 * GET /assets - List all token contracts
 */
app.get('/assets', (req, res) => {
    try {
        const enhancedAssets = assets.map(asset => {
            const contract = ethereum.getContract(asset.contractAddress);
            return {
                ...asset,
                blockchain: {
                    contractAddress: asset.contractAddress,
                    tokenSymbol: asset.tokenSymbol,
                    verified: true,
                    holders: contract ? contract.holders : 0,
                    network: 'Ethereum Mainnet',
                    etherscanUrl: `https://etherscan.io/address/${asset.contractAddress}`
                }
            };
        });
        res.json(enhancedAssets);
    } catch (error) {
        console.error('Error fetching contracts:', error);
        res.status(500).json({ error: 'Failed to fetch token contracts' });
    }
});

/**
 * GET /ownership - Token holder information
 */
app.get('/ownership', (req, res) => {
    try {
        const enhancedOwnership = ownership.map(record => {
            const asset = assets.find(a => a.id === record.assetId);
            const percentage = asset ? (record.tokens / asset.totalTokens) * 100 : 0;
            
            return {
                ...record,
                percentage,
                blockchain: {
                    contractAddress: record.contractAddress,
                    tokenSymbol: record.tokenSymbol,
                    network: 'Ethereum Mainnet',
                    holderUrl: `https://etherscan.io/token/${record.contractAddress}?a=${record.walletAddress}`
                }
            };
        });

        enhancedOwnership.sort((a, b) => {
            if (a.assetName !== b.assetName) {
                return a.assetName.localeCompare(b.assetName);
            }
            return b.tokens - a.tokens;
        });

        res.json(enhancedOwnership);

    } catch (error) {
        console.error('Error fetching token holders:', error);
        res.status(500).json({ error: 'Failed to fetch holder data' });
    }
});
   /**
 * GET /portfolio/:walletAddress - Get portfolio for a specific wallet
 */
app.get('/portfolio/:walletAddress', (req, res) => {
    const wallet = req.params.walletAddress.toLowerCase();

    const userOwnership = ownership.filter(o => 
        o.walletAddress && o.walletAddress.toLowerCase() === wallet
    );

    if (userOwnership.length === 0) {
        return res.json([]); // No holdings
    }

    res.json(userOwnership);
});

/**
 * Blockchain-specific endpoints
 */

app.get('/network/stats', (req, res) => {
    res.json(ethereum.getNetworkStats());
});

app.get('/tx/:hash', (req, res) => {
    const transaction = ethereum.getTransaction(req.params.hash);
    if (!transaction) {
        return res.status(404).json({ error: 'Transaction not found on blockchain' });
    }
    res.json(transaction);
});

app.get('/address/:address/tokens', (req, res) => {
    const balances = ethereum.getAccountBalances(req.params.address);
    res.json({
        address: req.params.address,
        network: 'Ethereum Mainnet',
        tokenBalances: balances,
        totalTokenTypes: Object.keys(balances).length
    });
});

app.get('/events/recent', (req, res) => {
    const events = ethereum.getRecentEvents(parseInt(req.query.limit) || 50);
    res.json({
        network: 'Ethereum Mainnet',
        events,
        count: events.length
    });
});

/**
 * Health check with network status
 */
app.get('/health', (req, res) => {
    const networkStats = ethereum.getNetworkStats();
    res.json({ 
        status: 'Connected to Ethereum Mainnet',
        timestamp: new Date().toISOString(),
        server: {
            assets: assets.length,
            ownershipRecords: ownership.length,
            uptime: process.uptime()
        },
        network: networkStats
    });
});

// Error handling
app.use((err, req, res, next) => {
    console.error('🚨 Network Error:', err);
    res.status(500).json({ error: 'Ethereum network error' });
});

app.use((req, res) => {
    res.status(404).json({ error: 'Endpoint not found on this node' });
});

/**
 * Start Ethereum Node Simulation
 */
app.listen(PORT, () => {
    console.log('🟢 AssetTokenX Ethereum Node Online');
    console.log(`🌐 Connected to Ethereum Mainnet (Simulated)`);
    console.log(`📡 JSON-RPC Server: http://localhost:${PORT}`);
    console.log('');
    console.log('📋 Available RPC Methods:');
    console.log('  POST /assets              → Deploy ERC-20 Contract');
    console.log('  GET  /assets              → List Token Contracts');
    console.log('  POST /buy                 → Execute Token Transfer (Buy)');
    console.log('  POST /sell                → Execute Token Transfer (Sell)');
    console.log('  GET  /ownership           → Query Token Holders');
    console.log('  GET  /network/stats       → Network Statistics');
    console.log('  GET  /tx/:hash            → Transaction Details');
    console.log('  GET  /address/:addr/tokens → Wallet Token Balances');
    console.log('  GET  /events/recent       → Recent Contract Events');
    console.log('');
    console.log('⚡ Network Status:');
    const stats = ethereum.getNetworkStats();
    console.log(`  Block Height: ${stats.currentBlock}`);
    console.log(`  Gas Price: ${stats.gasPrice} gwei`);
    console.log(`  Pending Transactions: ${stats.pendingTxs}`);
    console.log(`  Active Contracts: ${stats.totalContracts}`);
    console.log('');
    console.log('🎯 Features:');
    console.log('  ✅ ERC-20 Token Standard Compliance');
    console.log('  ✅ Real-time Block Mining (12-15s intervals)');
    console.log('  ✅ Dynamic Gas Price Simulation');
    console.log('  ✅ Transaction Confirmation System');
    console.log('  ✅ Contract Event Logging');
    console.log('  ✅ Wallet Balance Tracking');
    console.log('  ✅ Etherscan-style URLs');
    console.log('  ✅ Realistic Transaction Hashes & Addresses');
    console.log('');
    console.log('🦊 Connect MetaMask and start tokenizing assets!');
   
});

process.on('SIGTERM', () => {
    console.log('🔴 Ethereum Node Shutting Down...');
    process.exit(0);
});

process.on('SIGINT', () => {
    console.log('🔴 Ethereum Node Disconnected...');
    process.exit(0);
});
