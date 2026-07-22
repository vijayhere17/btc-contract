// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {IBTCPlanCore} from "./interfaces/IBTCPlanCore.sol";
import {IIncomeManager} from "./interfaces/IIncomeManager.sol";

/**
 * @title IncomeManager
 * @notice Single source of truth for user income tracking and cap enforcement.
 * @dev Reward contracts must call recordIncome. Cap validation lives only here.
 *
 * Caps (per active package principal):
 * - ROI: 3X principal
 * - Total (ROI + Contribution + Booster + Rank + Community): 4X principal
 *
 * When either ROI or Total cap is reached, package completion is notified to BTCPlanCore.
 */
contract IncomeManager is IIncomeManager {
    address public owner;
    IBTCPlanCore public coreContract;

    mapping(address => bool) public authorizedContracts;

    struct UserIncome {
        uint256 principal;
        uint256 roiEarned;
        uint256 contributionEarned;
        uint256 boosterEarned;
        uint256 rankEarned;
        uint256 communityEarned;
        uint256 totalEarned;
        bool packageActive;
    }

    mapping(address => UserIncome) public incomes;

    uint256 public constant ROI_CAP_MULTIPLIER = 3;
    uint256 public constant TOTAL_CAP_MULTIPLIER = 4;

    event AuthorizedContractUpdated(address indexed contractAddress, bool status);
    event CoreContractUpdated(address indexed coreContract);
    event PackageStarted(address indexed user, uint256 principal);
    event IncomeRecorded(
        address indexed user,
        IncomeType indexed incomeType,
        uint256 requested,
        uint256 accepted,
        uint256 totalEarned
    );
    event PackageIncomeCompleted(address indexed user, bool roiCap, bool totalCap);

    modifier onlyOwner() {
        require(msg.sender == owner, "Only owner");
        _;
    }

    modifier onlyAuthorized() {
        require(authorizedContracts[msg.sender], "Not authorized");
        _;
    }

    constructor() {
        owner = msg.sender;
    }

    function setCoreContract(address _coreContract) external onlyOwner {
        require(_coreContract != address(0), "Invalid core");
        coreContract = IBTCPlanCore(_coreContract);
        emit CoreContractUpdated(_coreContract);
    }

    function setAuthorizedContract(
        address contractAddress,
        bool status
    ) external onlyOwner {
        require(contractAddress != address(0), "Invalid contract");
        authorizedContracts[contractAddress] = status;
        emit AuthorizedContractUpdated(contractAddress, status);
    }

    /**
     * @notice Starts a new package income window. Resets all earned counters.
     * @dev Called by BTCPlanCore on package activation.
     */
    function startPackage(
        address user,
        uint256 packagePrincipal
    ) external onlyAuthorized {
        require(user != address(0), "Invalid user");
        require(packagePrincipal > 0, "Invalid principal");

        incomes[user] = UserIncome({
            principal: packagePrincipal,
            roiEarned: 0,
            contributionEarned: 0,
            boosterEarned: 0,
            rankEarned: 0,
            communityEarned: 0,
            totalEarned: 0,
            packageActive: true
        });

        emit PackageStarted(user, packagePrincipal);
    }

    /**
     * @notice Records income after applying ROI and Total caps.
     * @return acceptedAmount Amount accepted under remaining caps (may be 0).
     */
    function recordIncome(
        address user,
        uint256 amount,
        IncomeType incomeType
    ) external onlyAuthorized returns (uint256 acceptedAmount) {
        require(user != address(0), "Invalid user");
        require(amount > 0, "Invalid amount");

        UserIncome storage income = incomes[user];

        // Recipients without an active package cannot earn; return 0 so callers
        // (e.g. contribution/rank payouts during activation) are not blocked.
        if (!income.packageActive || income.principal == 0) {
            emit IncomeRecorded(user, incomeType, amount, 0, income.totalEarned);
            return 0;
        }

        uint256 remainingTotal = _remainingTotalCap(income);
        if (remainingTotal == 0) {
            emit IncomeRecorded(user, incomeType, amount, 0, income.totalEarned);
            return 0;
        }

        acceptedAmount = amount;

        if (incomeType == IncomeType.ROI) {
            uint256 remainingRoi = _remainingRoiCap(income);
            if (remainingRoi == 0) {
                emit IncomeRecorded(user, incomeType, amount, 0, income.totalEarned);
                return 0;
            }
            if (acceptedAmount > remainingRoi) {
                acceptedAmount = remainingRoi;
            }
        }

        if (acceptedAmount > remainingTotal) {
            acceptedAmount = remainingTotal;
        }

        if (acceptedAmount == 0) {
            emit IncomeRecorded(user, incomeType, amount, 0, income.totalEarned);
            return 0;
        }

        if (incomeType == IncomeType.ROI) {
            income.roiEarned += acceptedAmount;
        } else if (incomeType == IncomeType.Contribution) {
            income.contributionEarned += acceptedAmount;
        } else if (incomeType == IncomeType.Booster) {
            income.boosterEarned += acceptedAmount;
        } else if (incomeType == IncomeType.Rank) {
            income.rankEarned += acceptedAmount;
        } else if (incomeType == IncomeType.Community) {
            income.communityEarned += acceptedAmount;
        } else {
            revert("Invalid income type");
        }

        income.totalEarned += acceptedAmount;

        emit IncomeRecorded(
            user,
            incomeType,
            amount,
            acceptedAmount,
            income.totalEarned
        );

        _notifyPackageCompletionIfNeeded(user, income);

        return acceptedAmount;
    }

    function getRoiCap(address user) public view returns (uint256) {
        return incomes[user].principal * ROI_CAP_MULTIPLIER;
    }

    function getTotalCap(address user) public view returns (uint256) {
        return incomes[user].principal * TOTAL_CAP_MULTIPLIER;
    }

    function getRemainingRoiCap(address user) public view returns (uint256) {
        return _remainingRoiCap(incomes[user]);
    }

    function getRemainingTotalCap(address user) public view returns (uint256) {
        return _remainingTotalCap(incomes[user]);
    }

    function isRoiCapReached(address user) external view returns (bool) {
        return _remainingRoiCap(incomes[user]) == 0 && incomes[user].principal > 0;
    }

    function isTotalCapReached(address user) external view returns (bool) {
        return _remainingTotalCap(incomes[user]) == 0 && incomes[user].principal > 0;
    }

    function isPackageIncomeComplete(address user) public view returns (bool) {
        UserIncome memory income = incomes[user];
        if (income.principal == 0 || !income.packageActive) {
            return false;
        }
        return _remainingRoiCap(income) == 0 || _remainingTotalCap(income) == 0;
    }

    // Convenience getters for integrations / frontend / tests
    function principal(address user) external view returns (uint256) {
        return incomes[user].principal;
    }

    function roiEarned(address user) external view returns (uint256) {
        return incomes[user].roiEarned;
    }

    function contributionEarned(address user) external view returns (uint256) {
        return incomes[user].contributionEarned;
    }

    function boosterEarned(address user) external view returns (uint256) {
        return incomes[user].boosterEarned;
    }

    function rankEarned(address user) external view returns (uint256) {
        return incomes[user].rankEarned;
    }

    function communityEarned(address user) external view returns (uint256) {
        return incomes[user].communityEarned;
    }

    function totalEarned(address user) external view returns (uint256) {
        return incomes[user].totalEarned;
    }

    function _remainingRoiCap(
        UserIncome memory income
    ) internal pure returns (uint256) {
        uint256 cap = income.principal * ROI_CAP_MULTIPLIER;
        if (income.roiEarned >= cap) {
            return 0;
        }
        return cap - income.roiEarned;
    }

    function _remainingTotalCap(
        UserIncome memory income
    ) internal pure returns (uint256) {
        uint256 cap = income.principal * TOTAL_CAP_MULTIPLIER;
        if (income.totalEarned >= cap) {
            return 0;
        }
        return cap - income.totalEarned;
    }

    function _notifyPackageCompletionIfNeeded(
        address user,
        UserIncome storage income
    ) internal {
        if (!income.packageActive) {
            return;
        }

        bool roiCap = _remainingRoiCap(income) == 0;
        bool totalCap = _remainingTotalCap(income) == 0;

        if (!roiCap && !totalCap) {
            return;
        }

        income.packageActive = false;

        emit PackageIncomeCompleted(user, roiCap, totalCap);

        require(address(coreContract) != address(0), "Core not set");
        coreContract.completePackage(user);
    }
}
