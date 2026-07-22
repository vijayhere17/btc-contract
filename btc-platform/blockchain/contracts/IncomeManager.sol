// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

interface IRankCap {
    function getIncomeCapMultiplier(
        address user
    ) external view returns (uint256);
}

contract IncomeManager {

    address public owner;

    IRankCap public rankReward;

    mapping(address => bool) public authorizedContracts;

    struct UserIncome {
    uint256 principal;

    uint256 roiEarned;

    uint256 contributionEarned;

    uint256 boosterEarned;

    uint256 rankEarned;

    uint256 communityEarned;

    uint256 totalEarned;
}

mapping(address => UserIncome) public incomes;

    constructor() {
        owner = msg.sender;
    }

    function setRankReward(
        address _rankReward
    ) external {
        require(msg.sender == owner, "Only owner");
        require(
            _rankReward != address(0),
            "Invalid rank reward"
        );

        rankReward = IRankCap(_rankReward);
    }

    function setAuthorizedContract(
        address contractAddress,
        bool status
    ) external {
        require(msg.sender == owner, "Only owner");
        require(
            contractAddress != address(0),
            "Invalid contract"
        );

        authorizedContracts[contractAddress] = status;
    }

    function addPrincipal(
        address user,
        uint256 amount
    ) external {
        require(
            authorizedContracts[msg.sender],
            "Not authorized"
        );

        require(user != address(0), "Invalid user");
        require(amount > 0, "Invalid amount");

        incomes[user].principal += amount;
    }

    
    


    function recordIncome(
    address user,
    uint256 amount,
    bool isWorkingIncome
) external returns (uint256) {
    require(
        authorizedContracts[msg.sender],
        "Not authorized"
    );

    require(user != address(0), "Invalid user");
    require(amount > 0, "Invalid amount");

    uint256 acceptedAmount = amount;

    if (isWorkingIncome) {

        uint256 remainingWorkingCap =
            getRemainingWorkingCap(user);

        if (remainingWorkingCap == 0) {
            return 0;
        }

        if (acceptedAmount > remainingWorkingCap) {
            acceptedAmount =
                remainingWorkingCap;
        }

        incomes[user].totalEarned += acceptedAmount;

    } else {

        uint256 remainingRoiCap =
            getRemainingRoiCap(user);

        if (remainingRoiCap == 0) {
            return 0;
        }

        if (acceptedAmount > remainingRoiCap) {
            acceptedAmount =
                remainingRoiCap;
        }

        incomes[user].roiEarned += acceptedAmount;
incomes[user].totalEarned += acceptedAmount;
    }

    return acceptedAmount;
}

function getRoiIncomeCap(
    address user
) public view returns (uint256) {

    uint256 multiplier = 3;

    if (address(rankReward) != address(0)) {
        multiplier =
            rankReward.getIncomeCapMultiplier(user);
    }

    return incomes[user].principal * multiplier;
}

function getRemainingRoiCap(
    address user
) public view returns (uint256) {

    uint256 cap =
        getRoiIncomeCap(user);

    if (incomes[user].roiEarned >= cap) {
    return 0;
}

return cap - incomes[user].roiEarned;
}

function getWorkingIncomeCap(
    address user
) public view returns (uint256) {
    return incomes[user].principal * 4;
}

function isRoiCapReached(
    address user
) external view returns (bool) {
    return getRemainingRoiCap(user) == 0;
}

function getRemainingWorkingCap(
    address user
) public view returns (uint256) {
    uint256 cap = getWorkingIncomeCap(user);

if (incomes[user].totalEarned >= cap) {
    return 0;
}

return cap - incomes[user].totalEarned;
}

function debugSetRoiIncome(
    address user,
    uint256 amount
) external {
    require(
        msg.sender == owner,
        "Only owner"
    );

    incomes[user].roiEarned = amount;
}
}