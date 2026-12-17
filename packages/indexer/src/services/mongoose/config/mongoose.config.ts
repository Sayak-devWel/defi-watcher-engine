import { MongooseModule } from "@nestjs/mongoose";
import { EnvService } from "../../env/env.service";

export const mongooseConfig = MongooseModule.forRootAsync({
  inject: [EnvService],
  useFactory: (env: EnvService) => ({ uri: env.mongoConnectionString }),
});
