// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

interface IIncomeManager {
    function recordIncome(
        address user,
        uint256 amount,
        bool isWorkingIncome
    ) external returns (uint256);
}

contract ContributionReward {

    address public owner;
    address public coreContract;

    IIncomeManager public incomeManager;

    uint256 public constant LEVEL_1_BPS = 500; // 5%
    uint256 public constant LEVEL_2_BPS = 300; // 3%
    uint256 public constant LEVEL_3_BPS = 200; // 2%

    mapping(address => address) public sponsors;

    mapping(address => uint256)
        public contributionIncome;

    mapping(address => mapping(uint256 => uint256))
        public levelIncome;

    constructor() {
        owner = msg.sender;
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


    function setSponsor(
        address user,
        address sponsor
    ) external {
        require(
            msg.sender == coreContract,
            "Only core contract"
        );

        require(user != address(0), "Invalid user");

        require(
            sponsors[user] == address(0),
            "Sponsor already set"
        );

        sponsors[user] = sponsor;
    }

    function processContribution(
        address user,
        uint256 amount
    ) external {
        require(
            msg.sender == coreContract,
            "Only core contract"
        );

        require(user != address(0), "Invalid user");
        require(amount > 0, "Invalid amount");

        address currentSponsor = sponsors[user];

        uint256[3] memory rewardBps = [
            LEVEL_1_BPS,
            LEVEL_2_BPS,
            LEVEL_3_BPS
        ];

        for (
            uint256 level = 1;
            level <= 3;
            level++
        ) {
            if (currentSponsor == address(0)) {
                break;
            }

            uint256 rewardAmount =
                (
                    amount *
                    rewardBps[level - 1]
                ) / 10000;

            uint256 acceptedAmount = rewardAmount;

if (address(incomeManager) != address(0)) {
    acceptedAmount =
        incomeManager.recordIncome(
            currentSponsor,
            rewardAmount,
            true
        );
}

if (acceptedAmount > 0) {
    contributionIncome[currentSponsor]
        += acceptedAmount;

    levelIncome[currentSponsor][level]
        += acceptedAmount;
}

            currentSponsor =
                sponsors[currentSponsor];
        }
    }
}