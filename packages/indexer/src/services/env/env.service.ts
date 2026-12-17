import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { Address } from "viem";
import { Environment, EnvironmentVariables } from "../../utils/helpers/env.validation";

@Injectable()
export class EnvService {
  constructor(
    private readonly config: ConfigService<EnvironmentVariables, true>,
  ) {}

  get nodeEnv(): Environment {
    return this.config.get("NODE_ENV", { infer: true });
  }

  get isProduction(): boolean {
    return this.nodeEnv === Environment.Production;
  }

  get mongoConnectionString(): string {
    return this.config.get("MONGO_CONNECTION_STRING", { infer: true });
  }

  get rpcUrl(): string {
    return this.config.get("BASE_SEPOLIA_RPC_URL", { infer: true });
  }

  get vaultAddress(): Address {
    return this.config.get("VAULT_ADDRESS", { infer: true }) as Address;
  }

  get port(): number {
    return this.config.get("PORT", { infer: true });
  }
}
