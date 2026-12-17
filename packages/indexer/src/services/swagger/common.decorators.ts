import { ApiProperty } from '@nestjs/swagger';

export class MessageResponse {
  @ApiProperty()
  message: string;
}

export class DataResponseDTO<T> {
  @ApiProperty()
  data: T;
}
