import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { EventsService } from "./events.service";
import { VaultEvent, VaultEventSchema } from "../mongoose/schemas/vault-event.schema";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: VaultEvent.name, schema: VaultEventSchema },
    ]),
  ],
  providers: [EventsService],
  exports: [EventsService],
})
export class EventsModule {}
