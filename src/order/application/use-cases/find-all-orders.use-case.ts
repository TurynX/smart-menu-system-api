import { ForbiddenException, Injectable } from '@nestjs/common';
import { AuthPort } from 'src/auth/domain/ports/auth.port';
import { OrderPort } from 'src/order/domain/ports/order.port';

@Injectable()
export class FindAllOrdersUseCase {
  constructor(
    private readonly orderPort: OrderPort,
    private readonly authPort: AuthPort,
  ) {}

  async execute(userId: string) {
    const user = await this.authPort.findUserById(userId);

    if (!user || user.role !== 'admin') {
      throw new ForbiddenException('You are not authorized to retrive orders');
    }
    const orders = await this.orderPort.findAllOrders();

    return orders;
  }
}
