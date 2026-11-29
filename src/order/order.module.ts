import { forwardRef, Module } from '@nestjs/common';
import { PrismaService } from 'src/lib/repository/prisma.service';
import { OrderRepository } from './infrastructure/repositories/order.repository';
import { OrderPort } from './domain/ports/order.port';
import { CreateOrderUseCase } from './application/use-cases/create-order.use-case';
import { OrderController } from './infrastructure/controllers/order.controller';
import { AuthModule } from 'src/auth/auth.module';
import { FindAllOrdersUseCase } from './application/use-cases/find-all-orders.use-case';
import { PaymentModule } from 'src/payment/payment.module';
import { ProductModule } from 'src/product/product.module';
import { SessionModule } from 'src/session/session.module';

@Module({
  imports: [
    AuthModule,
    ProductModule,
    SessionModule,
    forwardRef(() => PaymentModule),
  ],
  providers: [
    PrismaService,
    { useClass: OrderRepository, provide: OrderPort },
    CreateOrderUseCase,
    FindAllOrdersUseCase,
  ],

  controllers: [OrderController],
  exports: [OrderPort],
})
export class OrderModule {}
