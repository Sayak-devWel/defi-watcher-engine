import { Module } from "@nestjs/common";
import { EnvModule } from "../services/env/env.module";
import { EventsModule } from "../services/events/events.module";
import { mongooseConfig } from "../services/mongoose/config/mongoose.config";
import { WatcherService } from "../services/watcher/watcher.service";
import { AppController } from "./app.controller";
import { AppService } from "./app.service";

@Module({
  imports: [
    EnvModule,
    mongooseConfig,
    EventsModule,
  ],
  controllers: [AppController],
  providers: [AppService, WatcherService],
})
export class AppModule {}
