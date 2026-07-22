// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

interface IBTCPlanCore {
    function completePackage(address user) external;

    function users(address user)
        external
        view
        returns (
            address wallet,
            address sponsor,
            uint256 packageAmount,
            uint8 packageIndex,
            uint8 packageCycle,
            uint256 joinedAt,
            bool isActive,
            bool packageCompleted
        );

    function getNextEligiblePackage(address userAddr)
        external
        view
        returns (uint256 packageAmount, uint8 packageCycle);
}
