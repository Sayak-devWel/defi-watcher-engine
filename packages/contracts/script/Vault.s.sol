// SPDX-License-Identifier: MIT
pragma solidity >=0.8.24 <0.10.0;

import {Script, console} from "forge-std/Script.sol";
import {Vault} from "../src/Vault.sol";

contract DeployVault is Script {
    function run() external returns (Vault deployed) {
        uint256 deployerPrivateKey = vm.envUint("PRIVATE_KEY");

        vm.startBroadcast(deployerPrivateKey);
        deployed = new Vault();
        vm.stopBroadcast();

        console.log("Vault deployed to:", address(deployed));
        console.log("Owner:", deployed.owner());
    }
}
