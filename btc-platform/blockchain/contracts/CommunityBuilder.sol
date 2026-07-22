// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

interface ITreasuryCommunity {
    function communityBuilderFundBalance()
        external
        view
        returns (uint256);

    function payCommunityBuilder(
        address user,
        uint256 amount
    ) external;
}

interface IIncomeManager {
    function recordIncome(
        address user,
        uint256 amount,
        bool isWorkingIncome
    ) external returns (uint256);
}

contract CommunityBuilder {

    address public owner;
    address public rankRewardContract;

    ITreasuryCommunity public treasury;

    IIncomeManager public incomeManager;

    mapping(address => uint256) public userPoints;
    mapping(address => uint256) public communityIncome;

    uint256 public totalPoints;

    uint256 public currentRound;

    struct DistributionRound {
        uint256 fundAmount;
        uint256 totalPoints;
        uint256 rewardPerPoint;
        uint256 totalPaid;
        uint256 startedAt;
        bool isActive;
    }

    mapping(uint256 => DistributionRound)
        public distributionRounds;

    mapping(uint256 => mapping(address => bool))
        public roundClaimed;

    mapping(uint256 => mapping(address => uint256))
        public roundUserPoints;

    address[] public eligibleUsers;

    mapping(address => bool) public isEligibleUser;

    constructor(address _treasury) {
        require(
            _treasury != address(0),
            "Invalid treasury"
        );

        owner = msg.sender;

        treasury = ITreasuryCommunity(_treasury);
    }

    function setRankRewardContract(
        address _rankRewardContract
    ) external {
        require(msg.sender == owner, "Only owner");

        require(
            _rankRewardContract != address(0),
            "Invalid rank contract"
        );

        rankRewardContract = _rankRewardContract;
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

    function updateUserPoints(
        address user,
        uint256 points
    ) external {
        require(
            msg.sender == rankRewardContract,
            "Only rank contract"
        );

        require(user != address(0), "Invalid user");
        require(points <= 4, "Invalid points");

        uint256 oldPoints = userPoints[user];

        if (oldPoints == points) {
            return;
        }

        totalPoints =
            totalPoints -
            oldPoints +
            points;

        userPoints[user] = points;

        if (
            points > 0 &&
            !isEligibleUser[user]
        ) {
            isEligibleUser[user] = true;

            eligibleUsers.push(user);
        }
    }

    function startDistributionRound() external {
        require(msg.sender == owner, "Only owner");

        if (currentRound > 0) {
            require(
                !distributionRounds[currentRound]
                    .isActive,
                "Current round active"
            );
        }

        require(
            totalPoints > 0,
            "No community points"
        );

        uint256 fundAmount =
            treasury.communityBuilderFundBalance();

        require(
            fundAmount > 0,
            "No community fund"
        );

        currentRound += 1;

        uint256 rewardPerPoint =
            fundAmount / totalPoints;

        distributionRounds[currentRound] =
            DistributionRound({
                fundAmount: fundAmount,
                totalPoints: totalPoints,
                rewardPerPoint: rewardPerPoint,
                totalPaid: 0,
                startedAt: block.timestamp,
                isActive: true
            });

        for (
            uint256 i = 0;
            i < eligibleUsers.length;
            i++
        ) {
            address user = eligibleUsers[i];

            roundUserPoints[currentRound][user] =
                userPoints[user];
        }
    }

    function getPendingReward(
        address user
    ) public view returns (uint256) {
        if (currentRound == 0) {
            return 0;
        }

        DistributionRound memory round =
            distributionRounds[currentRound];

        if (!round.isActive) {
            return 0;
        }

        if (roundClaimed[currentRound][user]) {
            return 0;
        }

        uint256 points =
            roundUserPoints[currentRound][user];

        if (points == 0) {
            return 0;
        }

        return points * round.rewardPerPoint;
    }

    function claimCommunityReward() external {
        require(
            currentRound > 0,
            "No distribution round"
        );

        uint256 reward =
    getPendingReward(msg.sender);

require(
    reward > 0,
    "No community reward"
);

uint256 acceptedAmount = reward;

if (address(incomeManager) != address(0)) {
    acceptedAmount =
        incomeManager.recordIncome(
            msg.sender,
            reward,
            true
        );
}

require(
    acceptedAmount > 0,
    "Income cap reached"
);

roundClaimed[currentRound][msg.sender] =
    true;

communityIncome[msg.sender] +=
    acceptedAmount;

DistributionRound storage round =
    distributionRounds[currentRound];

round.totalPaid += acceptedAmount;

treasury.payCommunityBuilder(
    msg.sender,
    acceptedAmount
);
    }

    function closeDistributionRound() external {
        require(msg.sender == owner, "Only owner");

        require(
            currentRound > 0,
            "No distribution round"
        );

        DistributionRound storage round =
            distributionRounds[currentRound];

        require(
            round.isActive,
            "Round not active"
        );

        round.isActive = false;
    }

    function getEligibleUsersCount()
        external
        view
        returns (uint256)
    {
        return eligibleUsers.length;
    }
}