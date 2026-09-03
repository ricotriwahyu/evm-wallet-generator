# EVM Wallet Generator

Script untuk generate wallet EVM (0x) yang kompatibel dengan semua jaringan blockchain berbasis Ethereum.

## Fitur

- ✅ Generate wallet dengan address, private key, dan mnemonic phrase
- ✅ Kompatibel dengan semua jaringan EVM (Ethereum, BSC, Polygon, Arbitrum, dll)
- ✅ Menyimpan hasil dalam 1 file JSON terstruktur
- ✅ Dapat generate multiple wallets sekaligus
- ✅ Mendukung 18+ jaringan populer

## Jaringan yang Didukung

- Ethereum Mainnet
- BNB Smart Chain (BSC)
- Polygon
- Arbitrum One
- Optimism
- Avalanche C-Chain
- Fantom Opera
- Base
- Linea
- Scroll
- zkSync Era
- Mantle
- Celo
- Gnosis Chain
- Moonbeam
- Cronos
- Blast
- Mode

## Instalasi

1. Install dependencies:
```bash
npm install
```

## Cara Menggunakan

### Generate Wallet

1. Jalankan script:
```bash
npm start
```

2. Masukkan jumlah wallet yang ingin digenerate

3. Wallet akan disimpan dalam 1 file JSON: `wallets_[tanggal].json`

### Check Balance

1. Jalankan script:
```bash
npm run balance
```

2. Pilih wallet yang ingin dicek (atau pilih 0 untuk check semua wallet)

3. Hasil akan disimpan dalam file JSON dengan detail lengkap

## Format Output JSON

```json
{
  "generatedAt": "2026-08-31T05:42:59.658Z",
  "totalWallets": 5,
  "supportedNetworks": [
    {
      "name": "Ethereum Mainnet",
      "chainId": 1,
      "rpc": "https://eth.llamarpc.com"
    },
    ...
  ],
  "wallets": [
    {
      "index": 1,
      "address": "0x...",
      "privateKey": "0x...",
      "mnemonic": "word1 word2 word3 ..."
    },
    ...
  ],
  "security": {
    "warning": "JANGAN PERNAH MEMBAGIKAN FILE INI!",
    "note": "Simpan file ini di tempat yang aman dan terenkripsi",
    "reminder": "Wallet yang sama dapat digunakan di semua jaringan EVM"
  }
}
```

File JSON mudah untuk:
- Import ke aplikasi lain
- Parse dengan program
- Backup dan restore
- Integrasi dengan bot atau script lain

## ⚠️ Keamanan

**PENTING:**
- ❌ JANGAN PERNAH membagikan private key atau mnemonic phrase Anda
- ✅ Simpan file hasil generate di tempat yang aman
- ✅ Backup mnemonic phrase Anda
- ✅ Enkripsi file wallet jika perlu
- ✅ Hapus file setelah memindahkan ke tempat yang aman

## Catatan

- Satu wallet dapat digunakan di **SEMUA** jaringan EVM dengan address yang sama
- Private key dan mnemonic adalah identik di semua network
- Pastikan Anda memiliki native token (ETH, BNB, MATIC, dll) untuk gas fee di masing-masing network

## License

MIT
