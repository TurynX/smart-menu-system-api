import { forwardRef, Module } from '@nestjs/common';
import { PaymentService } from './infrastructure/services/payment.service';
import { PaymentController } from './infrastructure/controllers/payment.controller';
import { CreateCheckoutSessionUseCase } from './application/create-checkout-session.use-case';
import { PaymentPort } from './domain/ports/payment.port';
import { SessionModule } from 'src/session/session.module';
import { AuthModule } from 'src/auth/auth.module';
import { OrderModule } from 'src/order/order.module';

@Module({
  imports: [AuthModule, SessionModule, forwardRef(() => OrderModule)],
  providers: [
    { useClass: PaymentService, provide: PaymentPort },
    CreateCheckoutSessionUseCase,
  ],
  controllers: [PaymentController],
  exports: [PaymentPort],
})
export class PaymentModule {}
