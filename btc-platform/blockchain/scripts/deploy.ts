import hre from "hardhat";
import fs from "fs";

async function main() {
  const { ethers } = await hre.network.connect();

  const [deployer] = await ethers.getSigners();

  console.log("=======================================");
  console.log("Quantara Deployment");
  console.log("=======================================");
  console.log("Deployer:", deployer.address);

  // --------------------------
  // Deploy Mock BTCB
  // --------------------------
  const MockBTCB = await ethers.getContractFactory("MockBTCB");
  const token = await MockBTCB.deploy();
  await token.waitForDeployment();

  console.log("MockBTCB:", await token.getAddress());

  // --------------------------
  // Deploy Price Feed
  // --------------------------
  const MockBTCPriceFeed =
    await ethers.getContractFactory("MockBTCPriceFeed");

  // Example BTC Price
  const priceFeed =
    await MockBTCPriceFeed.deploy(10000000);

  await priceFeed.waitForDeployment();

  console.log(
    "PriceFeed:",
    await priceFeed.getAddress()
  );

  // --------------------------
  // Deploy Core
  // --------------------------

  const BTCPlanCore =
    await ethers.getContractFactory("BTCPlanCore");

  const core =
    await BTCPlanCore.deploy(
      await token.getAddress(),
      await priceFeed.getAddress()
    );

  await core.waitForDeployment();

  console.log(
    "Core:",
    await core.getAddress()
  );

  // --------------------------
  // Treasury
  // --------------------------

  const TreasuryManager =
    await ethers.getContractFactory("TreasuryManager");

  const treasury =
    await TreasuryManager.deploy(
      await token.getAddress()
    );

  await treasury.waitForDeployment();

  console.log(
    "Treasury:",
    await treasury.getAddress()
  );

  // --------------------------
  // Interdependent Reward
  // --------------------------

  const InterdependentReward =
    await ethers.getContractFactory(
      "InterdependentReward"
    );

  const interReward =
    await InterdependentReward.deploy(
      await token.getAddress()
    );

  await interReward.waitForDeployment();

  console.log(
    "Interdependent:",
    await interReward.getAddress()
  );

  // --------------------------
  // Contribution Reward
  // --------------------------

  const ContributionReward =
    await ethers.getContractFactory(
      "ContributionReward"
    );

  const contributionReward =
    await ContributionReward.deploy();

  await contributionReward.waitForDeployment();

  console.log(
    "ContributionReward:",
    await contributionReward.getAddress()
  );

  // --------------------------
  // Booster
  // --------------------------

  const ContributionBooster =
    await ethers.getContractFactory(
      "ContributionBooster"
    );

  const booster =
    await ContributionBooster.deploy();

  await booster.waitForDeployment();

  console.log(
    "Booster:",
    await booster.getAddress()
  );

  // --------------------------
  // Rank
  // --------------------------

  const RankReward =
    await ethers.getContractFactory(
      "RankReward"
    );

  const rank =
    await RankReward.deploy(
      await token.getAddress()
    );

  await rank.waitForDeployment();

  console.log(
    "Rank:",
    await rank.getAddress()
  );

  // --------------------------
  // Community Builder
  // --------------------------

  const CommunityBuilder =
    await ethers.getContractFactory(
      "CommunityBuilder"
    );

  const community =
    await CommunityBuilder.deploy(
      await treasury.getAddress()
    );

  await community.waitForDeployment();

  console.log(
    "Community:",
    await community.getAddress()
  );

  // --------------------------
  // Income
  // --------------------------

  const IncomeManager =
    await ethers.getContractFactory(
      "IncomeManager"
    );

  const income =
    await IncomeManager.deploy();

  await income.waitForDeployment();

  console.log(
    "Income:",
    await income.getAddress()
  );

  // ==========================================
  // LINK CONTRACTS
  // ==========================================

  console.log("Linking Contracts...");

  await (await core.setTreasury(await treasury.getAddress())).wait();

  await (
    await core.setContributionReward(
      await contributionReward.getAddress()
    )
  ).wait();

  await (
    await core.setIncomeManager(
      await income.getAddress()
    )
  ).wait();

  await (
    await core.setContributionBooster(
      await booster.getAddress()
    )
  ).wait();

  await (
    await core.setRankReward(
      await rank.getAddress()
    )
  ).wait();

  await (
    await core.setInterdependentReward(
      await interReward.getAddress()
    )
  ).wait();

  await (
    await treasury.setCoreContract(
      await core.getAddress()
    )
  ).wait();

  await (
    await treasury.setRewardContract(
      await interReward.getAddress()
    )
  ).wait();

  console.log("Contracts Linked Successfully");

  const addresses = {
    MockBTCB: await token.getAddress(),
    MockBTCPriceFeed:
      await priceFeed.getAddress(),
    BTCPlanCore:
      await core.getAddress(),
    TreasuryManager:
      await treasury.getAddress(),
    InterdependentReward:
      await interReward.getAddress(),
    ContributionReward:
      await contributionReward.getAddress(),
    ContributionBooster:
      await booster.getAddress(),
    RankReward:
      await rank.getAddress(),
    CommunityBuilder:
      await community.getAddress(),
    IncomeManager:
      await income.getAddress(),
  };

  fs.writeFileSync(
    "deployed-addresses.json",
    JSON.stringify(addresses, null, 2)
  );

  console.log("=======================================");
  console.log("Deployment Completed");
  console.log("=======================================");
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});