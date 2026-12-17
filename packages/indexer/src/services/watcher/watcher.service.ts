import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { createPublicClient, http, parseAbiItem, type Log } from "viem";
import { baseSepolia } from "viem/chains";
import { EnvService } from "../env/env.service";
import { EventsService } from "../events/events.service";
import type { VaultEvent } from "../mongoose/schemas/vault-event.schema";
import { VaultEventName } from "../../utils/enums/vault-event-name";

const depositedEvent = parseAbiItem(
  "event Deposited(address indexed user, uint256 ethAmount, uint256 newCollateral)",
);

const borrowedEvent = parseAbiItem(
  "event Borrowed(address indexed user, uint256 usdAmount, uint256 newDebt, uint256 healthFactor)",
);

const priceUpdatedEvent = parseAbiItem(
  "event PriceUpdated(uint256 oldPrice, uint256 newPrice)",
);

const liquidatedEvent = parseAbiItem(
  "event Liquidated(address indexed user, address indexed liquidator, uint256 debtCovered, uint256 collateralSeized)",
);

const VAULT_EVENTS = [
  depositedEvent,
  borrowedEvent,
  priceUpdatedEvent,
  liquidatedEvent,
] as const;

@Injectable()
export class WatcherService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(WatcherService.name);
  private readonly client;
  private unwatch?: () => void;
  private isPolling = false;
  private lastProcessedBlock = 0n;
  private chainId = 0;

  constructor(
    private readonly env: EnvService,
    private readonly events: EventsService,
  ) {
    this.client = createPublicClient({
      chain: baseSepolia,
      transport: http(this.env.rpcUrl),
    });
  }

  async onModuleInit() {
    const vault = this.env.vaultAddress;
    this.chainId = await this.client.getChainId();
    const code = await this.client.getCode({ address: vault });
    this.lastProcessedBlock = await this.client.getBlockNumber();

    this.logger.log(
      `Watching ${vault} on chain ${this.chainId} (${this.env.nodeEnv}) ` +
        `from block ${this.lastProcessedBlock}; bytecode present: ${Boolean(code && code !== "0x")}`,
    );

    this.unwatch = this.client.watchBlockNumber({
      pollingInterval: 2_000,
      emitMissed: false,
      onBlockNumber: async (blockNumber) => {
        if (this.isPolling) return;
        this.isPolling = true;
        try {
          const fromBlock = this.lastProcessedBlock + 1n;
          if (blockNumber >= fromBlock) {
            await this.pollRange(fromBlock, blockNumber);
            this.lastProcessedBlock = blockNumber;  //writes are idempotent
          }
        } catch (err) {
          this.logger.error("Block log polling error", err instanceof Error ? err.stack : err);
        } finally {
          this.isPolling = false;
        }
      },
      onError: (error) => {
        this.logger.error("watchBlockNumber error", error.stack);
      },
    });
  }

  onModuleDestroy() {
    this.unwatch?.();
  }

  private async pollRange(fromBlock: bigint, toBlock: bigint) {
    if (fromBlock > toBlock) return;

    const logs = await this.client.getLogs({
      address: this.env.vaultAddress,
      events: VAULT_EVENTS,
      strict: true,
      fromBlock,
      toBlock,
    });

    const records = logs.flatMap((log): VaultEvent[] => {
      const record = this.toRecord(log);
      return record ? [record] : [];
    });
    const inserted = await this.events.write(records);

    for (const record of records) {
      this.logger.log(
        `${record.eventName} block=${record.blockNumber} tx=${record.txHash} ` +
          JSON.stringify(record.args),
      );
    }
    if (records.length > 0) {
      this.logger.debug(`Stored ${inserted} new of ${records.length} event(s)`);
    }
  }

  private toRecord(log: Log & { eventName?: string; args?: unknown }): VaultEvent | null {
    // Pending logs have no hash/index/block; getLogs over a closed range never returns them.
    if (log.transactionHash === null || log.logIndex === null || log.blockNumber === null) {
      return null;
    }

    const base = {
      contractAddress: log.address,
      chainId: this.chainId,
      blockNumber: Number(log.blockNumber),
      txHash: log.transactionHash,
      logIndex: log.logIndex,
    };

    switch (log.eventName) {
      case VaultEventName.Deposited: {
        const a = log.args as { user: string; ethAmount: bigint; newCollateral: bigint };
        return {
          ...base,
          eventName: VaultEventName.Deposited,
          user: a.user,
          args: { ethAmount: a.ethAmount.toString(), newCollateral: a.newCollateral.toString() },
        };
      }
      case VaultEventName.Borrowed: {
        const a = log.args as {
          user: string;
          usdAmount: bigint;
          newDebt: bigint;
          healthFactor: bigint;
        };
        return {
          ...base,
          eventName: VaultEventName.Borrowed,
          user: a.user,
          args: {
            usdAmount: a.usdAmount.toString(),
            newDebt: a.newDebt.toString(),
            healthFactor: a.healthFactor.toString(),
          },
        };
      }
      case VaultEventName.PriceUpdated: {
        const a = log.args as { oldPrice: bigint; newPrice: bigint };
        return {
          ...base,
          eventName: VaultEventName.PriceUpdated,
          args: { oldPrice: a.oldPrice.toString(), newPrice: a.newPrice.toString() },
        };
      }
      case VaultEventName.Liquidated: {
        const a = log.args as {
          user: string;
          liquidator: string;
          debtCovered: bigint;
          collateralSeized: bigint;
        };
        return {
          ...base,
          eventName: VaultEventName.Liquidated,
          user: a.user,
          args: {
            liquidator: a.liquidator,
            debtCovered: a.debtCovered.toString(),
            collateralSeized: a.collateralSeized.toString(),
          },
        };
      }
      default:
        return null;
    }
  }
}
