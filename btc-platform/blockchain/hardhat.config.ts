import "dotenv/config";

import hardhatToolboxMochaEthersPlugin from "@nomicfoundation/hardhat-toolbox-mocha-ethers";
import { defineConfig } from "hardhat/config";

console.log("RPC =", process.env.BNB_TESTNET_RPC_URL);
console.log("PK Loaded =", process.env.PRIVATE_KEY ? "YES" : "NO");


export default defineConfig({
  plugins: [hardhatToolboxMochaEthersPlugin],
  solidity: {
    profiles: {
      default: {
        version: "0.8.28",
      },
      production: {
        version: "0.8.28",
        settings: {
          optimizer: {
            enabled: true,
            runs: 200,
          },
        },
      },
    },
  },
  networks: {
    hardhatMainnet: {
      type: "edr-simulated",
      chainType: "l1",
    },
    hardhatOp: {
      type: "edr-simulated",
      chainType: "op",
    },
    bnbTestnet: {
  type: "http",
  chainType: "l1",
  url: process.env.BNB_TESTNET_RPC_URL!,
accounts: [process.env.PRIVATE_KEY!],
},
  },
});
