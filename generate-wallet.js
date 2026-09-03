const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// Daftar jaringan EVM populer
const networks = {
  ethereum: { name: 'Ethereum Mainnet', chainId: 1 },
  bsc: { name: 'BNB Smart Chain', chainId: 56 },
  polygon: { name: 'Polygon', chainId: 137 },
  arbitrum: { name: 'Arbitrum One', chainId: 42161 },
  optimism: { name: 'Optimism', chainId: 10 },
  avalanche: { name: 'Avalanche C-Chain', chainId: 43114 },
  fantom: { name: 'Fantom Opera', chainId: 250 },
  base: { name: 'Base', chainId: 8453 },
  linea: { name: 'Linea', chainId: 59144 },
  scroll: { name: 'Scroll', chainId: 534352 },
  zksync: { name: 'zkSync Era', chainId: 324 },
  mantle: { name: 'Mantle', chainId: 5000 },
  celo: { name: 'Celo', chainId: 42220 },
  gnosis: { name: 'Gnosis Chain', chainId: 100 },
  moonbeam: { name: 'Moonbeam', chainId: 1284 },
  cronos: { name: 'Cronos', chainId: 25 },
  blast: { name: 'Blast', chainId: 81457 },
  mode: { name: 'Mode', chainId: 34443 }
};

// Fungsi untuk generate wallet baru
function generateWallet() {
  // Generate random mnemonic (12 kata)
  const wallet = ethers.Wallet.createRandom();
  
  return {
    address: wallet.address,
    privateKey: wallet.privateKey,
    mnemonic: wallet.mnemonic.phrase
  };
}

// Fungsi untuk menyimpan wallet ke file JSON
function saveWalletsToJSON(wallets, outputPath) {
  const jsonData = {
    generatedAt: new Date().toISOString(),
    totalWallets: wallets.length,
    supportedNetworks: Object.entries(networks).map(([key, network]) => ({
      name: network.name,
      chainId: network.chainId,
      rpc: network.rpc
    })),
    wallets: wallets.map((wallet, index) => ({
      index: index + 1,
      address: wallet.address,
      privateKey: wallet.privateKey,
      mnemonic: wallet.mnemonic
    })),
    security: {
      warning: "JANGAN PERNAH MEMBAGIKAN FILE INI ATAU ISI PRIVATE KEY/MNEMONIC ANDA!",
      note: "Simpan file ini di tempat yang aman dan terenkripsi",
      reminder: "Wallet yang sama dapat digunakan di semua jaringan EVM"
    }
  };
  
  fs.writeFileSync(outputPath, JSON.stringify(jsonData, null, 2));
  return outputPath;
}

// Fungsi utama
async function main() {
  console.log('\n' + '='.repeat(80));
  console.log('EVM WALLET GENERATOR');
  console.log('Generate wallet yang kompatibel dengan semua jaringan EVM');
  console.log('='.repeat(80) + '\n');
  
  // Tanyakan jumlah wallet yang ingin digenerate
  const readline = require('readline').createInterface({
    input: process.stdin,
    output: process.stdout
  });
  
  readline.question('Berapa banyak wallet yang ingin Anda generate? (default: 1): ', async (answer) => {
    const count = parseInt(answer) || 1;
    
    console.log(`\n🔄 Generating ${count} wallet(s)...\n`);
    
    const wallets = [];
    
    for (let i = 1; i <= count; i++) {
      const wallet = generateWallet();
      wallets.push(wallet);
      
      console.log(`✓ Wallet #${i} berhasil digenerate:`);
      console.log(`  Address: ${wallet.address}\n`);
    }
    
    // Simpan semua wallet ke 1 file JSON
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
    const jsonFileName = `wallets_${timestamp}.json`;
    const jsonPath = path.join(__dirname, jsonFileName);
    saveWalletsToJSON(wallets, jsonPath);
    
    console.log('='.repeat(80));
    console.log('✅ SELESAI!');
    console.log('='.repeat(80));
    console.log(`\n📁 Semua wallet disimpan dalam 1 file JSON:`);
    console.log(`   ${jsonPath}\n`);
    console.log(`📊 Total: ${count} wallet(s) digenerate\n`);
    console.log('Jaringan yang didukung:');
    Object.entries(networks).forEach(([key, network]) => {
      console.log(`  ✓ ${network.name} (Chain ID: ${network.chainId})`);
    });
    console.log('\n⚠️  PENTING: Simpan private key dan mnemonic Anda dengan aman!\n');
    
    readline.close();
  });
}

// Jalankan program
main().catch(console.error);
