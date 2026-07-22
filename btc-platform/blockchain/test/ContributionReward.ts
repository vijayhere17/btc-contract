import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("ContributionReward", function () {
  it("Should distribute 5%, 3%, and 2% contribution income", async function () {
    const [owner, level3, level2, level1, user] =
      await ethers.getSigners();

    const contributionReward =
      await ethers.deployContract(
        "ContributionReward"
      );

    await contributionReward.setCoreContract(
      owner.address
    );

    // Sponsor structure:
    // Level3 -> Level2 -> Level1 -> User

    await contributionReward.setSponsor(
      level2.address,
      level3.address
    );

    await contributionReward.setSponsor(
      level1.address,
      level2.address
    );

    await contributionReward.setSponsor(
      user.address,
      level1.address
    );

    const contributionAmount = 10000n;

    await contributionReward.processContribution(
      user.address,
      contributionAmount
    );

    // Level 1 = 5%
    expect(
      await contributionReward.levelIncome(
        level1.address,
        1
      )
    ).to.equal(500n);

    // Level 2 = 3%
    expect(
      await contributionReward.levelIncome(
        level2.address,
        2
      )
    ).to.equal(300n);

    // Level 3 = 2%
    expect(
      await contributionReward.levelIncome(
        level3.address,
        3
      )
    ).to.equal(200n);

    expect(
      await contributionReward.contributionIncome(
        level1.address
      )
    ).to.equal(500n);

    expect(
      await contributionReward.contributionIncome(
        level2.address
      )
    ).to.equal(300n);

    expect(
      await contributionReward.contributionIncome(
        level3.address
      )
    ).to.equal(200n);
  });
});