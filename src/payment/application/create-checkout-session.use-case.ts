import { Injectable, NotFoundException } from '@nestjs/common';
import { PaymentPort } from '../domain/ports/payment.port';
import { SessionPort } from 'src/session/domain/ports/session.port';
import { OrderPort } from 'src/order/domain/ports/order.port';

@Injectable()
export class CreateCheckoutSessionUseCase {
  constructor(
    private readonly paymentPort: PaymentPort,
    private readonly sessionPort: SessionPort,
    private readonly orderPort: OrderPort,
  ) {}

  async execute(userId: string, sessionId: string) {
    const session = await this.sessionPort.findSessionById(sessionId);

    if (!session) throw new NotFoundException('Session not found');

    const orders = await this.orderPort.findOrdersBySessionId(sessionId);

    if (!orders) throw new NotFoundException('Orders not found');

    let ordersTotal = 0;

    for (let i = 0; i < orders.length; i++) {
      ordersTotal += orders[i].total;
    }

    const payment = await this.paymentPort.createCheckoutSession(
      userId,
      sessionId,
      ordersTotal,
    );

    return payment;
  }
}
