import {
  BadRequestException,
  Body,
  Controller,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreateCheckoutSessionUseCase } from 'src/payment/application/create-checkout-session.use-case';
import { CreateCheckoutSessionDto } from '../dtos/payment.dtos';
import Stripe, { PaymentIntent } from 'stripe';
import {
  SessionPort,
  SessionStatus,
} from 'src/session/domain/ports/session.port';
import { AuthGuard } from 'src/auth/infrastructure/guards/auth.guard';

@Controller('payment')
export class PaymentController {
  private stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
    apiVersion: '2026-11-18.endive',
  });

  constructor(
    private readonly createCheckoutSessionUseCase: CreateCheckoutSessionUseCase,
    private readonly sessionPort: SessionPort,
  ) {}
  @UseGuards(AuthGuard)
  @Post()
  async createCheckoutSession(
    @Req() req: Request,
    @Body() body: CreateCheckoutSessionDto,
  ) {
    const userId = req['user'].sub;
    console.log(userId);
    const payment = await this.createCheckoutSessionUseCase.execute(
      userId,
      body.sessionId,
    );

    return payment;
  }

  @Post('webhook')
  async webHook(@Req() req: Request) {
    const sig = req.headers['stripe-signature'];
    const endPointSecret = process.env.STRIPE_WEBHOOK_SECRET;
    let event!: Stripe.Event;
    try {
      if (!endPointSecret) {
        throw new BadRequestException('Webhook secret is not defined.');
      }

      event = this.stripe.webhooks.constructEvent(
        (req as any).rawBody,
        sig,
        endPointSecret,
      );
    } catch (error) {
      console.log(error);
      throw new BadRequestException(' Webhook signature verification failed.');
    }

    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        const metadata = session.metadata;
        await this.sessionPort.updateSession(
          metadata!.sessionId,
          SessionStatus.NO,
        );

        await this.sessionPort.createSession(metadata!.userId);
        break;
      }

      default:
        console.log(`Unhandled event type ${event.type}`);
    }

    return { received: true };
  }
}
