import { Injectable } from '@nestjs/common';
import { OrderPort } from 'src/order/domain/ports/order.port';

@Injectable()
export class FindAllOrdersUseCase {
  constructor(private readonly orderPort: OrderPort) {}

  async execute() {
    const orders = await this.orderPort.findAllOrders();

    return orders;
  }
}
