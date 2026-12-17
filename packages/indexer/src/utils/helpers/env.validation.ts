import { plainToInstance, Type } from "class-transformer";
import {
  IsEnum,
  IsEthereumAddress,
  IsInt,
  IsOptional,
  Matches,
  Max,
  Min,
  validateSync,
} from "class-validator";

export enum Environment {
  Development = "development",
  Production = "production",
}

const DEFAULT_VAULT_ADDRESS = "0xa6fe868820F696780CD96d0dd71aA1be0d7Fb912";

export class EnvironmentVariables {
  @IsOptional()
  @IsEnum(Environment)
  NODE_ENV: Environment = Environment.Development;

  @Matches(/^mongodb(\+srv)?:\/\//, {
    message: "MONGO_CONNECTION_STRING must be set and start with mongodb:// or mongodb+srv://",
  })
  MONGO_CONNECTION_STRING: string;

  @Matches(/^https?:\/\//, {
    message: "BASE_SEPOLIA_RPC_URL must be set and start with http:// or https://",
  })
  BASE_SEPOLIA_RPC_URL: string;

  @IsOptional()
  @IsEthereumAddress()
  VAULT_ADDRESS: string = DEFAULT_VAULT_ADDRESS;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: "PORT must be a whole number" })
  @Min(1, { message: "PORT must be at least 1" })
  @Max(65535, { message: "PORT must be at most 65535" })
  PORT: number = 6009;
}

export function validateEnv(config: Record<string, unknown>): EnvironmentVariables {
  const validated = plainToInstance(EnvironmentVariables, config);
  const errors = validateSync(validated);

  if (errors.length > 0) {
    const messages = errors.flatMap((error) => Object.values(error.constraints ?? {}));
    throw new Error(`Invalid environment configuration:\n - ${messages.join("\n - ")}`);
  }

  return validated;
}
