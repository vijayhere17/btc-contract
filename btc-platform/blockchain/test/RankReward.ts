import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("RankReward", function () {
  it("Should store all ecology rank reward percentages", async function () {
    const mockBTCB = await ethers.deployContract("MockBTCB");

    const rankReward = await ethers.deployContract(
      "RankReward",
      [await mockBTCB.getAddress()]
    );

    expect(await rankReward.rankRewardBps(1)).to.equal(1000n);
    expect(await rankReward.rankRewardBps(2)).to.equal(1500n);
    expect(await rankReward.rankRewardBps(3)).to.equal(2000n);
    expect(await rankReward.rankRewardBps(4)).to.equal(2500n);
    expect(await rankReward.rankRewardBps(5)).to.equal(3000n);
    expect(await rankReward.rankRewardBps(6)).to.equal(3500n);
    expect(await rankReward.rankRewardBps(7)).to.equal(4000n);
    expect(await rankReward.rankRewardBps(8)).to.equal(4500n);
  });

  it("Should return correct rank income cap multiplier", async function () {
    const [owner, user] = await ethers.getSigners();

    const mockBTCB = await ethers.deployContract("MockBTCB");

    const rankReward = await ethers.deployContract(
      "RankReward",
      [await mockBTCB.getAddress()]
    );

    expect(
      await rankReward.getIncomeCapMultiplier(user.address)
    ).to.equal(3n);

    await rankReward.setRank(user.address, 3);

    expect(
      await rankReward.getIncomeCapMultiplier(user.address)
    ).to.equal(5n);

    await rankReward.setRank(user.address, 5);

    expect(
      await rankReward.getIncomeCapMultiplier(user.address)
    ).to.equal(6n);

    await rankReward.setRank(user.address, 7);

    expect(
      await rankReward.getIncomeCapMultiplier(user.address)
    ).to.equal(7n);
  });

  it("Should automatically qualify user as Seed", async function () {
  const [owner, user1, user2] = await ethers.getSigners();

  const mockBTCB = await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  // Register two direct users
  await rankReward.setSponsor(
    user1.address,
    owner.address
  );

  await rankReward.setSponsor(
    user2.address,
    owner.address
  );

  // Add 250 volume in each direct leg
  await rankReward.recordPackageVolume(
    user1.address,
    250
  );

  await rankReward.recordPackageVolume(
    user2.address,
    250
  );

  expect(
    await rankReward.directCount(owner.address)
  ).to.equal(2n);

  expect(
    await rankReward.groupVolume(owner.address)
  ).to.equal(500n);

  expect(
    await rankReward.maxLegVolume(owner.address)
  ).to.equal(250n);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(1n);
});

it("Should automatically qualify user as Sprout", async function () {
  const [owner, user1, user2, user3] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  await rankReward.setSponsor(user1.address, owner.address);
  await rankReward.setSponsor(user2.address, owner.address);
  await rankReward.setSponsor(user3.address, owner.address);

  await rankReward.recordPackageVolume(
    user1.address,
    2000
  );

  await rankReward.recordPackageVolume(
    user2.address,
    2000
  );

  await rankReward.recordPackageVolume(
    user3.address,
    1000
  );

  expect(
    await rankReward.directCount(owner.address)
  ).to.equal(3n);

  expect(
    await rankReward.groupVolume(owner.address)
  ).to.equal(5000n);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(2n);
});

it("Should automatically qualify user as Sapling", async function () {
  const [owner, user1, user2, user3, user4] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  await rankReward.setSponsor(user1.address, owner.address);
  await rankReward.setSponsor(user2.address, owner.address);
  await rankReward.setSponsor(user3.address, owner.address);
  await rankReward.setSponsor(user4.address, owner.address);

  await rankReward.recordPackageVolume(user1.address, 10000);
  await rankReward.recordPackageVolume(user2.address, 5000);
  await rankReward.recordPackageVolume(user3.address, 3000);
  await rankReward.recordPackageVolume(user4.address, 2000);

  expect(
    await rankReward.directCount(owner.address)
  ).to.equal(4n);

  expect(
    await rankReward.groupVolume(owner.address)
  ).to.equal(20000n);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(3n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(5n);
});

it("Should automatically qualify user as Canopy", async function () {
  const [owner, user1, user2, user3] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  await rankReward.setSponsor(user1.address, owner.address);
  await rankReward.setSponsor(user2.address, owner.address);
  await rankReward.setSponsor(user3.address, owner.address);

  // Make all 3 direct users Sapling
  await rankReward.setRank(user1.address, 3);
  await rankReward.setRank(user2.address, 3);
  await rankReward.setRank(user3.address, 3);

  // Trigger owner rank check
  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.countDirectRank(
      owner.address,
      3
    )
  ).to.equal(3n);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(4n);
});

it("Should automatically qualify user as Forest", async function () {
  const [owner, user1, user2, user3] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  await rankReward.setSponsor(user1.address, owner.address);
  await rankReward.setSponsor(user2.address, owner.address);
  await rankReward.setSponsor(user3.address, owner.address);

  // Make 3 direct users Canopy Q4
  await rankReward.setRank(user1.address, 4);
  await rankReward.setRank(user2.address, 4);
  await rankReward.setRank(user3.address, 4);

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.countDirectRank(
      owner.address,
      4
    )
  ).to.equal(3n);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(5n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(6n);
});

it("Should automatically qualify user as Biome", async function () {
  const [owner, user1, user2, user3] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  await rankReward.setSponsor(user1.address, owner.address);
  await rankReward.setSponsor(user2.address, owner.address);
  await rankReward.setSponsor(user3.address, owner.address);

  // Make 3 direct users Forest Q5
  await rankReward.setRank(user1.address, 5);
  await rankReward.setRank(user2.address, 5);
  await rankReward.setRank(user3.address, 5);

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.countDirectRank(
      owner.address,
      5
    )
  ).to.equal(3n);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(6n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(6n);
});

it("Should automatically qualify user as Ecosphere", async function () {
  const [owner, user1, user2, user3, user4] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  await rankReward.setSponsor(user1.address, owner.address);
  await rankReward.setSponsor(user2.address, owner.address);
  await rankReward.setSponsor(user3.address, owner.address);
  await rankReward.setSponsor(user4.address, owner.address);

  // Make 4 direct users Biome Q6
  await rankReward.setRank(user1.address, 6);
  await rankReward.setRank(user2.address, 6);
  await rankReward.setRank(user3.address, 6);
  await rankReward.setRank(user4.address, 6);

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.countDirectRank(
      owner.address,
      6
    )
  ).to.equal(4n);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(7n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(7n);
});

it("Should automatically qualify user as Genesis", async function () {
  const [owner, user1, user2, user3, user4] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  await rankReward.setSponsor(user1.address, owner.address);
  await rankReward.setSponsor(user2.address, owner.address);
  await rankReward.setSponsor(user3.address, owner.address);
  await rankReward.setSponsor(user4.address, owner.address);

  // Make 4 direct users Ecosphere Q7
  await rankReward.setRank(user1.address, 7);
  await rankReward.setRank(user2.address, 7);
  await rankReward.setRank(user3.address, 7);
  await rankReward.setRank(user4.address, 7);

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.countDirectRank(
      owner.address,
      7
    )
  ).to.equal(4n);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(8n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(7n);
});

it("Should qualify Canopy with 6 Saplings across 3 legs", async function () {
  const signers = await ethers.getSigners();

  const owner = signers[0];
  const leg1 = signers[1];
  const leg2 = signers[2];
  const leg3 = signers[3];

  const saplings = signers.slice(4, 10);

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  // Create 3 direct legs
  await rankReward.setSponsor(leg1.address, owner.address);
  await rankReward.setSponsor(leg2.address, owner.address);
  await rankReward.setSponsor(leg3.address, owner.address);

  // 2 Saplings in leg 1
  await rankReward.setSponsor(saplings[0].address, leg1.address);
  await rankReward.setSponsor(saplings[1].address, leg1.address);

  // 2 Saplings in leg 2
  await rankReward.setSponsor(saplings[2].address, leg2.address);
  await rankReward.setSponsor(saplings[3].address, leg2.address);

  // 2 Saplings in leg 3
  await rankReward.setSponsor(saplings[4].address, leg3.address);
  await rankReward.setSponsor(saplings[5].address, leg3.address);

  for (const sapling of saplings) {
    await rankReward.setRank(
      sapling.address,
      3
    );
  }

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(4n);
});

it("Should qualify Forest with 6 Canopies across 3 legs", async function () {
  const signers = await ethers.getSigners();

  const owner = signers[0];
  const leg1 = signers[1];
  const leg2 = signers[2];
  const leg3 = signers[3];

  const canopies = signers.slice(4, 10);

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  // Create 3 direct legs
  await rankReward.setSponsor(leg1.address, owner.address);
  await rankReward.setSponsor(leg2.address, owner.address);
  await rankReward.setSponsor(leg3.address, owner.address);

  // 2 Canopies in leg 1
  await rankReward.setSponsor(canopies[0].address, leg1.address);
  await rankReward.setSponsor(canopies[1].address, leg1.address);

  // 2 Canopies in leg 2
  await rankReward.setSponsor(canopies[2].address, leg2.address);
  await rankReward.setSponsor(canopies[3].address, leg2.address);

  // 2 Canopies in leg 3
  await rankReward.setSponsor(canopies[4].address, leg3.address);
  await rankReward.setSponsor(canopies[5].address, leg3.address);

  for (const canopy of canopies) {
    await rankReward.setRank(
      canopy.address,
      4
    );
  }

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(5n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(6n);
});

it("Should qualify Biome with 6 Forests across 3 legs", async function () {
  const signers = await ethers.getSigners();

  const owner = signers[0];
  const leg1 = signers[1];
  const leg2 = signers[2];
  const leg3 = signers[3];

  const forests = signers.slice(4, 10);

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  await rankReward.setSponsor(leg1.address, owner.address);
  await rankReward.setSponsor(leg2.address, owner.address);
  await rankReward.setSponsor(leg3.address, owner.address);

  await rankReward.setSponsor(forests[0].address, leg1.address);
  await rankReward.setSponsor(forests[1].address, leg1.address);

  await rankReward.setSponsor(forests[2].address, leg2.address);
  await rankReward.setSponsor(forests[3].address, leg2.address);

  await rankReward.setSponsor(forests[4].address, leg3.address);
  await rankReward.setSponsor(forests[5].address, leg3.address);

  for (const forest of forests) {
    await rankReward.setRank(
      forest.address,
      5
    );
  }

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(6n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(6n);
});

it("Should qualify Ecosphere with 8 Biomes across 4 legs", async function () {
  const signers = await ethers.getSigners();

  const owner = signers[0];
  const legs = signers.slice(1, 5);
  const biomes = signers.slice(5, 13);

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  // Create 4 direct legs
  for (const leg of legs) {
    await rankReward.setSponsor(
      leg.address,
      owner.address
    );
  }

  // Add 2 Biomes in every leg
  for (let i = 0; i < 8; i++) {
    const leg = legs[Math.floor(i / 2)];

    await rankReward.setSponsor(
      biomes[i].address,
      leg.address
    );

    await rankReward.setRank(
      biomes[i].address,
      6
    );
  }

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(7n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(7n);
});

it("Should qualify Genesis with 8 Ecospheres across 4 legs", async function () {
  const signers = await ethers.getSigners();

  const owner = signers[0];
  const legs = signers.slice(1, 5);
  const ecospheres = signers.slice(5, 13);

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);

  // Create 4 direct legs
  for (const leg of legs) {
    await rankReward.setSponsor(
      leg.address,
      owner.address
    );
  }

  // Add 2 Ecospheres in every leg
  for (let i = 0; i < 8; i++) {
    const leg = legs[Math.floor(i / 2)];

    await rankReward.setSponsor(
      ecospheres[i].address,
      leg.address
    );

    await rankReward.setRank(
      ecospheres[i].address,
      7
    );
  }

  await rankReward.updateRank(owner.address);

  expect(
    await rankReward.userRanks(owner.address)
  ).to.equal(8n);

  expect(
    await rankReward.getIncomeCapMultiplier(owner.address)
  ).to.equal(7n);
});

it("Should distribute rank income from downline ROI", async function () {
  const [owner, sponsor, user] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  // owner acts as core + reward contract for isolated test
  await rankReward.setCoreContract(owner.address);
  await rankReward.setRewardContract(owner.address);

  await rankReward.setSponsor(
    user.address,
    sponsor.address
  );

  // Sponsor = Seed Q1 → 10%
  await rankReward.setRank(
    sponsor.address,
    1
  );

  const roiAmount = 1000n;

  await rankReward.processRoiIncome(
    user.address,
    roiAmount
  );

  expect(
    await rankReward.rankIncome(sponsor.address)
  ).to.equal(100n);
});

it("Should distribute 10% same rank income", async function () {
  const [owner, sponsor, user] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);
  await rankReward.setRewardContract(owner.address);

  await rankReward.setSponsor(
    user.address,
    sponsor.address
  );

  // Both users = Seed rank
  await rankReward.setRank(sponsor.address, 1);
  await rankReward.setRank(user.address, 1);

  const totalIncome = 1000n;

  await rankReward.processSameRankIncome(
    user.address,
    totalIncome
  );

  expect(
    await rankReward.sameRankIncome(sponsor.address)
  ).to.equal(100n);
});

it("Should not distribute same rank income when ranks differ", async function () {
  const [owner, sponsor, user] =
    await ethers.getSigners();

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const rankReward = await ethers.deployContract(
    "RankReward",
    [await mockBTCB.getAddress()]
  );

  await rankReward.setCoreContract(owner.address);
  await rankReward.setRewardContract(owner.address);

  await rankReward.setSponsor(
    user.address,
    sponsor.address
  );

  // Sponsor = Sprout, User = Seed
  await rankReward.setRank(sponsor.address, 2);
  await rankReward.setRank(user.address, 1);

  await rankReward.processSameRankIncome(
    user.address,
    1000n
  );

  expect(
    await rankReward.sameRankIncome(sponsor.address)
  ).to.equal(0n);
});

it("Should distribute correct ROI income for every ecology rank", async function () {
  const signers = await ethers.getSigners();

  const owner = signers[0];
  const sponsor = signers[1];
  const user = signers[2];

  const mockBTCB =
    await ethers.deployContract("MockBTCB");

  const roiAmount = 10000n;

  const expectedRewards = [
    1000n, // Seed 10%
    1500n, // Sprout 15%
    2000n, // Sapling 20%
    2500n, // Canopy 25%
    3000n, // Forest 30%
    3500n, // Biome 35%
    4000n, // Ecosphere 40%
    4500n, // Genesis 45%
  ];

  for (let rank = 1; rank <= 8; rank++) {
    const rankReward = await ethers.deployContract(
      "RankReward",
      [await mockBTCB.getAddress()]
    );

    await rankReward.setCoreContract(owner.address);
    await rankReward.setRewardContract(owner.address);

    await rankReward.setSponsor(
      user.address,
      sponsor.address
    );

    await rankReward.setRank(
      sponsor.address,
      rank
    );

    await rankReward.processRoiIncome(
      user.address,
      roiAmount
    );

    expect(
      await rankReward.rankIncome(sponsor.address)
    ).to.equal(expectedRewards[rank - 1]);
  }
});
});