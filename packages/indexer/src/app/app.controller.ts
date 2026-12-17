import { Controller, Get, HttpCode, HttpStatus, Post } from "@nestjs/common";
import {
  ApiBadRequestResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from "@nestjs/swagger";
import { Public } from "../utils/decorators/public-key";
import { CommonResponse } from "../utils/response/common-response";
import { AppService, RootStatus } from "./app.service";
import { DataResponse } from "../utils/response/index";

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Public()
  @ApiTags("Health Check")
  @ApiOperation({ summary: "Service status and link to the API docs" })
  @ApiOkResponse({
    description: "The service is running",
    schema: {
      example: { message: "API is running", status: "ok", apiDocs: "/api/docs" },
    },
  })
  getRoot(): RootStatus {
    return this.appService.getRoot();
  }

  @Get("hello")
  @Public()
  @ApiTags("Health Check")
  @ApiOperation({ summary: "Plain-text hello, for a quick smoke test" })
  @ApiOkResponse({ description: "Greeting", type: String })
  getHello(): string {
    return this.appService.getHello();
  }

  @Post("test-success")
  @Public()
  @HttpCode(HttpStatus.OK)
  @ApiTags("Test")
  @ApiOperation({ summary: "Returns a sample success envelope" })
  @ApiOkResponse({
    description: "Success envelope (DataResponse)",
    schema: { example: { data: null, message: "done", code: "dw-succ-200" } },
  })
  getSuccess(): DataResponse<null> {
    return this.appService.getSuccess();
  }

  @Post("test-error")
  @Public()
  @ApiTags("Test")
  @ApiOperation({ summary: "Always fails with 400, to exercise the error envelope" })
  @ApiBadRequestResponse({ description: "Always returned", type: CommonResponse })
  getError(): never {
    return this.appService.getError();
  }
}
