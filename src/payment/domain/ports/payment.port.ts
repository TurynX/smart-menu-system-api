import { PaymentEntity } from '../entities/payment.entity';

export abstract class PaymentPort {
  abstract createCheckoutSession(
    userId: string,
    sessionId: string,
    price: number,
  ): Promise<PaymentEntity>;
}
