import hre from "hardhat";

async function main() {
    const { ethers } = await hre.network.connect();

    console.log("Deploying contracts...\n");

    const [
        owner,
        user1,
        user2,
        user3,
        user4,
        user5
    ] = await ethers.getSigners();

    console.log("Owner :", owner.address);
    console.log("User1 :", user1.address);
    console.log("User2 :", user2.address);
    console.log("User3 :", user3.address);

    const mockBTCB =
    await ethers.deployContract(
        "MockBTCB"
    );

await mockBTCB.waitForDeployment();

console.log(
    "\nMockBTCB:",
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

const contributionReward =
    await ethers.deployContract(
        "ContributionReward"
    );

await contributionReward.waitForDeployment();

const contributionBooster =
    await ethers.deployContract(
        "ContributionBooster"
    );

await contributionBooster.waitForDeployment();

const communityBuilder =
    await ethers.deployContract(
        "CommunityBuilder"
    );

await communityBuilder.waitForDeployment();

console.log(
    "InterdependentReward:",
    await interdependentReward.getAddress()
);

console.log(
    "ContributionReward:",
    await contributionReward.getAddress()
);

console.log(
    "ContributionBooster:",
    await contributionBooster.getAddress()
);

console.log(
    "CommunityBuilder:",
    await communityBuilder.getAddress()
);
}

main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
});