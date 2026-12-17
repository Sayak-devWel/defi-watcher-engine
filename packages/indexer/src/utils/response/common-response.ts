import { ApiProperty } from '@nestjs/swagger';

export class CommonResponse {
  @ApiProperty({ type: String })
  message: string;

  @ApiProperty({ type: String })
  code: string;
}
