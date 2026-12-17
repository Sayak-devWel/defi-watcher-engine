// SPDX-License-Identifier: MIT
pragma solidity >=0.8.24 <0.10.0;

import {Vault} from "../src/Vault.sol";
import {Test} from "forge-std/Test.sol";

contract VaultTest is Test {
    Vault public vault;
    address public alice = makeAddr("alice");
    address public liquidator = makeAddr("liquidator");

    function setUp() public {
        vault = new Vault();
        vm.deal(alice, 10 ether);
        vm.deal(liquidator, 1 ether);
    }

    function test_DepositBorrowAndLiquidateOnPriceDrop() public {
        // 1. Alice deposits 1 ETH ($3,000 at initial price)
        vm.prank(alice);
        vault.deposit{value: 1 ether}();

        // 2. Alice borrows $1,500 (1500e18) -> HF = (2000 * 1e18) / 1500 = 1.333e18 (>= 1e18)
        vm.prank(alice);
        vault.borrow(1500e18);
        assertGt(vault.getHealthFactor(alice), 1e18);

        // 3. ETH price drops from $3,000 to $2,000 -> HF drops below 1e18 (~0.888e18)
        vault.updateEthPrice(2000e18);
        assertLt(vault.getHealthFactor(alice), 1e18);

        // 4. Liquidator liquidates Alice and receives 0.825 ETH ($1,650 * 1.10 / $2,000)
        uint256 balBefore = liquidator.balance;
        vm.prank(liquidator);
        vault.liquidate(alice);
        
        assertEq(liquidator.balance, balBefore + 0.825 ether);
        
        (uint256 col, uint256 debt) = vault.positions(alice);
        assertEq(col, 0.175 ether);
        assertEq(debt, 0);
    }
}
