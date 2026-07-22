// SPDX-License-Identifier: MIT

pragma solidity ^0.8.28;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract TreasuryManager {

    IERC20 public btcbToken;

    address public owner;
    address public coreContract;
    address public rewardContract;
    address public communityBuilderContract;
    address public charityWallet;

    uint256 public interdependentFundBalance;
    uint256 public reserveFundBalance;
    uint256 public communityBuilderFundBalance;
    uint256 public charityFundBalance;
    uint256 public workingFundBalance;

    uint256 public totalSelfRoiPaid;
    uint256 public totalWorkingIncomePaid;

    uint256 public constant INTERDEPENDENT_BPS = 2500; // 25%
    uint256 public constant RESERVE_BPS = 300; // 3%
    uint256 public constant COMMUNITY_BPS = 200; // 2%
    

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

    function setCommunityBuilderContract(
    address _communityBuilderContract
) external {
    require(msg.sender == owner, "Only owner");

    require(
        _communityBuilderContract != address(0),
        "Invalid community builder"
    );

    communityBuilderContract =
        _communityBuilderContract;
}

function setCharityWallet(address _wallet)
    external
{
    require(msg.sender == owner, "Only owner");
    require(_wallet != address(0), "Invalid wallet");

    charityWallet = _wallet;
}

    function payCommunityBuilder(
    address user,
    uint256 amount
) external {
    require(
        msg.sender == communityBuilderContract,
        "Only community builder"
    );

    require(user != address(0), "Invalid user");
    require(amount > 0, "Invalid amount");

    require(
        communityBuilderFundBalance >= amount,
        "Insufficient community fund"
    );

    communityBuilderFundBalance -= amount;

    require(
        btcbToken.transfer(user, amount),
        "Community transfer failed"
    );
}

function transferCharityFunds(
    uint256 amount
) external {

    require(msg.sender == owner, "Only owner");

    require(charityWallet != address(0), "Charity wallet not set");

    require(
        charityFundBalance >= amount,
        "Insufficient charity fund"
    );

    charityFundBalance -= amount;

    require(
        btcbToken.transfer(
            charityWallet,
            amount
        ),
        "Transfer failed"
    );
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

    function processContribution(
        uint256 amount
    ) external {
        require(
            msg.sender == coreContract,
            "Only core contract"
        );

        require(amount > 0, "Invalid amount");

uint256 interdependentAmount =
    (amount * INTERDEPENDENT_BPS) / 10000;

uint256 reserveAmount =
    (amount * RESERVE_BPS) / 10000;

uint256 communityAmount =
    (amount * COMMUNITY_BPS) / 10000;

/*
|--------------------------------------------------------------------------
| Working Pool (70%)
|--------------------------------------------------------------------------
*/

uint256 workingPool =
    amount -
    interdependentAmount -
    reserveAmount -
    communityAmount;

/*
|--------------------------------------------------------------------------
| Split Working Pool
|--------------------------------------------------------------------------
*/

uint256 charityAmount =
    (workingPool * 5) / 70;

uint256 workingAmount =
    workingPool -
    charityAmount;

        interdependentFundBalance +=
            interdependentAmount;

        reserveFundBalance += reserveAmount;

        communityBuilderFundBalance +=
    communityAmount;

charityFundBalance +=
    charityAmount;

workingFundBalance +=
    workingAmount;
    }

    function getAvailableDailyRoiBudget()
        external
        view
        returns (uint256)
    {
        return (
            interdependentFundBalance * 5
        ) / 100;
    }

    function paySelfRoi(
        address user,
        uint256 amount
    ) external {
        require(
            msg.sender == rewardContract,
            "Only reward contract"
        );

        require(user != address(0), "Invalid user");
        require(amount > 0, "Invalid amount");

        require(
            interdependentFundBalance >= amount,
            "Insufficient interdependent fund"
        );

        interdependentFundBalance -= amount;
        totalSelfRoiPaid += amount;

        require(
            btcbToken.transfer(user, amount),
            "ROI transfer failed"
        );
    }

    function useWorkingFund(
        uint256 amount
    ) external {
        require(
            msg.sender == rewardContract,
            "Only reward contract"
        );

        require(amount > 0, "Invalid amount");

        require(
            workingFundBalance >= amount,
            "Insufficient working fund"
        );

        workingFundBalance -= amount;
        totalWorkingIncomePaid += amount;
    }
}