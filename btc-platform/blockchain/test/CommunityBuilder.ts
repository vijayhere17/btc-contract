import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("CommunityBuilder", function () {
  it("Should assign correct points for Q5 to Q8 ranks", async function () {
    const [owner, q5, q6, q7, q8] =
      await ethers.getSigners();

    const mockBTCB =
      await ethers.deployContract("MockBTCB");

    const treasury = await ethers.deployContract(
      "TreasuryManager",
      [await mockBTCB.getAddress()]
    );

    const communityBuilder =
      await ethers.deployContract(
        "CommunityBuilder",
        [await treasury.getAddress()]
      );

    const rankReward = await ethers.deployContract(
      "RankReward",
      [await mockBTCB.getAddress()]
    );

    await communityBuilder.setRankRewardContract(
      await rankReward.getAddress()
    );

    await rankReward.setCommunityBuilder(
      await communityBuilder.getAddress()
    );

    // Q5 Forest
    await rankReward.setRank(q5.address, 5);

    // Q6 Biome
    await rankReward.setRank(q6.address, 6);

    // Q7 Ecosphere
    await rankReward.setRank(q7.address, 7);

    // Q8 Genesis
    await rankReward.setRank(q8.address, 8);

    expect(
      await communityBuilder.userPoints(q5.address)
    ).to.equal(1n);

    expect(
      await communityBuilder.userPoints(q6.address)
    ).to.equal(2n);

    expect(
      await communityBuilder.userPoints(q7.address)
    ).to.equal(3n);

    expect(
      await communityBuilder.userPoints(q8.address)
    ).to.equal(4n);

    expect(
      await communityBuilder.totalPoints()
    ).to.equal(10n);
  });

  it("Should distribute community fund based on snapshot points", async function () {
  const [owner, q5, q6, q7, q8] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const treasury = await ethers.deployContract(
    "TreasuryManager",
    [await mockBTCB.getAddress()]
  );

  // Owner acts as Core for isolated test
  await treasury.setCoreContract(owner.address);

  const communityBuilder =
    await ethers.deployContract(
      "CommunityBuilder",
      [await treasury.getAddress()]
    );

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await communityBuilder.setRankRewardContract(
    await rankReward.getAddress()
  );

  await rankReward.setCommunityBuilder(
    await communityBuilder.getAddress()
  );

  await treasury.setCommunityBuilderContract(
    await communityBuilder.getAddress()
  );

  // Contribution = 50,000
  // Community 2% = 1,000
  const contributionAmount = 50000n;

  await mockBTCB.transfer(
    await treasury.getAddress(),
    contributionAmount
  );

  await treasury.processContribution(
    contributionAmount
  );

  // Q5 = 1 point
  await rankReward.setRank(q5.address, 5);

  // Q6 = 2 points
  await rankReward.setRank(q6.address, 6);

  // Q7 = 3 points
  await rankReward.setRank(q7.address, 7);

  // Q8 = 4 points
  await rankReward.setRank(q8.address, 8);

  expect(
    await communityBuilder.totalPoints()
  ).to.equal(10n);

  await communityBuilder.startDistributionRound();

  expect(
    await communityBuilder.getPendingReward(q5.address)
  ).to.equal(100n);

  expect(
    await communityBuilder.getPendingReward(q6.address)
  ).to.equal(200n);

  expect(
    await communityBuilder.getPendingReward(q7.address)
  ).to.equal(300n);

  expect(
    await communityBuilder.getPendingReward(q8.address)
  ).to.equal(400n);

  // Claim in random order
  await communityBuilder
    .connect(q8)
    .claimCommunityReward();

  await communityBuilder
    .connect(q5)
    .claimCommunityReward();

  await communityBuilder
    .connect(q7)
    .claimCommunityReward();

  await communityBuilder
    .connect(q6)
    .claimCommunityReward();

  expect(
    await communityBuilder.communityIncome(q5.address)
  ).to.equal(100n);

  expect(
    await communityBuilder.communityIncome(q6.address)
  ).to.equal(200n);

  expect(
    await communityBuilder.communityIncome(q7.address)
  ).to.equal(300n);

  expect(
    await communityBuilder.communityIncome(q8.address)
  ).to.equal(400n);

  expect(
    await treasury.communityBuilderFundBalance()
  ).to.equal(0n);
});
});