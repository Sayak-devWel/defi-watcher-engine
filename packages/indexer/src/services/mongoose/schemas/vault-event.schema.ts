import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { type HydratedDocument, Schema as MongooseSchema } from "mongoose";
import commonFieldsPlugin from "../plugins/common-fields";
import { VaultEventName } from "../../../utils/enums/vault-event-name";

@Schema({ collection: "vault_events", timestamps: true })
export class VaultEvent {
  @Prop({ required: true, enum: Object.values(VaultEventName) })
  eventName: VaultEventName;

  @Prop({ required: true, lowercase: true })
  contractAddress: string;

  @Prop({ required: true })
  chainId: number;

  @Prop({ required: true })
  blockNumber: number;

  @Prop({ required: true, lowercase: true })
  txHash: string;

  @Prop({ required: true })
  logIndex: number;

  @Prop({ lowercase: true })
  user?: string;

  @Prop({ type: MongooseSchema.Types.Mixed, required: true })
  args: Record<string, string>;
}

export type VaultEventDocument = HydratedDocument<VaultEvent>;
export const VaultEventSchema = SchemaFactory.createForClass(VaultEvent);

VaultEventSchema.plugin(commonFieldsPlugin, { name: VaultEvent.name });

VaultEventSchema.index({ txHash: 1, logIndex: 1 }, { unique: true });
VaultEventSchema.index({ eventName: 1, blockNumber: -1 });
VaultEventSchema.index({ user: 1, blockNumber: -1 });
