// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface ICommunityBuilder {
    function updateUserPoints(
        address user,
        uint256 points
    ) external;
}

interface IIncomeManager {
    function recordIncome(
        address user,
        uint256 amount,
        bool isWorkingIncome
    ) external returns (uint256);
}

contract RankReward {

    IERC20 public btcbToken;

    address public owner;
    address public coreContract;
    address public rewardContract;
    ICommunityBuilder public communityBuilder;
    IIncomeManager public incomeManager;

    enum Rank {
        None,
        Seed,
        Sprout,
        Sapling,
        Canopy,
        Forest,
        Biome,
        Ecosphere,
        Genesis
    }

    mapping(address => Rank) public userRanks;

    mapping(Rank => uint256) public rankRewardBps;

    mapping(address => address) public sponsors;

    mapping(address => uint256) public rankIncome;

    mapping(address => uint256) public sameRankIncome;

    mapping(address => uint256) public directCount;

mapping(address => uint256) public groupVolume;

mapping(address => uint256) public personalVolume;

mapping(address => mapping(address => uint256)) public legVolume;

mapping(address => address[]) public directUsers;

mapping(address => uint256) public maxLegVolume;

mapping(
    address => mapping(address => mapping(Rank => uint256))
) public legRankCount;

uint256 public constant SAME_RANK_REWARD_BPS = 1000;

    constructor(address _btcbToken) {
        owner = msg.sender;

        btcbToken = IERC20(_btcbToken);

        rankRewardBps[Rank.Seed] = 1000;
        rankRewardBps[Rank.Sprout] = 1500;
        rankRewardBps[Rank.Sapling] = 2000;
        rankRewardBps[Rank.Canopy] = 2500;
        rankRewardBps[Rank.Forest] = 3000;
        rankRewardBps[Rank.Biome] = 3500;
        rankRewardBps[Rank.Ecosphere] = 4000;
        rankRewardBps[Rank.Genesis] = 4500;
    }

    function setCoreContract(
        address _coreContract
    ) external {
        require(msg.sender == owner, "Only owner");
        require(
            _coreContract != address(0),
            "Invalid core contract"
        );

        coreContract = _coreContract;
    }

    function setRewardContract(
        address _rewardContract
    ) external {
        require(msg.sender == owner, "Only owner");
        require(
            _rewardContract != address(0),
            "Invalid reward contract"
        );

        rewardContract = _rewardContract;
    }

    function setSponsor(
        address user,
        address sponsor
    ) external {
        require(
            msg.sender == coreContract,
            "Only core contract"
        );

        require(
            user != address(0),
            "Invalid user"
        );

        require(
            sponsors[user] == address(0),
            "Sponsor already set"
        );

        sponsors[user] = sponsor;

        if (sponsor != address(0)) {
    directCount[sponsor] += 1;
    directUsers[sponsor].push(user);
}
    }

    function setRank(
    address user,
    Rank rank
) external {
    require(msg.sender == owner, "Only owner");
    require(user != address(0), "Invalid user");
    require(rank != Rank.None, "Invalid rank");
    require(rank > userRanks[user], "Rank must increase");

    promoteRank(user, rank);
}

    function getIncomeCapMultiplier(
    address user
) external view returns (uint256) {
    Rank rank = userRanks[user];

    if (rank >= Rank.Ecosphere) {
        return 7;
    }

    if (rank >= Rank.Forest) {
        return 6;
    }

    if (rank >= Rank.Sapling) {
        return 5;
    }

    return 3;
}

    function processRoiIncome(
    address user,
    uint256 roiAmount
) external {
    require(
        msg.sender == rewardContract,
        "Only reward contract"
    );

    require(user != address(0), "Invalid user");
    require(roiAmount > 0, "Invalid ROI amount");

    address currentSponsor = sponsors[user];

    uint256 highestPaidBps = 0;

    while (currentSponsor != address(0)) {

        Rank currentRank =
            userRanks[currentSponsor];

        if (currentRank != Rank.None) {

            uint256 currentBps =
                rankRewardBps[currentRank];

            if (currentBps > highestPaidBps) {

                uint256 differenceBps =
                    currentBps - highestPaidBps;

                uint256 rewardAmount =
                    (roiAmount * differenceBps) / 10000;

                uint256 acceptedAmount =
                    rewardAmount;

                if (
                    address(incomeManager) !=
                    address(0)
                ) {
                    acceptedAmount =
                        incomeManager.recordIncome(
                            currentSponsor,
                            rewardAmount,
                            true
                        );
                }

                if (acceptedAmount > 0) {
                    rankIncome[currentSponsor] +=
                        acceptedAmount;
                }

                highestPaidBps = currentBps;
            }
        }

        currentSponsor =
            sponsors[currentSponsor];
    }
}

   function processSameRankIncome(
    address user,
    uint256 totalIncome
) external {
    require(
        msg.sender == rewardContract,
        "Only reward contract"
    );

    require(user != address(0), "Invalid user");
    require(totalIncome > 0, "Invalid income");

    address sponsor = sponsors[user];

    if (sponsor == address(0)) {
        return;
    }

    Rank userRank = userRanks[user];
    Rank sponsorRank = userRanks[sponsor];

    if (
        userRank == Rank.None ||
        userRank != sponsorRank
    ) {
        return;
    }

    uint256 rewardAmount =
        (totalIncome * SAME_RANK_REWARD_BPS) / 10000;

    uint256 acceptedAmount = rewardAmount;

if (address(incomeManager) != address(0)) {
    acceptedAmount =
        incomeManager.recordIncome(
            sponsor,
            rewardAmount,
            true
        );
}

if (acceptedAmount > 0) {
    sameRankIncome[sponsor] += acceptedAmount;
}
}


function setCommunityBuilder(
    address _communityBuilder
) external {
    require(msg.sender == owner, "Only owner");

    require(
        _communityBuilder != address(0),
        "Invalid community builder"
    );

    communityBuilder =
        ICommunityBuilder(_communityBuilder);
}

function setIncomeManager(
    address _incomeManager
) external {
    require(msg.sender == owner, "Only owner");

    require(
        _incomeManager != address(0),
        "Invalid income manager"
    );

    incomeManager =
        IIncomeManager(_incomeManager);
}

function recordPackageVolume(
    address user,
    uint256 volume
) external {
    require(msg.sender == coreContract, "Only core contract");
    require(user != address(0), "Invalid user");
    require(volume > 0, "Invalid volume");

    personalVolume[user] += volume;

   address currentUser = user;
address currentSponsor = sponsors[user];

while (currentSponsor != address(0)) {
    groupVolume[currentSponsor] += volume;

    legVolume[currentSponsor][currentUser] += volume;

    if (
    legVolume[currentSponsor][currentUser] >
    maxLegVolume[currentSponsor]
) {
    maxLegVolume[currentSponsor] =
        legVolume[currentSponsor][currentUser];
}

    currentUser = currentSponsor;
    currentSponsor = sponsors[currentSponsor];
}

address currentUserToCheck = user;

while (currentUserToCheck != address(0)) {
    updateRank(currentUserToCheck);
    currentUserToCheck = sponsors[currentUserToCheck];
}
}

function checkSeedQualification(
    address user
) public view returns (bool) {
    if (directCount[user] < 2) {
        return false;
    }

    if (maxLegVolume[user] < 250) {
        return false;
    }

    if (groupVolume[user] < 500) {
        return false;
    }

    return true;
}

function checkSproutQualification(
    address user
) public view returns (bool) {
    if (directCount[user] < 3) {
        return false;
    }

    if (groupVolume[user] < 5000) {
        return false;
    }

    uint256 leg2000Count = 0;
    uint256 leg1000Count = 0;

    address[] memory directs = directUsers[user];

    for (uint256 i = 0; i < directs.length; i++) {
        uint256 volume = legVolume[user][directs[i]];

        if (volume >= 2000) {
            leg2000Count++;
        } else if (volume >= 1000) {
            leg1000Count++;
        }
    }

    return (
        leg2000Count >= 2 &&
        leg2000Count + leg1000Count >= 3
    );
}

function checkSaplingQualification(
    address user
) public view returns (bool) {
    if (directCount[user] < 4) {
        return false;
    }

    if (groupVolume[user] < 20000) {
        return false;
    }

    uint256 leg10000Count = 0;
    uint256 leg5000Count = 0;
    uint256 leg3000Count = 0;
    uint256 leg2000Count = 0;

    address[] memory directs = directUsers[user];

    for (uint256 i = 0; i < directs.length; i++) {
        uint256 volume = legVolume[user][directs[i]];

        if (volume >= 10000) {
            leg10000Count++;
        } else if (volume >= 5000) {
            leg5000Count++;
        } else if (volume >= 3000) {
            leg3000Count++;
        } else if (volume >= 2000) {
            leg2000Count++;
        }
    }

    return (
        leg10000Count >= 1 &&
        leg10000Count + leg5000Count >= 2 &&
        leg10000Count + leg5000Count + leg3000Count >= 3 &&
        leg10000Count +
            leg5000Count +
            leg3000Count +
            leg2000Count >= 4
    );
}

function countDirectRank(
    address user,
    Rank requiredRank
) public view returns (uint256) {
    uint256 count = 0;

    address[] memory directs = directUsers[user];

    for (uint256 i = 0; i < directs.length; i++) {
        if (userRanks[directs[i]] >= requiredRank) {
            count++;
        }
    }

    return count;
}

function checkCanopyQualification(
    address user
) public view returns (bool) {
    uint256 directSaplings = countDirectRank(
        user,
        Rank.Sapling
    );

    // Condition 1: 3 Direct Saplings
    if (directSaplings >= 3) {
        return true;
    }

    // Condition 2: 6 Saplings across minimum 3 legs
    uint256 totalSaplings = 0;
    uint256 qualifiedLegs = 0;

    address[] memory directs = directUsers[user];

    for (uint256 i = 0; i < directs.length; i++) {
        uint256 saplingCount =
            legRankCount[user][directs[i]][Rank.Sapling];

        if (saplingCount > 0) {
            qualifiedLegs++;
            totalSaplings += saplingCount;
        }
    }

    return (
        totalSaplings >= 6 &&
        qualifiedLegs >= 3
    );
}

function checkForestQualification(
    address user
) public view returns (bool) {
    uint256 directCanopies = countDirectRank(
        user,
        Rank.Canopy
    );

    // Condition 1: 3 Direct Canopy
    if (directCanopies >= 3) {
        return true;
    }

    // Condition 2: 6 Canopy across 3 legs
    uint256 totalCanopies = 0;
    uint256 qualifiedLegs = 0;

    address[] memory directs = directUsers[user];

    for (uint256 i = 0; i < directs.length; i++) {
        uint256 canopyCount =
            legRankCount[user][directs[i]][Rank.Canopy];

        if (canopyCount > 0) {
            qualifiedLegs++;
            totalCanopies += canopyCount;
        }
    }

    return (
        totalCanopies >= 6 &&
        qualifiedLegs >= 3
    );
}

function checkBiomeQualification(
    address user
) public view returns (bool) {
    uint256 directForests = countDirectRank(
        user,
        Rank.Forest
    );

    // Condition 1: 3 Direct Forest
    if (directForests >= 3) {
        return true;
    }

    // Condition 2: 6 Forest across minimum 3 legs
    uint256 totalForests = 0;
    uint256 qualifiedLegs = 0;

    address[] memory directs = directUsers[user];

    for (uint256 i = 0; i < directs.length; i++) {
        uint256 forestCount =
            legRankCount[user][directs[i]][Rank.Forest];

        if (forestCount > 0) {
            qualifiedLegs++;
            totalForests += forestCount;
        }
    }

    return (
        totalForests >= 6 &&
        qualifiedLegs >= 3
    );
}

function checkEcosphereQualification(
    address user
) public view returns (bool) {
    uint256 directBiomes = countDirectRank(
        user,
        Rank.Biome
    );

    // Condition 1: 4 Direct Biome
    if (directBiomes >= 4) {
        return true;
    }

    // Condition 2: 8 Biome across minimum 4 legs
    uint256 totalBiomes = 0;
    uint256 qualifiedLegs = 0;

    address[] memory directs = directUsers[user];

    for (uint256 i = 0; i < directs.length; i++) {
        uint256 biomeCount =
            legRankCount[user][directs[i]][Rank.Biome];

        if (biomeCount > 0) {
            qualifiedLegs++;
            totalBiomes += biomeCount;
        }
    }

    return (
        totalBiomes >= 8 &&
        qualifiedLegs >= 4
    );
}

function checkGenesisQualification(
    address user
) public view returns (bool) {
    uint256 directEcospheres = countDirectRank(
        user,
        Rank.Ecosphere
    );

    // Condition 1: 4 Direct Ecosphere
    if (directEcospheres >= 4) {
        return true;
    }

    // Condition 2: 8 Ecosphere across minimum 4 legs
    uint256 totalEcospheres = 0;
    uint256 qualifiedLegs = 0;

    address[] memory directs = directUsers[user];

    for (uint256 i = 0; i < directs.length; i++) {
        uint256 ecosphereCount =
            legRankCount[user][directs[i]][Rank.Ecosphere];

        if (ecosphereCount > 0) {
            qualifiedLegs++;
            totalEcospheres += ecosphereCount;
        }
    }

    return (
        totalEcospheres >= 8 &&
        qualifiedLegs >= 4
    );
}

function promoteRank(
    address user,
    Rank newRank
) internal {
    Rank oldRank = userRanks[user];

    if (newRank <= oldRank) {
        return;
    }

    userRanks[user] = newRank;

    syncCommunityPoints(user);

    for (
        uint256 rankValue = uint256(oldRank) + 1;
        rankValue <= uint256(newRank);
        rankValue++
    ) {
        updateUplineLegRankCount(
            user,
            Rank(rankValue)
        );
    }
}

function syncCommunityPoints(
    address user
) internal {
    if (address(communityBuilder) == address(0)) {
        return;
    }

    Rank rank = userRanks[user];

    uint256 points = 0;

    if (rank == Rank.Forest) {
        points = 1;
    } else if (rank == Rank.Biome) {
        points = 2;
    } else if (rank == Rank.Ecosphere) {
        points = 3;
    } else if (rank == Rank.Genesis) {
        points = 4;
    }

    communityBuilder.updateUserPoints(
        user,
        points
    );
}

function updateRank(address user) public {
    if (
        userRanks[user] < Rank.Genesis &&
        checkGenesisQualification(user)
    ) {
        promoteRank(user, Rank.Genesis);
        return;
    }

    if (
        userRanks[user] < Rank.Ecosphere &&
        checkEcosphereQualification(user)
    ) {
        promoteRank(user, Rank.Ecosphere);
        return;
    }

    if (
        userRanks[user] < Rank.Biome &&
        checkBiomeQualification(user)
    ) {
        promoteRank(user, Rank.Biome);
        return;
    }

    if (
        userRanks[user] < Rank.Forest &&
        checkForestQualification(user)
    ) {
        promoteRank(user, Rank.Forest);
        return;
    }

    if (
        userRanks[user] < Rank.Canopy &&
        checkCanopyQualification(user)
    ) {
        promoteRank(user, Rank.Canopy);
        return;
    }

    if (
        userRanks[user] < Rank.Sapling &&
        checkSaplingQualification(user)
    ) {
        promoteRank(user, Rank.Sapling);
        return;
    }

    if (
        userRanks[user] < Rank.Sprout &&
        checkSproutQualification(user)
    ) {
        promoteRank(user, Rank.Sprout);
        return;
    }

    if (
        userRanks[user] < Rank.Seed &&
        checkSeedQualification(user)
    ) {
        promoteRank(user, Rank.Seed);
    }
}

function updateUplineLegRankCount(
    address user,
    Rank rank
) internal {
    address currentUser = user;
    address currentSponsor = sponsors[user];

    while (currentSponsor != address(0)) {
        legRankCount[currentSponsor][currentUser][rank] += 1;

        currentUser = currentSponsor;
        currentSponsor = sponsors[currentSponsor];
    }
}
}