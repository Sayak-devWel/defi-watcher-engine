import { v4 as uuidv4 } from "uuid";
import { Schema } from "mongoose";
import { prefixes } from "../prefixes";

export interface CommonFieldsOptions {
  name: string;
}

export default function commonFieldsPlugin(schema: Schema, options: CommonFieldsOptions) {
  const prefix = (prefixes as Record<string, string | undefined>)[options.name];
  if (!prefix) {
    throw new Error(`No id prefix registered for model "${options.name}" in prefixes.ts`);
  }

  schema.add({
    _id: {
      type: String,
      default: function genId() {
        return prefix + "::" + uuidv4();
      },
    },
  });

  schema.set("toJSON", {
    transform: (_doc, ret: Record<string, unknown>) => {
      ret.id = ret._id; // Map _id to id
      delete ret._id; // Remove the original _id field
      delete ret.__v; // Remove the version key
      delete ret.keywords; // Remove keywords used for db search
    },
  });

  schema.set("timestamps", true);
}
