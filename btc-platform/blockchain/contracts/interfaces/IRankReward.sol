// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IRankReward {
    function setSponsor(address user, address sponsor) external;

    function recordPackageVolume(address user, uint256 volume) external;

    function processRoiIncome(address user, uint256 roiAmount) external;

    function processSameRankIncome(address user, uint256 totalIncome) external;
}
