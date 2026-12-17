// SPDX-License-Identifier: MIT
pragma solidity >=0.8.24 <0.10.0;

contract Vault {
    address public owner;
    uint256 public ethPriceUsd = 3000e18; // $3,000 initial price (18 decimals)
    uint256 public constant LIQUIDATION_THRESHOLD = 150; // 150% collateralization required
    uint256 public constant LIQUIDATION_BONUS_BPS = 1000; // 10% = 1000 bps (out of 10_000)

    struct Position {
        uint256 collateralEth; // in wei (18 decimals)
        uint256 debtUsd; // in USD (18 decimals)
    }

    mapping(address => Position) public positions;

    // Events for our Viem Indexer to watch
    event Deposited(
        address indexed user,
        uint256 ethAmount,
        uint256 newCollateral
    );
    event Borrowed(
        address indexed user,
        uint256 usdAmount,
        uint256 newDebt,
        uint256 healthFactor
    );
    event PriceUpdated(uint256 oldPrice, uint256 newPrice);
    event Liquidated(
        address indexed user,
        address indexed liquidator,
        uint256 debtCovered,
        uint256 collateralSeized
    );

    constructor() {
        owner = msg.sender;
    }

    function deposit() external payable {
        require(msg.value > 0, "Must deposit ETH");
        positions[msg.sender].collateralEth += msg.value;
        emit Deposited(
            msg.sender,
            msg.value,
            positions[msg.sender].collateralEth
        );
    }

    function borrow(uint256 usdAmount) external {
        Position storage pos = positions[msg.sender];
        pos.debtUsd += usdAmount;

        uint256 hf = getHealthFactor(msg.sender);
        require(hf >= 1e18, "Health factor below 1.0");

        emit Borrowed(msg.sender, usdAmount, pos.debtUsd, hf);
    }

    function getEthPriceUsd() public view returns (uint256) {
        return ethPriceUsd;
    }
    
    function updateEthPrice(uint256 newPriceUsd) external {
        require(msg.sender == owner, "Only owner/oracle");
        uint256 oldPrice = ethPriceUsd;
        ethPriceUsd = newPriceUsd;
        emit PriceUpdated(oldPrice, newPriceUsd);
    }

    function liquidate(address user) external {
        uint256 hf = getHealthFactor(user);
        require(hf < 1e18, "Position is healthy");
    
        Position storage pos = positions[user];
        require(pos.debtUsd > 0, "No debt");
    
        uint256 debtCovered = pos.debtUsd;
        uint256 ethPrice = getEthPriceUsd(); // 18 decimals
    
        // Value of collateral owed to liquidator = debtCovered * 1.10
        uint256 valueToSeizeUsd = (debtCovered * (10_000 + LIQUIDATION_BONUS_BPS)) / 10_000;
        uint256 collateralToSeize = (valueToSeizeUsd * 1e18) / ethPrice;
    
        if (collateralToSeize > pos.collateralEth) {
            collateralToSeize = pos.collateralEth;
        }
    
        pos.debtUsd = 0;
        pos.collateralEth -= collateralToSeize;
        
        (bool sent, ) = payable(msg.sender).call{value: collateralToSeize}("");
        require(sent, "ETH transfer failed");
        
        emit Liquidated(user, msg.sender, debtCovered, collateralToSeize);
    }

    // Health Factor = (Collateral Value in USD * 100) / (Debt * 150)
    // Scaled by 1e18. Below 1e18 (1.0) means liquidatable.
    function getHealthFactor(address user) public view returns (uint256) {
        Position memory pos = positions[user];
        if (pos.debtUsd == 0) return type(uint256).max;

        uint256 collateralValueUsd = (pos.collateralEth * ethPriceUsd) / 1e18;
        uint256 adjustedCollateral = (collateralValueUsd * 100) /
            LIQUIDATION_THRESHOLD;
        return (adjustedCollateral * 1e18) / pos.debtUsd;
    }
}
