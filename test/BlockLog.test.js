const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("BlockLog", function () {
  let blockLog;
  let owner;
  let otherAccount;

  beforeEach(async function () {
    [owner, otherAccount] = await ethers.getSigners();
    const BlockLog = await ethers.getContractFactory("BlockLog");
    blockLog = await BlockLog.deploy();
    await blockLog.waitForDeployment();
  });

  it("harus menyimpan hash melalui addLog dan mengembalikan data yang benar di getLog", async function () {
    const hash = ethers.id("Rapat Harian|2026-12-10|Membahas progres tugas");
    const tx = await blockLog.addLog(hash);
    const receipt = await tx.wait();
    const block = await ethers.provider.getBlock(receipt.blockNumber);

    expect(await blockLog.totalLogs()).to.equal(1n);

    const [storedHash, author, timestamp] = await blockLog.getLog(0);
    expect(storedHash).to.equal(hash);
    expect(author).to.equal(owner.address);
    expect(timestamp).to.equal(BigInt(block.timestamp));
  });

  it("harus meng-emit event LogAdded saat addLog dipanggil", async function () {
    const hash = ethers.id("Implementasi Kontrak|2026-12-10|Menulis BlockLog.sol");

    await expect(blockLog.connect(otherAccount).addLog(hash))
      .to.emit(blockLog, "LogAdded")
      .withArgs(
        0n,
        hash,
        ethers.ZeroHash,
        otherAccount.address,
        (ts) => ts > 0n
      );
  });

  it("harus mengembalikan true di verifyLog untuk hash asli dan false untuk hash yang diubah", async function () {
    const originalHash = ethers.id("Belajar Solidity|2026-12-10|Membuat unit test");
    const tamperedHash = ethers.id("Belajar Solidity|2026-12-10|Data dimanipulasi");

    await blockLog.addLog(originalHash);

    expect(await blockLog.verifyLog(0, originalHash)).to.equal(true);
    expect(await blockLog.verifyLog(0, tamperedHash)).to.equal(false);
  });

  it("harus revert getLog jika id tidak valid", async function () {
    await expect(blockLog.getLog(0)).to.be.revertedWith("Log tidak ditemukan");

    const hash = ethers.id("Kegiatan 1|2026-12-10|Deskripsi 1");
    await blockLog.addLog(hash);

    await expect(blockLog.getLog(1)).to.be.revertedWith("Log tidak ditemukan");
  });

  it("harus menautkan previousHash antar log dan memvalidasi rantai dengan verifyChain", async function () {
    const hash0 = ethers.id("Kegiatan 1|2026-12-10|Log pertama");
    const hash1 = ethers.id("Kegiatan 2|2026-12-11|Log kedua");
    const hash2 = ethers.id("Kegiatan 3|2026-12-12|Log ketiga");

    await blockLog.addLog(hash0);
    await blockLog.addLog(hash1);
    await blockLog.addLog(hash2);

    expect(await blockLog.getPreviousHash(0)).to.equal(ethers.ZeroHash);
    expect(await blockLog.getPreviousHash(1)).to.equal(hash0);
    expect(await blockLog.getPreviousHash(2)).to.equal(hash1);
    expect(await blockLog.verifyChain()).to.equal(true);
  });
});
