import { BadRequestException, Injectable } from "@nestjs/common";
import { RESPONSE_CODES } from "../utils/response/response-code";
import { DataResponse } from "../utils/response/index";

export interface RootStatus {
  message: string;
  status: string;
  apiDocs: string;
}

@Injectable()
export class AppService {
  getRoot(): RootStatus {
    return {
      message: "API is running",
      status: "ok",
      apiDocs: "/api/docs",
    };
  }

  getHello(): string {
    return "Hello World!";
  }

  getSuccess(): DataResponse<null> {
    return new DataResponse(null, "done", RESPONSE_CODES["dw-succ-200"]);
  }

  getError(): never {
    throw new BadRequestException({
      message: "bad request",
      code: RESPONSE_CODES["err-sys-br-01"],
    });
  }
}
