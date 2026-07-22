import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("IncomeManager", function () {
  async function deploy() {
    const [owner, user] = await ethers.getSigners();

    const mockBTCB = await ethers.deployContract("MockBTCB");
    const priceFeed = await ethers.deployContract("MockBTCPriceFeed", [60000]);
    const planCore = await ethers.deployContract("BTCPlanCore", [
      await mockBTCB.getAddress(),
      await priceFeed.getAddress(),
    ]);
    const income = await ethers.deployContract("IncomeManager");
    const treasury = await ethers.deployContract("TreasuryManager", [
      await mockBTCB.getAddress(),
    ]);
    const reward = await ethers.deployContract("InterdependentReward");

    await planCore.setTreasury(await treasury.getAddress());
    await planCore.setIncomeManager(await income.getAddress());
    await planCore.setInterdependentReward(await reward.getAddress());
    await treasury.setCoreContract(await planCore.getAddress());
    await treasury.setRewardContract(await reward.getAddress());
    await reward.setCoreContract(await planCore.getAddress());
    await reward.setTreasury(await treasury.getAddress());
    await reward.setIncomeManager(await income.getAddress());
    await income.setCoreContract(await planCore.getAddress());
    await income.setAuthorizedContract(owner.address, true);
    await income.setAuthorizedContract(await planCore.getAddress(), true);
    await income.setAuthorizedContract(await reward.getAddress(), true);

    await planCore.register(ethers.ZeroAddress);
    await mockBTCB.approve(await planCore.getAddress(), ethers.MaxUint256);
    await planCore.activatePackage(50);

    return { owner, user, income, planCore, mockBTCB };
  }

  it("Should enforce 3X ROI cap and complete package", async function () {
    const { owner, income, planCore } = await deploy();

    const principal = await income.principal(owner.address);
    expect(await income.getRoiCap(owner.address)).to.equal(principal * 3n);
    expect(await income.getTotalCap(owner.address)).to.equal(principal * 4n);

    const accepted = await income.recordIncome.staticCall(
      owner.address,
      principal * 3n,
      0 // ROI
    );
    expect(accepted).to.equal(principal * 3n);

    await income.recordIncome(owner.address, principal * 3n, 0);

    expect(await income.roiEarned(owner.address)).to.equal(principal * 3n);
    expect(await income.isRoiCapReached(owner.address)).to.equal(true);
    expect((await planCore.users(owner.address)).packageCompleted).to.equal(
      true
    );

    const further = await income.recordIncome.staticCall(
      owner.address,
      100n,
      0
    );
    expect(further).to.equal(0n);
  });

  it("Should enforce 4X total cap across income types and stop all income", async function () {
    const { owner, income, planCore } = await deploy();

    const principal = await income.principal(owner.address);

    await income.recordIncome(owner.address, principal * 2n, 0);
    await income.recordIncome(owner.address, principal, 1);

    const accepted = await income.recordIncome.staticCall(
      owner.address,
      principal * 2n,
      2
    );
    expect(accepted).to.equal(principal);

    await income.recordIncome(owner.address, principal * 2n, 2);

    expect(await income.totalEarned(owner.address)).to.equal(principal * 4n);
    expect(await income.isTotalCapReached(owner.address)).to.equal(true);
    expect((await planCore.users(owner.address)).packageCompleted).to.equal(
      true
    );

    expect(
      await income.recordIncome.staticCall(owner.address, 10n, 0)
    ).to.equal(0n);
    expect(
      await income.recordIncome.staticCall(owner.address, 10n, 1)
    ).to.equal(0n);
    expect(
      await income.recordIncome.staticCall(owner.address, 10n, 3)
    ).to.equal(0n);
  });

  it("Should track income types separately", async function () {
    const { owner, income } = await deploy();

    await income.recordIncome(owner.address, 10n, 0);
    await income.recordIncome(owner.address, 20n, 1);
    await income.recordIncome(owner.address, 30n, 2);
    await income.recordIncome(owner.address, 40n, 3);
    await income.recordIncome(owner.address, 50n, 4);

    expect(await income.roiEarned(owner.address)).to.equal(10n);
    expect(await income.contributionEarned(owner.address)).to.equal(20n);
    expect(await income.boosterEarned(owner.address)).to.equal(30n);
    expect(await income.rankEarned(owner.address)).to.equal(40n);
    expect(await income.communityEarned(owner.address)).to.equal(50n);
    expect(await income.totalEarned(owner.address)).to.equal(150n);
  });

  it("Should reject unauthorized callers", async function () {
    const { user, income } = await deploy();

    await expect(
      income.connect(user).startPackage(user.address, 100n)
    ).to.be.revertedWith("Not authorized");

    await expect(
      income.connect(user).recordIncome(user.address, 10n, 0)
    ).to.be.revertedWith("Not authorized");
  });
});
