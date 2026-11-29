import { IsArray, IsString, IsUUID } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @IsUUID()
  sessionId!: string;

  @IsArray()
  products!: [string, number][];
}
