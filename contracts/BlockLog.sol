// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title BlockLog
 * @notice Smart contract pencatatan logbook kegiatan digital dengan rantai hash.
 */
contract BlockLog {
    struct Entry {
        bytes32 dataHash;
        bytes32 previousHash;
        address author;
        uint256 timestamp;
    }

    Entry[] private entries;

    event LogAdded(
        uint256 indexed id,
        bytes32 dataHash,
        bytes32 previousHash,
        address indexed author,
        uint256 timestamp
    );

    /**
     * @notice Menyimpan hash data kegiatan baru ke blockchain dan menautkannya ke hash log sebelumnya.
     * @param dataHash Hash keccak256 dari data kegiatan.
     * @return id Indeks log yang baru disimpan.
     */
    function addLog(bytes32 dataHash) external returns (uint256 id) {
        bytes32 prevHash = entries.length == 0
            ? bytes32(0)
            : entries[entries.length - 1].dataHash;

        id = entries.length;
        entries.push(
            Entry({
                dataHash: dataHash,
                previousHash: prevHash,
                author: msg.sender,
                timestamp: block.timestamp
            })
        );

        emit LogAdded(id, dataHash, prevHash, msg.sender, block.timestamp);
        return id;
    }

    /**
     * @notice Mengambil data log berdasarkan ID.
     * @param id Indeks log.
     * @return dataHash Hash data kegiatan.
     * @return author Alamat pengirim transaksi.
     * @return timestamp Waktu blok saat log dicatat.
     */
    function getLog(
        uint256 id
    ) external view returns (bytes32, address, uint256) {
        require(id < entries.length, "Log tidak ditemukan");
        Entry storage entry = entries[id];
        return (entry.dataHash, entry.author, entry.timestamp);
    }

    /**
     * @notice Mengambil previousHash milik log tertentu.
     * @param id Indeks log.
     * @return Hash log sebelumnya (bytes32(0) untuk log pertama).
     */
    function getPreviousHash(uint256 id) external view returns (bytes32) {
        require(id < entries.length, "Log tidak ditemukan");
        return entries[id].previousHash;
    }

    /**
     * @notice Memverifikasi apakah hash data yang diberikan cocok dengan hash on-chain.
     * @param id Indeks log.
     * @param dataHash Hash data yang akan diverifikasi.
     * @return True jika cocok, false jika berbeda.
     */
    function verifyLog(
        uint256 id,
        bytes32 dataHash
    ) external view returns (bool) {
        require(id < entries.length, "Log tidak ditemukan");
        return entries[id].dataHash == dataHash;
    }

    /**
     * @notice Memvalidasi integritas seluruh rantai hash on-chain secara berurutan.
     * @return True jika seluruh rantai valid.
     */
    function verifyChain() external view returns (bool) {
        for (uint256 i = 0; i < entries.length; i++) {
            bytes32 expectedPrev = i == 0
                ? bytes32(0)
                : entries[i - 1].dataHash;
            if (entries[i].previousHash != expectedPrev) {
                return false;
            }
        }
        return true;
    }

    /**
     * @notice Mengembalikan jumlah total log yang tersimpan di contract.
     */
    function totalLogs() external view returns (uint256) {
        return entries.length;
    }
}
