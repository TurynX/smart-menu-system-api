import { IsArray, IsEnum, IsString, IsUUID } from 'class-validator';
import { OrderStatus } from 'src/order/domain/ports/order.port';

export class CreateOrderDto {
  @IsString()
  @IsUUID()
  sessionId!: string;

  @IsArray()
  products!: [string, number][];
}

export class UpdateOrderDto {
  @IsEnum(OrderStatus)
  status!: OrderStatus;
}
