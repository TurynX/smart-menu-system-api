import { BadRequestException } from '@nestjs/common';
import { PaymentEntity } from 'src/payment/domain/entities/payment.entity';
import { PaymentPort } from 'src/payment/domain/ports/payment.port';
import Stripe from 'stripe';

export class PaymentService implements PaymentPort {
  private stripe: Stripe;
  constructor() {
    this.stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
      apiVersion: '2026-11-18.endive',
    });
  }

  async createCheckoutSession(
    userId: string,
    sessionId: string,
    price: number,
  ) {
    console.log(price);
    const session = await this.stripe.checkout.sessions.create({
      allowed_payment_method_types: ['card'],
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Restaurant',
            },
            unit_amount: price * 100,
          },
          quantity: 1,
        },
      ],

      metadata: {
        userId,
        sessionId,
      },
      mode: 'payment',
      success_url: 'https://www.youtube.com/',
      cancel_url: 'https://www.youtube.com/',
    });

    if (!session.url) {
      throw new BadRequestException('Something went wrong');
    }

    return new PaymentEntity(session.url);
  }
}
