import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("BTCPlanCore", function () {
  it("Should register user and activate package", async function () {
    const [owner, user] = await ethers.getSigners();

    // Mock BTCB
    const mockBTCB = await ethers.deployContract("MockBTCB");

    // Mock BTC Price Feed
    const mockPriceFeed = await ethers.deployContract(
      "MockBTCPriceFeed",
      [60000]
    );

    // Core Contract
    const contract = await ethers.deployContract("BTCPlanCore", [
      await mockBTCB.getAddress(),
      await mockPriceFeed.getAddress(),
    ]);

    // Treasury Contract
    const treasury = await ethers.deployContract(
      "TreasuryManager",
      [await mockBTCB.getAddress()]
    );

    await treasury.setCoreContract(
      await contract.getAddress()
    );

    await contract.setTreasury(
      await treasury.getAddress()
    );

    // Interdependent Reward Contract
    const interdependentReward =
      await ethers.deployContract(
        "InterdependentReward",
        [await mockBTCB.getAddress()]
      );

    await interdependentReward.setCoreContract(
      await contract.getAddress()
    );

    await contract.setInterdependentReward(
      await interdependentReward.getAddress()
    );

    await interdependentReward.setTreasury(
  await treasury.getAddress()
);

await treasury.setRewardContract(
  await interdependentReward.getAddress()
);

    // Rank Reward Contract
    const rankReward = await ethers.deployContract(
      "RankReward",
      [await mockBTCB.getAddress()]
    );

    await rankReward.setCoreContract(
      await contract.getAddress()
    );

    await rankReward.setRewardContract(
      await interdependentReward.getAddress()
    );

    await contract.setRankReward(
      await rankReward.getAddress()
    );

    await interdependentReward.setRankReward(
  await rankReward.getAddress()
);



// Income Manager
const incomeManager = await ethers.deployContract(
  "IncomeManager"
);

await incomeManager.setRankReward(
  await rankReward.getAddress()
);

await incomeManager.setAuthorizedContract(
  await contract.getAddress(),
  true
);

await incomeManager.setAuthorizedContract(
  await interdependentReward.getAddress(),
  true
);

await incomeManager.setAuthorizedContract(
  await rankReward.getAddress(),
  true
);

await contract.setIncomeManager(
  await incomeManager.getAddress()
);

await interdependentReward.setIncomeManager(
  await incomeManager.getAddress()
);

await rankReward.setIncomeManager(
  await incomeManager.getAddress()
);

    // Register Owner
   // Register Owner
await contract.register(ethers.ZeroAddress);

// Activate Owner Package
const ownerTokenAmount =
  await contract.getPackageBTCBAmount(1000);

await mockBTCB.approve(
  await contract.getAddress(),
  ownerTokenAmount
);

await contract.activatePackage(1000);

// Register User
await contract
  .connect(user)
  .register(owner.address);

    // Verify Sponsor in Rank Contract
    expect(
      await rankReward.sponsors(user.address)
    ).to.equal(owner.address);

    // Assign Seed Rank to Owner
await rankReward.setRank(
  owner.address,
  1
);

await rankReward.setRank(
  user.address,
  1
);

expect(
  await rankReward.userRanks(owner.address)
).to.equal(1n);

expect(
  await rankReward.rankRewardBps(1)
).to.equal(1000n);

    // Calculate BTCB Package Amount
    const tokenAmount =
      await contract.getPackageBTCBAmount(1000);

    // Give BTCB to User
    await mockBTCB.transfer(
      user.address,
      tokenAmount
    );

    // Approve Core Contract
    await mockBTCB
      .connect(user)
      .approve(
        await contract.getAddress(),
        tokenAmount
      );

    // Activate Package
    await contract
      .connect(user)
      .activatePackage(1000);

      const trackedPrincipal =
  await incomeManager.principal(user.address);

expect(trackedPrincipal).to.equal(
  tokenAmount
);

      expect(
  await rankReward.personalVolume(user.address)
).to.equal(1000n);

expect(
  await rankReward.groupVolume(owner.address)
).to.equal(1000n);

expect(
  await rankReward.directCount(owner.address)
).to.equal(1n);





    // Verify ROI Account
    const roiAccount =
      await interdependentReward.roiAccounts(
        user.address
      );

    expect(roiAccount.principal).to.equal(
      tokenAmount
    );

    expect(roiAccount.roiEarned).to.equal(0n);

    expect(roiAccount.isActive).to.equal(true);

    // Set Dynamic ROI = 0.8%
    

    // Move Blockchain Time 1 Day
    await ethers.provider.send(
      "evm_increaseTime",
      [86400]
    );

    await ethers.provider.send(
      "evm_mine",
      []
    );


    

    // Calculate Pending ROI
    const pendingRoi =
      await interdependentReward.getPendingRoi(
        user.address
      );

    const currentDailyRoi =
  await interdependentReward.calculateDailyRoiBps();

expect(currentDailyRoi).to.be.greaterThan(0n);

expect(pendingRoi).to.equal(
  (tokenAmount * currentDailyRoi) / 10000n
);

    // Claim ROI
    await interdependentReward
      .connect(user)
      .claimRoi();

    const updatedRoiAccount =
      await interdependentReward.roiAccounts(
        user.address
      );

    expect(
      updatedRoiAccount.roiEarned
    ).to.equal(pendingRoi);

    expect(
      updatedRoiAccount.totalEarned
    ).to.equal(pendingRoi);

const trackedRoiIncome =
  await incomeManager.roiIncome(user.address);

expect(trackedRoiIncome).to.equal(
  pendingRoi
);

expect(
  await incomeManager.workingIncome(user.address)
).to.equal(0n);

expect(
  await incomeManager.getRemainingRoiCap(
    user.address
  )
).to.equal(
  trackedPrincipal * 3n - pendingRoi
);

expect(
  await incomeManager.getWorkingIncomeCap(
    user.address
  )
).to.equal(
  trackedPrincipal * 4n
);

expect(
  await incomeManager.getRemainingWorkingCap(
    user.address
  )
).to.equal(
  trackedPrincipal * 4n
);

    const ownerRankIncome = await rankReward.rankIncome(
  owner.address
);

expect(ownerRankIncome).to.equal(
  (pendingRoi * 1000n) / 10000n
);

const ownerSameRankIncome =
  await rankReward.sameRankIncome(owner.address);

expect(ownerSameRankIncome).to.equal(
  (pendingRoi * 1000n) / 10000n
);


    
    // Verify Actual BTCB in Treasury after Self ROI payout
const treasuryTokenBalance =
  await mockBTCB.balanceOf(
    await treasury.getAddress()
  );

expect(treasuryTokenBalance).to.equal(
  ownerTokenAmount +
  tokenAmount -
  pendingRoi
);

    // Verify 25 / 3 / 2 / 70 Fund Distribution

const interdependentBalance =
  await treasury.interdependentFundBalance();

const reserveBalance =
  await treasury.reserveFundBalance();

const communityBalance =
  await treasury.communityBuilderFundBalance();

const workingBalance =
  await treasury.workingFundBalance();

const ownerInterdependent =
  (ownerTokenAmount * 25n) / 100n;

const userInterdependent =
  (tokenAmount * 25n) / 100n;

const expectedInterdependent =
  ownerInterdependent +
  userInterdependent;

const ownerReserve =
  (ownerTokenAmount * 3n) / 100n;

const userReserve =
  (tokenAmount * 3n) / 100n;

const expectedReserve =
  ownerReserve +
  userReserve;

const ownerCommunity =
  (ownerTokenAmount * 2n) / 100n;

const userCommunity =
  (tokenAmount * 2n) / 100n;

const expectedCommunity =
  ownerCommunity +
  userCommunity;

const expectedWorking =
  (
    ownerTokenAmount -
    ownerInterdependent -
    ownerReserve -
    ownerCommunity
  ) +
  (
    tokenAmount -
    userInterdependent -
    userReserve -
    userCommunity
  );

expect(interdependentBalance).to.equal(
  expectedInterdependent - pendingRoi
);

expect(reserveBalance).to.equal(
  expectedReserve
);

expect(communityBalance).to.equal(
  expectedCommunity
);

expect(workingBalance).to.equal(
  expectedWorking
);

expect(
  await treasury.totalSelfRoiPaid()
).to.equal(pendingRoi);

    // Verify User Package
    const userData =
      await contract.users(user.address);

    expect(userData.packageAmount).to.equal(
      1000n
    );

    expect(userData.isActive).to.equal(true);
  });

  it("Should allow maximum 2 package upgrades", async function () {
  const [owner, user] = await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const mockPriceFeed =
    await ethers.deployContract(
      "MockBTCPriceFeed",
      [60000]
    );

  const core = await ethers.deployContract(
    "BTCPlanCore",
    [
      await mockBTCB.getAddress(),
      await mockPriceFeed.getAddress(),
    ]
  );

  const treasury = await ethers.deployContract(
    "TreasuryManager",
    [await mockBTCB.getAddress()]
  );

  const reward = await ethers.deployContract(
    "InterdependentReward",
    [await mockBTCB.getAddress()]
  );

  await treasury.setCoreContract(
    await core.getAddress()
  );

  await core.setTreasury(
    await treasury.getAddress()
  );

  await reward.setCoreContract(
    await core.getAddress()
  );

  await reward.setTreasury(
    await treasury.getAddress()
  );

  await treasury.setRewardContract(
    await reward.getAddress()
  );

  await core.setInterdependentReward(
    await reward.getAddress()
  );

  await core.connect(user).register(owner.address);

  await mockBTCB.transfer(
    user.address,
    ethers.parseEther("1")
  );

  await mockBTCB
    .connect(user)
    .approve(
      await core.getAddress(),
      ethers.MaxUint256
    );

  // Initial package
  await core.connect(user).activatePackage(50);

  // Upgrade 1
  await core.connect(user).upgradePackage(100);

  // Upgrade 2
  await core.connect(user).upgradePackage(300);

  const userData = await core.users(user.address);

  expect(userData.packageAmount).to.equal(300n);
  expect(userData.upgradeCount).to.equal(2n);

  // Upgrade 3 must fail
  await expect(
    core.connect(user).upgradePackage(500)
  ).to.be.revertedWith(
    "Maximum 2 upgrades allowed"
  );
});

it("Should allow unlimited 10000 package repurchases", async function () {
  const [owner, user] = await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const mockPriceFeed =
    await ethers.deployContract(
      "MockBTCPriceFeed",
      [60000]
    );

  const core = await ethers.deployContract(
    "BTCPlanCore",
    [
      await mockBTCB.getAddress(),
      await mockPriceFeed.getAddress(),
    ]
  );

  const treasury = await ethers.deployContract(
    "TreasuryManager",
    [await mockBTCB.getAddress()]
  );

  const reward = await ethers.deployContract(
    "InterdependentReward",
    [await mockBTCB.getAddress()]
  );

  await treasury.setCoreContract(
    await core.getAddress()
  );

  await core.setTreasury(
    await treasury.getAddress()
  );

  await reward.setCoreContract(
    await core.getAddress()
  );

  await reward.setTreasury(
    await treasury.getAddress()
  );

  await treasury.setRewardContract(
    await reward.getAddress()
  );

  await core.setInterdependentReward(
    await reward.getAddress()
  );

  await core.connect(user).register(owner.address);

  await mockBTCB.transfer(
    user.address,
    ethers.parseEther("10")
  );

  await mockBTCB
    .connect(user)
    .approve(
      await core.getAddress(),
      ethers.MaxUint256
    );

  // Activate last package
  await core
    .connect(user)
    .activatePackage(10000);

  const initialAccount =
    await reward.roiAccounts(user.address);

  const packageTokenAmount =
    await core.getPackageBTCBAmount(10000);

  // Repurchase 3 times
  await core
    .connect(user)
    .repurchaseLastPackage();

  await core
    .connect(user)
    .repurchaseLastPackage();

  await core
    .connect(user)
    .repurchaseLastPackage();

  const updatedAccount =
    await reward.roiAccounts(user.address);

  expect(updatedAccount.principal).to.equal(
    initialAccount.principal +
      (packageTokenAmount * 3n)
  );

  const userData =
    await core.users(user.address);

  expect(userData.packageAmount).to.equal(10000n);
});
});