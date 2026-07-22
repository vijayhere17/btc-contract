import { expect } from "chai";
import { network } from "hardhat";

const { ethers } = await network.connect();

describe("IncomeManager", function () {
  it("Should enforce 4X working income cap", async function () {
    const [owner, user] = await ethers.getSigners();

    const incomeManager =
      await ethers.deployContract("IncomeManager");

    // Authorize owner for testing
    await incomeManager.setAuthorizedContract(
      owner.address,
      true
    );

    // Principal = 1000
    await incomeManager.addPrincipal(
      user.address,
      1000
    );

    // Working cap should be 4000
    expect(
      await incomeManager.getWorkingIncomeCap(
        user.address
      )
    ).to.equal(4000n);

    // Record 3500 working income
    let accepted =
      await incomeManager.recordIncome.staticCall(
        user.address,
        3500,
        true
      );

    expect(accepted).to.equal(3500n);

    await incomeManager.recordIncome(
      user.address,
      3500,
      true
    );

    // Only 500 remaining
    accepted =
      await incomeManager.recordIncome.staticCall(
        user.address,
        1000,
        true
      );

    expect(accepted).to.equal(500n);

    await incomeManager.recordIncome(
      user.address,
      1000,
      true
    );

    expect(
      await incomeManager.workingIncome(
        user.address
      )
    ).to.equal(4000n);

    // Further working income should be rejected
    accepted =
      await incomeManager.recordIncome.staticCall(
        user.address,
        100,
        true
      );

    expect(accepted).to.equal(0n);
  });
});