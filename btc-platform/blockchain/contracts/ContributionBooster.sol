// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

interface IIncomeManager {
    function recordIncome(
        address user,
        uint256 amount,
        bool isWorkingIncome
    ) external returns (uint256);
}

contract ContributionBooster {

    address public owner;
    address public coreContract;
    IIncomeManager public incomeManager;

    uint256 public constant BOOSTER_REWARD_BPS = 500; // Extra 5%
    uint256 public constant QUALIFICATION_PERIOD = 30 days;
    uint256 public constant BOOSTER_PERIOD = 30 days;

    struct BoosterAccount {
        uint256 joinedAt;
        uint256 boosterActivatedAt;
        uint256 boosterExpiresAt;
        uint256 boosterIncome;
        bool qualified;
    }

    mapping(address => BoosterAccount)
        public boosterAccounts;

    mapping(address => address) public sponsors;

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

    function registerUser(
        address user,
        address sponsor
    ) external {
        require(
            msg.sender == coreContract,
            "Only core contract"
        );

        require(user != address(0), "Invalid user");

        require(
            boosterAccounts[user].joinedAt == 0,
            "User already registered"
        );

        boosterAccounts[user].joinedAt =
            block.timestamp;

        sponsors[user] = sponsor;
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

    function processPackage(
        address user,
        uint256 packageAmount
    ) external {
        require(
            msg.sender == coreContract,
            "Only core contract"
        );

        BoosterAccount storage account =
            boosterAccounts[user];

        require(
            account.joinedAt > 0,
            "User not registered"
        );

        if (account.qualified) {
            return;
        }

        if (
            block.timestamp >
            account.joinedAt + QUALIFICATION_PERIOD
        ) {
            return;
        }

        if (
            packageAmount == 1000 ||
            packageAmount == 3000
        ) {
            account.qualified = true;

            account.boosterActivatedAt =
                block.timestamp;

            account.boosterExpiresAt =
                block.timestamp + BOOSTER_PERIOD;
        }
    }

    function processDirectContribution(
        address user,
        uint256 contributionAmount
    ) external {
        require(
            msg.sender == coreContract,
            "Only core contract"
        );

        require(user != address(0), "Invalid user");
        require(
            contributionAmount > 0,
            "Invalid contribution"
        );

        address sponsor = sponsors[user];

        if (sponsor == address(0)) {
            return;
        }

        BoosterAccount storage sponsorAccount =
            boosterAccounts[sponsor];

        if (!sponsorAccount.qualified) {
            return;
        }

        if (
            block.timestamp >
            sponsorAccount.boosterExpiresAt
        ) {
            return;
        }

        uint256 rewardAmount =
    (
        contributionAmount *
        BOOSTER_REWARD_BPS
    ) / 10000;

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
    sponsorAccount.boosterIncome +=
        acceptedAmount;
}
    }

    function isBoosterActive(
        address user
    ) external view returns (bool) {
        BoosterAccount memory account =
            boosterAccounts[user];

        return (
            account.qualified &&
            block.timestamp <= account.boosterExpiresAt
        );
    }
}