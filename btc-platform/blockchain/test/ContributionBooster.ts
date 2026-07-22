import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("ContributionBooster", function () {
  it("Should activate booster and give 10% direct contribution reward", async function () {
    const [owner, sponsor, user] =
      await ethers.getSigners();

    const booster = await ethers.deployContract(
      "ContributionBooster"
    );

    await booster.setCoreContract(owner.address);

    // Register sponsor and direct user
    await booster.registerUser(
      sponsor.address,
      ethers.ZeroAddress
    );

    await booster.registerUser(
      user.address,
      sponsor.address
    );

    // Sponsor activates 1000 package within 30 days
    await booster.processPackage(
      sponsor.address,
      1000
    );

    expect(
      await booster.isBoosterActive(sponsor.address)
    ).to.equal(true);

    // Direct user contributes 10000 units
    await booster.processDirectContribution(
      user.address,
      10000n
    );

    // Sponsor gets 10% = 1000
    const sponsorAccount =
      await booster.boosterAccounts(
        sponsor.address
      );

    expect(
      sponsorAccount.boosterIncome
    ).to.equal(1000n);
  });

  it("Should not qualify booster after 30 days from joining", async function () {
  const [owner, user] = await ethers.getSigners();

  const booster = await ethers.deployContract(
    "ContributionBooster"
  );

  await booster.setCoreContract(owner.address);

  await booster.registerUser(
    user.address,
    ethers.ZeroAddress
  );

  await ethers.provider.send(
    "evm_increaseTime",
    [31 * 24 * 60 * 60]
  );

  await ethers.provider.send("evm_mine", []);

  await booster.processPackage(
    user.address,
    1000
  );

  expect(
    await booster.isBoosterActive(user.address)
  ).to.equal(false);
});

it("Should stop 10% booster income after booster expires", async function () {
  const [owner, sponsor, user] =
    await ethers.getSigners();

  const booster = await ethers.deployContract(
    "ContributionBooster"
  );

  await booster.setCoreContract(owner.address);

  await booster.registerUser(
    sponsor.address,
    ethers.ZeroAddress
  );

  await booster.registerUser(
    user.address,
    sponsor.address
  );

  await booster.processPackage(
    sponsor.address,
    1000
  );

  await ethers.provider.send(
    "evm_increaseTime",
    [31 * 24 * 60 * 60]
  );

  await ethers.provider.send("evm_mine", []);

  await booster.processDirectContribution(
    user.address,
    10000n
  );

  const sponsorAccount =
    await booster.boosterAccounts(
      sponsor.address
    );

  expect(
    sponsorAccount.boosterIncome
  ).to.equal(0n);

  expect(
    await booster.isBoosterActive(sponsor.address)
  ).to.equal(false);
});
});