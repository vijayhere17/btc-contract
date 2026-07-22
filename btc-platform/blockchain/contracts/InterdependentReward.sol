// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

interface IRankReward {
    function processRoiIncome(
        address user,
        uint256 roiAmount
    ) external;

    function processSameRankIncome(
        address user,
        uint256 totalIncome
    ) external;

    function getIncomeCapMultiplier(
        address user
    ) external view returns (uint256);
}

interface IIncomeManager {
    function recordIncome(
        address user,
        uint256 amount,
        bool isWorkingIncome
    ) external returns (uint256);

    function isRoiCapReached(
    address user
) external view returns (bool);
}

interface ITreasuryManager {
    function getAvailableDailyRoiBudget()
        external
        view
        returns (uint256);

    function paySelfRoi(
        address user,
        uint256 amount
    ) external;

    function useWorkingFund(
        uint256 amount
    ) external;
}

contract InterdependentReward {

    IERC20 public btcbToken;

    address public owner;
    address public coreContract;

    IRankReward public rankReward;
    ITreasuryManager public treasury;
    IIncomeManager public incomeManager;

    uint256 public constant MAX_DAILY_ROI_BPS = 100;

    uint256 public constant MIN_DAILY_ROI_BPS = 10;



    uint256 public dailyBudget;
    uint256 public dailyBudgetUsed;
    uint256 public totalActivePrincipal;
    uint256 public budgetDay;

    struct RoiAccount {
        uint256 principal;
        uint256 roiEarned;
        uint256 totalEarned;
        uint256 lastClaimAt;
        bool isActive;
    }

    mapping(address => RoiAccount) public roiAccounts;

    constructor(address _btcbToken) {
        require(
            _btcbToken != address(0),
            "Invalid BTCB token"
        );

        owner = msg.sender;
        btcbToken = IERC20(_btcbToken);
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

    function setRankReward(
        address _rankReward
    ) external {
        require(msg.sender == owner, "Only owner");
        require(
            _rankReward != address(0),
            "Invalid rank reward"
        );

        rankReward = IRankReward(_rankReward);
    }

    function setTreasury(
        address _treasury
    ) external {
        require(msg.sender == owner, "Only owner");
        require(
            _treasury != address(0),
            "Invalid treasury"
        );

        treasury = ITreasuryManager(_treasury);
    }

    function activateRoi(
        address user,
        uint256 principal
    ) external {
        require(
            msg.sender == coreContract,
            "Only core contract"
        );

        require(user != address(0), "Invalid user");
        require(principal > 0, "Invalid principal");

        require(
            !roiAccounts[user].isActive,
            "ROI already active"
        );

        roiAccounts[user] = RoiAccount({
    principal: principal,
    roiEarned: 0,
    totalEarned: 0,
    lastClaimAt: block.timestamp,
    isActive: true
});

totalActivePrincipal += principal;
    }


    function calculateDailyRoiBps()
    public
    view
    returns (uint256)
{
    if (totalActivePrincipal == 0) {
        return 0;
    }

   if (address(treasury) == address(0)) {
    return 0;
}

uint256 availableDailyBudget =
    treasury.getAvailableDailyRoiBudget();

    uint256 roiBps =
    (availableDailyBudget * 10000) /
    totalActivePrincipal;

    if (roiBps > MAX_DAILY_ROI_BPS) {
    roiBps = MAX_DAILY_ROI_BPS;
}

if (roiBps < MIN_DAILY_ROI_BPS) {
    roiBps = MIN_DAILY_ROI_BPS;
}

    return roiBps;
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

    function addRoiPrincipal(
    address user,
    uint256 principal
) external {
    require(
        msg.sender == coreContract,
        "Only core contract"
    );

    require(user != address(0), "Invalid user");
    require(principal > 0, "Invalid principal");

    RoiAccount storage account =
        roiAccounts[user];

    require(account.isActive, "ROI not active");

    account.principal += principal;

totalActivePrincipal += principal;
}

    

    function refreshDailyBudget() internal {
        uint256 currentDay =
            block.timestamp / 1 days;

        if (currentDay > budgetDay) {
            require(
                address(treasury) != address(0),
                "Treasury not set"
            );

            dailyBudget =
                treasury.getAvailableDailyRoiBudget();

            dailyBudgetUsed = 0;
            budgetDay = currentDay;
        }
    }

    function getPendingRoi(
    address user
) public view returns (uint256) {

    RoiAccount memory account =
        roiAccounts[user];

    require(account.isActive, "ROI not active");

    uint256 daysPassed =
        (
            block.timestamp -
            account.lastClaimAt
        ) / 1 days;

    uint256 currentDailyRoi =
        calculateDailyRoiBps();

    uint256 pendingRoi =
        (
            account.principal *
            currentDailyRoi *
            daysPassed
        ) / 10000;

    return pendingRoi;
}


function debugDaysPassed(
    address user
)
    external
    view
    returns (
        uint256 currentTimestamp,
        uint256 lastClaimAt,
        uint256 daysPassed
    )
{
    RoiAccount memory account =
        roiAccounts[user];

    currentTimestamp = block.timestamp;
    lastClaimAt = account.lastClaimAt;

    daysPassed =
        (
            block.timestamp -
            account.lastClaimAt
        ) / 1 days;
}


    function claimRoi() external {
        RoiAccount storage account =
            roiAccounts[msg.sender];

        require(account.isActive, "ROI not active");

        refreshDailyBudget();

        uint256 pendingRoi =
            getPendingRoi(msg.sender);

        require(
            pendingRoi > 0,
            "No ROI available"
        );

        uint256 remainingDailyBudget =
            dailyBudget - dailyBudgetUsed;

        require(
            remainingDailyBudget > 0,
            "Daily ROI budget exhausted"
        );

        uint256 payableRoi = pendingRoi;

        if (payableRoi > remainingDailyBudget) {
            payableRoi = remainingDailyBudget;
        }

        require(
            payableRoi > 0,
            "No payable ROI"
        );

        if (address(incomeManager) != address(0)) {
    payableRoi =
        incomeManager.recordIncome(
            msg.sender,
            payableRoi,
            false
        );


if (
    address(incomeManager) != address(0) &&
    incomeManager.isRoiCapReached(msg.sender)
) {
    if (account.isActive) {
        account.isActive = false;
        totalActivePrincipal -= account.principal;
    }
}

require(
    payableRoi > 0,
    "Total income cap reached"
);

        account.roiEarned += payableRoi;
        account.totalEarned += payableRoi;

        dailyBudgetUsed += payableRoi;

        /*
         * We intentionally move lastClaimAt to the
         * current timestamp after a successful payout.
         */
        account.lastClaimAt = block.timestamp;

        require(
            address(treasury) != address(0),
            "Treasury not set"
        );

        treasury.paySelfRoi(
            msg.sender,
            payableRoi
        );

        if (address(rankReward) != address(0)) {
            rankReward.processRoiIncome(
                msg.sender,
                payableRoi
            );

            rankReward.processSameRankIncome(
                msg.sender,
                payableRoi
            );
        }

        uint256 capMultiplier = 3;

        if (address(rankReward) != address(0)) {
            capMultiplier =
                rankReward.getIncomeCapMultiplier(
                    msg.sender
                );
        }

        uint256 maxIncome =
            account.principal * capMultiplier;

       if (account.totalEarned >= maxIncome) {
    if (account.isActive) {
        account.isActive = false;
        totalActivePrincipal -= account.principal;
    }
}
    }}

    function getRemainingDailyBudget()
        external
        view
        returns (uint256)
    {
        uint256 currentDay =
            block.timestamp / 1 days;

        if (currentDay > budgetDay) {
            if (address(treasury) == address(0)) {
                return 0;
            }

            return
                treasury.getAvailableDailyRoiBudget();
        }

        return dailyBudget - dailyBudgetUsed;
    }
}