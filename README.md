# BlockLog — Sistem Logbook Kegiatan Digital Berbasis Blockchain

BlockLog adalah aplikasi logbook kegiatan harian mahasiswa/peserta magang yang mengamankan integritas setiap catatan menggunakan smart contract Ethereum lokal (Hardhat). Setiap kegiatan yang dicatat dihitung hash-nya (`keccak256`) di browser, disimpan ke blockchain secara berurutan (membentuk rantai hash melalui `previousHash`), dan dapat diverifikasi kapan saja untuk mendeteksi jika ada perubahan atau manipulasi data lokal.

## Arsitektur Singkat

- **Smart Contract (`contracts/BlockLog.sol`)**: Menyimpan daftar `Entry` berisi `dataHash`, `previousHash`, `author`, dan `timestamp`. Menyediakan fungsi `addLog`, `getLog`, `getPreviousHash`, `verifyLog`, `verifyChain`, dan `totalLogs`.
- **Deploy Script (`scripts/deploy.js`)**: Melakukan deploy contract `BlockLog` ke jaringan lokal Hardhat (`127.0.0.1:8545`) dan menghasilkan file `web/contract.js` berisi alamat contract dan ABI.
- **Frontend Web (`web/index.html`)**: Antarmuka web statis berbasis HTML/CSS/JS dengan `ethers.js` v6. Data asli kegiatan disimpan di `localStorage` browser (dengan key `blocklog_<CONTRACT_ADDRESS>`), sedangkan hash dan rantai verifikasinya disimpan di blockchain.

## Prasyarat

- Node.js dan npm terpasang di Windows.
- Seluruh project berada di `D:\BlockLog` dengan cache npm di `D:\npm-cache`.

## Langkah Instalasi

1. Buka PowerShell dan masuk ke direktori project:
   ```powershell
   cd D:\BlockLog
   ```
2. Pasang dependency (menggunakan cache di `D:\npm-cache`):
   ```powershell
   npm install --cache D:\npm-cache
   ```
3. Compile smart contract dan jalankan unit test:
   ```powershell
   npx hardhat compile
   npx hardhat test
   ```

## Cara Menjalankan Aplikasi (3 Terminal PowerShell)

Buka **3 jendela PowerShell** di folder `D:\BlockLog`:

1. **Terminal 1 — Jalankan Blockchain Lokal (Hardhat Node)**
   ```powershell
   npx hardhat node
   ```
   *(Biarkan terminal ini tetap berjalan di `http://127.0.0.1:8545`)*

2. **Terminal 2 — Deploy Smart Contract**
   ```powershell
   npx hardhat run scripts/deploy.js --network localhost
   ```
   *(Perintah ini akan men-deploy contract dan otomatis membuat/memperbarui `web/contract.js`)*

3. **Terminal 3 — Jalankan Web Server Statis**
   ```powershell
   npx http-server web -p 3000
   ```
   Setelah itu buka browser dan akses `http://127.0.0.1:3000`.

> **Catatan Penting:** Blockchain lokal Hardhat bersifat sementara (*in-memory*). Jika `npx hardhat node` dimatikan atau di-restart, seluruh data blockchain akan ter-reset dan Anda harus menjalankan ulang `npx hardhat run scripts/deploy.js --network localhost` lalu me-refresh halaman web.

## Skenario Uji Validasi & Deteksi Perubahan Data

1. **Pencatatan Log Asli**:
   - Isi formulir *Nama Kegiatan*, *Tanggal*, dan *Deskripsi Kegiatan*, lalu klik **Simpan & Catat ke Blockchain**.
   - Transaksi diproses ke Hardhat Node, ID log diambil dari event `LogAdded`, dan data muncul di tabel dengan status hijau **ASLI (tidak berubah)**.
2. **Validasi Seluruh Rantai**:
   - Tambahkan beberapa catatan kegiatan lagi (misalnya 2–3 entri), lalu klik **Validasi Seluruh Rantai**.
   - Sistem akan memeriksa konsistensi `previousHash` berurutan di smart contract dan mencocokkan hash seluruh data lokal. Status akan menunjukkan **SELURUH RANTAI VALID**.
3. **Simulasi Manipulasi & Deteksi Perubahan Data**:
   - Klik tombol **Simulasi Ubah Data** pada salah satu baris logbook, lalu ubah deskripsinya pada jendela prompt (simulasi peretas/pihak tidak berwenang mengubah database lokal).
   - Tabel otomatis me-render ulang: hash lokal yang dihitung ulang tidak lagi cocok dengan `dataHash` di blockchain, sehingga status baris tersebut langsung berubah menjadi merah **DIUBAH!**.
   - Klik kembali **Validasi Seluruh Rantai** untuk melihat sistem mendeteksi dan melaporkan ID log yang datanya telah dimanipulasi.
