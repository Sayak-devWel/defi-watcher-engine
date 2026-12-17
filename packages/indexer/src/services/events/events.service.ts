import { Injectable, Logger } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { VaultEvent } from "../mongoose/schemas/vault-event.schema";

@Injectable()
export class EventsService {
  private readonly logger = new Logger(EventsService.name);

  constructor(
    @InjectModel(VaultEvent.name)
    private readonly vaultEvents: Model<VaultEvent>,
  ) {}

  async write(events: VaultEvent[]): Promise<number> {
    if (events.length === 0) return 0;

    try {
      const result = await this.vaultEvents.bulkWrite(
        events.map((event) => ({
          updateOne: {
            filter: {
              txHash: event.txHash.toLowerCase(),
              logIndex: event.logIndex,
            },
            update: { $setOnInsert: event },
            upsert: true,
          },
        })),
        { ordered: false },
      );

      return result.upsertedCount;
    } catch (err) {
      this.logger.error(
        `Failed to save ${events.length} vault event(s) ` +
          `(blocks ${events[0].blockNumber}-${events[events.length - 1].blockNumber})`,
        err instanceof Error ? err.stack : String(err),
      );
      throw err;
    }
  }
}
