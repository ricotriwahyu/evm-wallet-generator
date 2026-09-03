const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// Daftar jaringan EVM populer dengan RPC dan fallback
const networks = {
  ethereum: { 
    name: 'Ethereum Mainnet', 
    chainId: 1, 
    rpc: ['https://eth.llamarpc.com', 'https://rpc.ankr.com/eth', 'https://ethereum.publicnode.com'],
    symbol: 'ETH',
    decimals: 18
  },
  bsc: { 
    name: 'BNB Smart Chain', 
    chainId: 56, 
    rpc: ['https://bsc-dataseed.binance.org', 'https://bsc-dataseed1.defibit.io', 'https://rpc.ankr.com/bsc'],
    symbol: 'BNB',
    decimals: 18
  },
  polygon: { 
    name: 'Polygon', 
    chainId: 137, 
    rpc: ['https://polygon-rpc.com', 'https://rpc.ankr.com/polygon', 'https://polygon-bor-rpc.publicnode.com'],
    symbol: 'MATIC',
    decimals: 18
  },
  arbitrum: { 
    name: 'Arbitrum One', 
    chainId: 42161, 
    rpc: ['https://arb1.arbitrum.io/rpc', 'https://rpc.ankr.com/arbitrum', 'https://arbitrum-one.publicnode.com'],
    symbol: 'ETH',
    decimals: 18
  },
  optimism: { 
    name: 'Optimism', 
    chainId: 10, 
    rpc: ['https://mainnet.optimism.io', 'https://rpc.ankr.com/optimism', 'https://optimism.publicnode.com'],
    symbol: 'ETH',
    decimals: 18
  },
  avalanche: { 
    name: 'Avalanche C-Chain', 
    chainId: 43114, 
    rpc: ['https://api.avax.network/ext/bc/C/rpc', 'https://rpc.ankr.com/avalanche', 'https://avalanche-c-chain-rpc.publicnode.com'],
    symbol: 'AVAX',
    decimals: 18
  },
  fantom: { 
    name: 'Fantom Opera', 
    chainId: 250, 
    rpc: ['https://rpc.ftm.tools', 'https://rpc.ankr.com/fantom', 'https://fantom-rpc.publicnode.com'],
    symbol: 'FTM',
    decimals: 18
  },
  base: { 
    name: 'Base', 
    chainId: 8453, 
    rpc: ['https://mainnet.base.org', 'https://base.llamarpc.com', 'https://base-rpc.publicnode.com'],
    symbol: 'ETH',
    decimals: 18
  },
  linea: { 
    name: 'Linea', 
    chainId: 59144, 
    rpc: ['https://rpc.linea.build', 'https://linea.blockpi.network/v1/rpc/public'],
    symbol: 'ETH',
    decimals: 18
  },
  scroll: { 
    name: 'Scroll', 
    chainId: 534352, 
    rpc: ['https://rpc.scroll.io', 'https://scroll.blockpi.network/v1/rpc/public'],
    symbol: 'ETH',
    decimals: 18
  },
  zksync: { 
    name: 'zkSync Era', 
    chainId: 324, 
    rpc: ['https://mainnet.era.zksync.io', 'https://zksync.meowrpc.com'],
    symbol: 'ETH',
    decimals: 18
  },
  mantle: { 
    name: 'Mantle', 
    chainId: 5000, 
    rpc: ['https://rpc.mantle.xyz', 'https://mantle.publicnode.com'],
    symbol: 'MNT',
    decimals: 18
  },
  celo: { 
    name: 'Celo', 
    chainId: 42220, 
    rpc: ['https://forno.celo.org', 'https://rpc.ankr.com/celo'],
    symbol: 'CELO',
    decimals: 18
  },
  gnosis: { 
    name: 'Gnosis Chain', 
    chainId: 100, 
    rpc: ['https://rpc.ankr.com/gnosis', 'https://gnosis-rpc.publicnode.com', 'https://rpc.gnosischain.com'],
    symbol: 'xDAI',
    decimals: 18
  },
  moonbeam: { 
    name: 'Moonbeam', 
    chainId: 1284, 
    rpc: ['https://rpc.api.moonbeam.network', 'https://moonbeam.publicnode.com'],
    symbol: 'GLMR',
    decimals: 18
  },
  cronos: { 
    name: 'Cronos', 
    chainId: 25, 
    rpc: ['https://evm.cronos.org', 'https://cronos-rpc.publicnode.com'],
    symbol: 'CRO',
    decimals: 18
  },
  blast: { 
    name: 'Blast', 
    chainId: 81457, 
    rpc: ['https://rpc.blast.io', 'https://blast.blockpi.network/v1/rpc/public'],
    symbol: 'ETH',
    decimals: 18
  },
  mode: { 
    name: 'Mode', 
    chainId: 34443, 
    rpc: ['https://mainnet.mode.network', 'https://mode.drpc.org'],
    symbol: 'ETH',
    decimals: 18
  }
};

// Fungsi untuk get balance di satu network dengan retry dan fallback RPC
async function getBalanceOnNetwork(address, networkKey) {
  const network = networks[networkKey];
  const rpcList = Array.isArray(network.rpc) ? network.rpc : [network.rpc];
  
  for (let i = 0; i < rpcList.length; i++) {
    try {
      // Gunakan FetchRequest untuk bypass network detection
      const fetchReq = new ethers.FetchRequest(rpcList[i]);
      fetchReq.timeout = 5000; // 5 second timeout
      
      const provider = new ethers.JsonRpcProvider(fetchReq, network.chainId, {
        staticNetwork: ethers.Network.from(network.chainId)
      });
      
      // Set timeout untuk getBalance
      const balancePromise = provider.getBalance(address);
      const timeoutPromise = new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Request timeout')), 6000)
      );
      
      const balance = await Promise.race([balancePromise, timeoutPromise]);
      const balanceInEther = ethers.formatEther(balance);
      
      provider.destroy();
      
      return {
        network: network.name,
        symbol: network.symbol,
        balance: balanceInEther,
        balanceWei: balance.toString(),
        success: true,
        rpcUsed: rpcList[i]
      };
    } catch (error) {
      // Jika masih ada RPC fallback, coba lagi
      if (i < rpcList.length - 1) {
        continue;
      }
      
      // Jika semua RPC gagal
      return {
        network: network.name,
        symbol: network.symbol,
        balance: '0',
        balanceWei: '0',
        success: false,
        error: error.message || 'Connection failed'
      };
    }
  }
}

// Fungsi untuk check balance di semua network
async function checkAllBalances(address) {
  console.log(`\n🔍 Checking balances for: ${address}\n`);
  
  const results = [];
  let totalValue = 0;
  
  for (const [key, network] of Object.entries(networks)) {
    process.stdout.write(`⏳ Checking ${network.name}...`);
    
    const result = await getBalanceOnNetwork(address, key);
    results.push(result);
    
    if (result.success && parseFloat(result.balance) > 0) {
      console.log(`\r✓ ${network.name.padEnd(25)} ${result.balance} ${result.symbol}`);
      totalValue += parseFloat(result.balance);
    } else {
      console.log(`\r  ${network.name.padEnd(25)} 0 ${result.symbol}`);
    }
  }
  
  return results;
}

// Fungsi untuk load wallets dari JSON
function loadWallets() {
  const files = fs.readdirSync(__dirname)
    .filter(file => file.startsWith('wallets_') && file.endsWith('.json'))
    .sort()
    .reverse();
  
  if (files.length === 0) {
    console.log('❌ Tidak ada file wallet ditemukan!');
    console.log('   Silakan generate wallet terlebih dahulu dengan: npm start');
    return null;
  }
  
  const latestFile = files[0];
  console.log(`📁 Loading wallets from: ${latestFile}\n`);
  
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, latestFile), 'utf8'));
  return data.wallets;
}

// Fungsi untuk save hasil balance check ke JSON
function saveBalanceReport(walletAddress, balances, outputPath) {
  const report = {
    checkedAt: new Date().toISOString(),
    address: walletAddress,
    networks: balances.map(b => ({
      network: b.network,
      symbol: b.symbol,
      balance: b.balance,
      hasBalance: parseFloat(b.balance) > 0,
      error: b.error || null
    })),
    summary: {
      totalNetworks: balances.length,
      networksWithBalance: balances.filter(b => parseFloat(b.balance) > 0).length,
      networksChecked: balances.filter(b => b.success).length,
      networksFailed: balances.filter(b => !b.success).length
    }
  };
  
  fs.writeFileSync(outputPath, JSON.stringify(report, null, 2));
  return report;
}

// Fungsi utama
async function main() {
  console.log('\n' + '='.repeat(80));
  console.log('EVM WALLET BALANCE CHECKER');
  console.log('Check saldo wallet di semua jaringan EVM');
  console.log('='.repeat(80) + '\n');
  
  const wallets = loadWallets();
  if (!wallets) {
    process.exit(1);
  }
  
  console.log(`✓ Ditemukan ${wallets.length} wallet(s)\n`);
  
  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  // Tampilkan daftar wallet
  console.log('Pilih wallet untuk dicek:\n');
  wallets.forEach((wallet, index) => {
    console.log(`  ${index + 1}. ${wallet.address}`);
  });
  console.log(`  0. Check semua wallet\n`);
  
  readline.question('Masukkan pilihan (default: 1): ', async (answer) => {
    const choice = parseInt(answer) || 1;
    
    if (choice === 0) {
      // Check semua wallet
      console.log('\n🔄 Checking all wallets...\n');
      
      const allResults = [];
      
      for (let i = 0; i < wallets.length; i++) {
        console.log('='.repeat(80));
        console.log(`WALLET #${i + 1}`);
        console.log('='.repeat(80));
        
        const balances = await checkAllBalances(wallets[i].address);
        
        // Save individual report
        const reportPath = path.join(__dirname, `balance_wallet${i + 1}_${Date.now()}.json`);
        const report = saveBalanceReport(wallets[i].address, balances, reportPath);
        
        allResults.push({
          walletIndex: i + 1,
          address: wallets[i].address,
          summary: report.summary
        });
        
        console.log(`\n✓ Report saved: ${reportPath}\n`);
      }
      
      // Save summary
      const summaryPath = path.join(__dirname, `balance_summary_${Date.now()}.json`);
      fs.writeFileSync(summaryPath, JSON.stringify({
        checkedAt: new Date().toISOString(),
        totalWallets: wallets.length,
        wallets: allResults
      }, null, 2));
      
      console.log('='.repeat(80));
      console.log('✅ SELESAI!');
      console.log('='.repeat(80));
      console.log(`\n📊 Summary report: ${summaryPath}\n`);
      
    } else if (choice > 0 && choice <= wallets.length) {
      // Check 1 wallet
      const wallet = wallets[choice - 1];
      const balances = await checkAllBalances(wallet.address);
      
      // Save report
      const reportPath = path.join(__dirname, `balance_${wallet.address}_${Date.now()}.json`);
      const report = saveBalanceReport(wallet.address, balances, reportPath);
      
      console.log('\n' + '='.repeat(80));
      console.log('SUMMARY');
      console.log('='.repeat(80));
      console.log(`Networks with balance: ${report.summary.networksWithBalance}/${report.summary.totalNetworks}`);
      console.log(`Networks checked: ${report.summary.networksChecked}`);
      console.log(`Networks failed: ${report.summary.networksFailed}`);
      console.log(`\n📊 Full report saved: ${reportPath}\n`);
      
    } else {
      console.log('❌ Pilihan tidak valid!');
    }
    
    readline.close();
  });
}

// Jalankan program
main().catch(console.error);
