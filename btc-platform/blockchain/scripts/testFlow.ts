import hre from "hardhat";

async function main() {
    const { ethers } = await hre.network.connect();


    console.log("Deploying contracts...\n");

    const [owner, user1, user2, user3, user4, user5] =
    await ethers.getSigners();


    console.log("Owner :", owner.address);
    console.log("User1 :", user1.address);
    console.log("User2 :", user2.address);
    console.log("User3 :", user3.address);
    console.log("");

    const mockBTCB =
        await ethers.deployContract("MockBTCB");

    await mockBTCB.waitForDeployment();

    console.log(
        "MockBTCB:",
        await mockBTCB.getAddress()
    );

    const priceFeed =
        await ethers.deployContract(
            "MockBTCPriceFeed",
            [60000]
        );

    await priceFeed.waitForDeployment();

    console.log(
        "MockBTCPriceFeed:",
        await priceFeed.getAddress()
    );

    const core =
        await ethers.deployContract(
            "BTCPlanCore",
            [
                await mockBTCB.getAddress(),
                await priceFeed.getAddress(),
            ]
        );

    await core.waitForDeployment();

    console.log(
        "BTCPlanCore:",
        await core.getAddress()
    );

    const treasury =
        await ethers.deployContract(
            "TreasuryManager",
            [
                await mockBTCB.getAddress(),
            ]
        );

    await treasury.waitForDeployment();

    console.log(
        "Treasury:",
        await treasury.getAddress()
    );

    const rankReward =
        await ethers.deployContract(
            "RankReward",
            [
                await mockBTCB.getAddress(),
            ]
        );

    await rankReward.waitForDeployment();

    console.log(
        "RankReward:",
        await rankReward.getAddress()
    );

    const incomeManager =
        await ethers.deployContract(
            "IncomeManager"
        );

    await incomeManager.waitForDeployment();

    console.log(
        "IncomeManager:",
        await incomeManager.getAddress()
    );

    const interdependentReward =
        await ethers.deployContract(
            "InterdependentReward",
            [
                await mockBTCB.getAddress(),
            ]
        );

    await interdependentReward.waitForDeployment();

    console.log(
        "InterdependentReward:",
        await interdependentReward.getAddress()
    );

    const contributionReward =
        await ethers.deployContract(
            "ContributionReward"
        );

    await contributionReward.waitForDeployment();

    console.log(
        "ContributionReward:",
        await contributionReward.getAddress()
    );

    const contributionBooster =
        await ethers.deployContract(
            "ContributionBooster"
        );

    await contributionBooster.waitForDeployment();

    console.log(
        "ContributionBooster:",
        await contributionBooster.getAddress()
    );

    const communityBuilder =
        await ethers.deployContract(
            "CommunityBuilder",
            [
                await treasury.getAddress(),
            ]
        );

    await communityBuilder.waitForDeployment();

    console.log(
        "CommunityBuilder:",
        await communityBuilder.getAddress()
    );

    await core.setTreasury(
    await treasury.getAddress()
);

await core.setRankReward(
    await rankReward.getAddress()
);

await core.setContributionReward(
    await contributionReward.getAddress()
);

await core.setContributionBooster(
    await contributionBooster.getAddress()
);

await core.setInterdependentReward(
    await interdependentReward.getAddress()
);

await core.setIncomeManager(
    await incomeManager.getAddress()
);

await treasury.setCoreContract(
    await core.getAddress()
);

await treasury.setRewardContract(
    await interdependentReward.getAddress()
);

await treasury.setCommunityBuilderContract(
    await communityBuilder.getAddress()
);

await rankReward.setCoreContract(
    await core.getAddress()
);

await rankReward.setRewardContract(
    await interdependentReward.getAddress()
);

await rankReward.setIncomeManager(
    await incomeManager.getAddress()
);

await rankReward.setCommunityBuilder(
    await communityBuilder.getAddress()
);

await incomeManager.setRankReward(
    await rankReward.getAddress()
);

await incomeManager.setAuthorizedContract(
    await interdependentReward.getAddress(),
    true
);

await incomeManager.setAuthorizedContract(
    await contributionReward.getAddress(),
    true
);

await incomeManager.setAuthorizedContract(
    await contributionBooster.getAddress(),
    true
);

await incomeManager.setAuthorizedContract(
    await communityBuilder.getAddress(),
    true
);

await incomeManager.setAuthorizedContract(
    await rankReward.getAddress(),
    true
);

await incomeManager.setAuthorizedContract(
    await core.getAddress(),
    true
);


await interdependentReward.setCoreContract(
    await core.getAddress()
);

await interdependentReward.setTreasury(
    await treasury.getAddress()
);

await interdependentReward.setRankReward(
    await rankReward.getAddress()
);

await interdependentReward.setIncomeManager(
    await incomeManager.getAddress()
);

await contributionReward.setCoreContract(
    await core.getAddress()
);

await contributionReward.setIncomeManager(
    await incomeManager.getAddress()
);


await contributionBooster.setCoreContract(
    await core.getAddress()
);

await contributionBooster.setIncomeManager(
    await incomeManager.getAddress()
);

await communityBuilder.setRankRewardContract(
    await rankReward.getAddress()
);

await communityBuilder.setIncomeManager(
    await incomeManager.getAddress()
);

console.log("\n✅ All contracts wired successfully!");

const amount =
    ethers.parseUnits("10000", 18);

await mockBTCB.transfer(
    user1.address,
    amount
);

await mockBTCB.transfer(
    user2.address,
    amount
);

await mockBTCB.transfer(
    user3.address,
    amount
);

await mockBTCB.transfer(
    user4.address,
    amount
);

console.log("\nBTCB Distributed");

console.log(
    "User1:",
    (
        await mockBTCB.balanceOf(
            user1.address
        )
    ).toString()
);

console.log(
    "User2:",
    (
        await mockBTCB.balanceOf(
            user2.address
        )
    ).toString()
);

console.log(
    "User3:",
    (
        await mockBTCB.balanceOf(
            user3.address
        )
    ).toString()
);

console.log(
    "User4:",
    (
        await mockBTCB.balanceOf(
            user4.address
        )
    ).toString()
);

const approveAmount =
    ethers.parseUnits("100000", 18);

await mockBTCB
    .connect(user1)
    .approve(
        await core.getAddress(),
        approveAmount
    );

await mockBTCB
    .connect(user2)
    .approve(
        await core.getAddress(),
        approveAmount
    );

await mockBTCB
    .connect(user3)
    .approve(
        await core.getAddress(),
        approveAmount
    );

await mockBTCB
    .connect(user4)
    .approve(
        await core.getAddress(),
        approveAmount
    );

console.log("\nBTCB Approved");

console.log(
    "User1 Allowance:",
    (
        await mockBTCB.allowance(
            user1.address,
            await core.getAddress()
        )
    ).toString()
);

console.log(
    "User2 Allowance:",
    (
        await mockBTCB.allowance(
            user2.address,
            await core.getAddress()
        )
    ).toString()
);

console.log(
    "User3 Allowance:",
    (
        await mockBTCB.allowance(
            user3.address,
            await core.getAddress()
        )
    ).toString()
);

console.log(
    "User4 Allowance:",
    (
        await mockBTCB.allowance(
            user4.address,
            await core.getAddress()
        )
    ).toString()
);

await core
    .connect(user1)
    .register(owner.address);

await core
    .connect(user2)
    .register(user1.address);

await core
    .connect(user3)
    .register(user2.address);

await core
    .connect(user4)
    .register(user1.address);

console.log("\nUsers Registered");

console.log(
    "User1:",
    await core.users(user1.address)
);

console.log(
    "User2:",
    await core.users(user2.address)
);

console.log(
    "User3:",
    await core.users(user3.address)
);

console.log(
    "User4:",
    await core.users(user4.address)
);

await core
    .connect(user1)
    .activatePackage(1000);

console.log("\nUser1 Activated $1000 Package");

const user1Data =
    await core.users(user1.address);

console.log(
    "Package:",
    user1Data.packageAmount.toString()
);

console.log(
    "Upgrade Count:",
    user1Data.upgradeCount.toString()
);

console.log(
    "Treasury BTCB:",
    (
        await mockBTCB.balanceOf(
            await treasury.getAddress()
        )
    ).toString()
);

console.log(
    "Interdependent Fund:",
    (
        await treasury.interdependentFundBalance()
    ).toString()
);

console.log(
    "Reserve Fund:",
    (
        await treasury.reserveFundBalance()
    ).toString()
);

console.log(
    "Community Fund:",
    (
        await treasury.communityBuilderFundBalance()
    ).toString()
);

console.log(
    "Working Fund:",
    (
        await treasury.workingFundBalance()
    ).toString()
);

await core
    .connect(user2)
    .activatePackage(1000);

console.log("\nUser2 Activated $1000 Package");

console.log(
    "User1 Contribution Income:",
    (
        await contributionReward.contributionIncome(
            user1.address
        )
    ).toString()
);

await core
    .connect(user4)
    .activatePackage(1000);

console.log("\nUser4 Activated $1000 Package");

console.log(
    "User1 Working Income:",
    (
        await incomeManager.workingIncome(
            user1.address
        )
    ).toString()
);

console.log(
    "Working Fund Remaining:",
    (
        await treasury.workingFundBalance()
    ).toString()
);


await core
    .connect(user3)
    .activatePackage(3000);

console.log("\nUser3 Activated $3000 Package");

console.log(
    "User2 Contribution:",
    (
        await contributionReward.contributionIncome(
            user2.address
        )
    ).toString()
);

console.log(
    "User1 Contribution:",
    (
        await contributionReward.contributionIncome(
            user1.address
        )
    ).toString()
);

console.log(
    "Owner Contribution:",
    (
        await contributionReward.contributionIncome(
            owner.address
        )
    ).toString()
);

console.log(
    "Working Fund:",
    (
        await treasury.workingFundBalance()
    ).toString()
);

// await ethers.provider.send(
//     "evm_increaseTime",
//     [24 * 60 * 60]
// );

// await ethers.provider.send(
//     "hardhat_mine",
//     ["0x1"]
// );

// const latestBlock =
//     await ethers.provider.getBlock("latest");

// console.log(
//     "Latest Block Timestamp:",
//     latestBlock?.timestamp
// );

// console.log("\n1 Day Passed");

// console.log("\n========== ROI DEBUG ==========");

// const roiAccount =
//     await interdependentReward.roiAccounts(
//         user1.address
//     );

// console.log(
//     "Principal:",
//     roiAccount.principal.toString()
// );

// console.log(
//     "ROI Earned:",
//     roiAccount.roiEarned.toString()
// );

// console.log(
//     "Total Earned:",
//     roiAccount.totalEarned.toString()
// );

// console.log(
//     "Last Claim:",
//     roiAccount.lastClaimAt.toString()
// );

// console.log(
//     "Is Active:",
//     roiAccount.isActive
// );

// console.log(
//     "Total Active Principal:",
//     (
//         await interdependentReward.totalActivePrincipal()
//     ).toString()
// );

// console.log(
//     "Daily Budget:",
//     (
//         await treasury.getAvailableDailyRoiBudget()
//     ).toString()
// );

// console.log(
//     "Current ROI BPS:",
//     (
//         await interdependentReward.calculateDailyRoiBps()
//     ).toString()
// );

// console.log(
//     "Pending ROI:",
//     (
//         await interdependentReward.getPendingRoi(
//             user1.address
//         )
//     ).toString()
// );

// console.log("===============================\n");

// const debug =
//     await interdependentReward.debugDaysPassed(
//         user1.address
//     );

// console.log("Current Time :", debug[0].toString());
// console.log("Last Claim   :", debug[1].toString());
// console.log("Days Passed  :", debug[2].toString());

// await interdependentReward
//     .connect(user1)
//     .claimRoi();

// await interdependentReward
//     .connect(user2)
//     .claimRoi();

// console.log("\nUser2 Claimed ROI");

// await interdependentReward
//     .connect(user3)
//     .claimRoi();

// console.log("\nUser3 Claimed ROI");

// console.log(
//     "\nUser1 Rank Income:",
//     (
//         await rankReward.rankIncome(
//             user1.address
//         )
//     ).toString()
// );

// console.log(
//     "User2 Rank Income:",
//     (
//         await rankReward.rankIncome(
//             user2.address
//         )
//     ).toString()
// );

// console.log(
//     "User3 Rank Income:",
//     (
//         await rankReward.rankIncome(
//             user3.address
//         )
//     ).toString()
// );

// await rankReward.updateRank(user1.address);
// await rankReward.updateRank(user2.address);
// await rankReward.updateRank(user3.address);

// console.log(
//     "User1 Rank:",
//     (await rankReward.userRanks(user1.address)).toString()
// );

// console.log(
//     "User2 Rank:",
//     (await rankReward.userRanks(user2.address)).toString()
// );

// console.log(
//     "User3 Rank:",
//     (await rankReward.userRanks(user3.address)).toString()
// );

// console.log("\nUser1 Claimed ROI");

// console.log(
//     "ROI Earned:",
//     (
//         await interdependentReward.roiAccounts(
//             user1.address
//         )
//     ).roiEarned.toString()
// );

// console.log(
//     "Interdependent Fund:",
//     (
//         await treasury.interdependentFundBalance()
//     ).toString()
// );

// console.log(
//     "User1 ROI Income:",
//     (
//         await incomeManager.roiIncome(
//             user1.address
//         )
//     ).toString()
// );

// console.log(
//     "Contribution Income:",
//     (
//         await contributionReward.contributionIncome(
//             user1.address
//         )
//     ).toString()
// );

// const booster =
//     await contributionBooster.boosterAccounts(
//         user1.address
//     );

// console.log(
//     "Booster Income:",
//     booster.boosterIncome.toString()
// );

// console.log(
//     "Booster Qualified:",
//     booster.qualified
// );

// console.log(
//     "Booster Expires:",
//     booster.boosterExpiresAt.toString()
// );

// await ethers.provider.send(
//     "evm_increaseTime",
//     [31 * 24 * 60 * 60]
// );

// await ethers.provider.send(
//     "hardhat_mine",
//     ["0x1"]
// );

// console.log("\n========== 31 DAYS PASSED ==========\n");

// await mockBTCB.transfer(
//     user5.address,
//     amount
// );

// await mockBTCB
//     .connect(user5)
//     .approve(
//         await core.getAddress(),
//         approveAmount
//     );

// await core
//     .connect(user5)
//     .register(user1.address);

// console.log("User5 Registered");

// await core
//     .connect(user5)
//     .activatePackage(1000);

// console.log("User5 Activated");

// const boosterAfter =
//     await contributionBooster.boosterAccounts(
//         user1.address
//     );

// console.log(
//     "Contribution Income After Expiry:",
//     (
//         await contributionReward.contributionIncome(
//             user1.address
//         )
//     ).toString()
// );

// console.log(
//     "Booster Income After Expiry:",
//     boosterAfter.boosterIncome.toString()
// );

// console.log(
//     "Booster Active:",
//     await contributionBooster.isBoosterActive(
//         user1.address
//     )
// );

await rankReward.updateRank(user1.address);

console.log(
    "User1 Rank:",
    (
        await rankReward.userRanks(user1.address)
    ).toString()
);

await ethers.provider.send(
    "evm_increaseTime",
    [24 * 60 * 60]
);

await ethers.provider.send(
    "hardhat_mine",
    ["0x1"]
);

await interdependentReward
    .connect(user2)
    .claimRoi();

    console.log(
    "Before User2 ROI:",
    (
        await rankReward.rankIncome(user1.address)
    ).toString()
);

console.log(
    "After User2 ROI:",
    (
        await rankReward.rankIncome(user1.address)
    ).toString()
);

console.log("\nUser2 Claimed ROI");

await interdependentReward
    .connect(user3)
    .claimRoi();

    console.log(
    "After User3 ROI:",
    (
        await rankReward.rankIncome(user1.address)
    ).toString()
);

console.log("\nUser3 Claimed ROI");

console.log(
    "User1 Rank Income:",
    (
        await rankReward.rankIncome(
            user1.address
        )
    ).toString()
);

console.log(
    "User2 Rank Income:",
    (
        await rankReward.rankIncome(
            user2.address
        )
    ).toString()
);

console.log(
    "User1 Rank Income:",
    (
        await rankReward.rankIncome(
            user1.address
        )
    ).toString()
);



    console.log("\nAll contracts deployed successfully.");
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});