const hre = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  const BlockLog = await hre.ethers.getContractFactory("BlockLog");
  const blockLog = await BlockLog.deploy();
  await blockLog.waitForDeployment();

  const address = await blockLog.getAddress();
  const artifact = await hre.artifacts.readArtifact("BlockLog");

  const webDir = path.join(__dirname, "..", "web");
  if (!fs.existsSync(webDir)) {
    fs.mkdirSync(webDir, { recursive: true });
  }

  const content = `// File ini di-generate otomatis oleh scripts/deploy.js
const CONTRACT_ADDRESS = ${JSON.stringify(address)};
const CONTRACT_ABI = ${JSON.stringify(artifact.abi, null, 2)};
`;

  fs.writeFileSync(path.join(webDir, "contract.js"), content, "utf8");
  console.log("BlockLog berhasil di-deploy ke:", address);
  console.log("File web/contract.js berhasil diperbarui.");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
