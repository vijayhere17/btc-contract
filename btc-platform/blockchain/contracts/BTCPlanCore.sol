// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IBTCPriceFeed {
    function getBTCPrice() external view returns (int256);
}

interface ITreasuryManager {
    function processContribution(uint256 amount) external;
}

interface IInterdependentReward {
    function activateRoi(
        address user,
        uint256 principal
    ) external;

    function addRoiPrincipal(
        address user,
        uint256 principal
    ) external;
}

interface IContributionReward {
    function setSponsor(
        address user,
        address sponsor
    ) external;

    function processContribution(
        address user,
        uint256 amount
    ) external;
}

interface IContributionBooster {
    function registerUser(
        address user,
        address sponsor
    ) external;

    function processPackage(
        address user,
        uint256 packageAmount
    ) external;

    function processDirectContribution(
        address user,
        uint256 contributionAmount
    ) external;
}


interface IRankReward {
    function setSponsor(
        address user,
        address sponsor
    ) external;

    function recordPackageVolume(
        address user,
        uint256 volume
    ) external;
}

interface IIncomeManager {
    function addPrincipal(
        address user,
        uint256 amount
    ) external;
}

contract BTCPlanCore {

    address public owner;

    IERC20 public btcbToken;

    IBTCPriceFeed public btcPriceFeed;

    ITreasuryManager public treasury;

    IContributionReward public contributionReward;

    IIncomeManager public incomeManager;

    IContributionBooster public contributionBooster;

    IRankReward public rankReward;

    IInterdependentReward public interdependentReward;

    uint256[] public packages;

struct User {
    address wallet;
    address sponsor;

    uint256 packageAmount;
    uint8 packageIndex;

    uint8 packageCycle;          // 1 or 2

    uint256 joinedAt;

    bool isActive;

    bool packageCompleted;
}

  mapping(address => User) public users;

    constructor(address _btcbToken, address _btcPriceFeed) {
    owner = msg.sender;
    btcbToken = IERC20(_btcbToken);
    btcPriceFeed = IBTCPriceFeed(_btcPriceFeed);

    packages.push(50);
    packages.push(100);
    packages.push(300);
    packages.push(500);
    packages.push(1000);
    packages.push(3000);
    packages.push(5000);
    packages.push(10000);
}

function setTreasury(address _treasury) external {
    require(msg.sender == owner, "Only owner");
    require(_treasury != address(0), "Invalid treasury");

    treasury = ITreasuryManager(_treasury);
}

function setContributionReward(
    address _contributionReward
) external {
    require(msg.sender == owner, "Only owner");
    require(
        _contributionReward != address(0),
        "Invalid contribution reward"
    );

    contributionReward =
        IContributionReward(_contributionReward);
}

function setContributionBooster(
    address _contributionBooster
) external {
    require(msg.sender == owner, "Only owner");
    require(
        _contributionBooster != address(0),
        "Invalid contribution booster"
    );

    contributionBooster =
        IContributionBooster(_contributionBooster);
}

function setIncomeManager(
    address _incomeManager
) external {
    require(msg.sender == owner, "Only owner");
    require(
        _incomeManager != address(0),
        "Invalid income manager"
    );

    incomeManager = IIncomeManager(_incomeManager);
}

function setInterdependentReward(address _rewardContract) external {
    require(msg.sender == owner, "Only owner");
    require(_rewardContract != address(0), "Invalid reward contract");

    interdependentReward = IInterdependentReward(_rewardContract);
}

    function isValidPackage(uint256 amount) public view returns (bool) {
    for (uint256 i = 0; i < packages.length; i++) {
        if (packages[i] == amount) {
            return true;
        }
    }

    return false;
}

function setRankReward(address _rankReward) external {
    require(msg.sender == owner, "Only owner");
    require(_rankReward != address(0), "Invalid rank reward");

    rankReward = IRankReward(_rankReward);
}

function register(address sponsor) public {
    require(
        !users[msg.sender].isActive,
        "User already registered"
    );

    require(
        sponsor != msg.sender,
        "Cannot sponsor yourself"
    );

users[msg.sender] = User({
    wallet: msg.sender,
    sponsor: sponsor,

    packageAmount: 0,
    packageIndex: 0,
    packageCycle: 0,

    joinedAt: block.timestamp,

    isActive: true,

    packageCompleted: false
});

    if (address(rankReward) != address(0)) {
        rankReward.setSponsor(
            msg.sender,
            sponsor
        );
    }

    if (address(contributionReward) != address(0)) {
    contributionReward.setSponsor(
        msg.sender,
        sponsor
    );
}

    if (address(contributionBooster) != address(0)) {
    contributionBooster.registerUser(
        msg.sender,
        sponsor
    );
}
}

function getPackageBTCBAmount(
    uint256 packageAmount
) public view returns (uint256) {
    require(isValidPackage(packageAmount), "Invalid package");

    int256 btcPrice = btcPriceFeed.getBTCPrice();

    require(btcPrice > 0, "Invalid BTC price");

    return (packageAmount * 1e18) / uint256(btcPrice);
}

function getBTCBAmountFromUSD(
    uint256 usdAmount
) public view returns (uint256) {
    int256 btcPrice = btcPriceFeed.getBTCPrice();

    require(btcPrice > 0, "Invalid BTC price");

    return (
        usdAmount * 1e18
    ) / uint256(btcPrice);
}

function getPackageIndex(
    uint256 amount
) public view returns (uint256) {
    for (uint256 i = 0; i < packages.length; i++) {
        if (packages[i] == amount) {
            return i;
        }
    }

    revert("Invalid package");
}

function getNextEligiblePackage(
    address userAddr
) public view returns (uint256, uint8) {
    User memory user = users[userAddr];

    // New user
    if (user.packageAmount == 0) {
        return (50, 1);
    }

    require(user.packageCompleted, "Complete current package first");


if (user.packageCycle == 1) {
    return (user.packageAmount, 2);
}

require(user.packageCycle == 2, "Invalid cycle");


if (user.packageIndex == packages.length - 1) {
    return (10000, 2);
}

return (
    packages[user.packageIndex + 1],
    1
);
}

function activatePackage(uint256 amount) public {
    require(
        users[msg.sender].isActive,
        "User not registered"
    );

    require(
        isValidPackage(amount),
        "Invalid package"
    );

    (uint256 expectedPackage, uint8 expectedCycle) =
    getNextEligiblePackage(msg.sender);

require(
    amount == expectedPackage,
    "Invalid package sequence"
);

    

    require(
        address(treasury) != address(0),
        "Treasury not set"
    );

    require(
        address(interdependentReward) != address(0),
        "Reward contract not set"
    );

    uint256 tokenAmount = getPackageBTCBAmount(amount);

    bool success = btcbToken.transferFrom(
        msg.sender,
        address(treasury),
        tokenAmount
    );

    require(success, "BTCB transfer failed");

    treasury.processContribution(tokenAmount);

    if (address(incomeManager) != address(0)) {
    incomeManager.addPrincipal(
        msg.sender,
        tokenAmount
    );
}

    if (address(contributionReward) != address(0)) {
    contributionReward.processContribution(
        msg.sender,
        tokenAmount
    );
}


    if (address(contributionBooster) != address(0)) {
    contributionBooster.processPackage(
        msg.sender,
        amount
    );

    contributionBooster.processDirectContribution(
        msg.sender,
        tokenAmount
    );
}

    interdependentReward.activateRoi(
        msg.sender,
        tokenAmount
    );

    users[msg.sender].packageAmount = amount;
users[msg.sender].packageIndex = getPackageIndex(amount);
users[msg.sender].packageCycle = expectedCycle;
users[msg.sender].packageCompleted = false;

    if (address(rankReward) != address(0)) {
        rankReward.recordPackageVolume(
            msg.sender,
            amount
        );
    }
}


}