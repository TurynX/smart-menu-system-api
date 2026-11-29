import { Module } from '@nestjs/common';
import { PrismaService } from 'src/lib/repository/prisma.service';
import { OrderRepository } from './infrastructure/repositories/order.repository';
import { OrderPort } from './domain/ports/order.port';
import { CreateOrderUseCase } from './application/use-cases/create-order.use-case';
import { OrderController } from './infrastructure/controllers/order.controller';
import { AuthModule } from 'src/auth/auth.module';

@Module({
  imports: [AuthModule],
  providers: [
    PrismaService,
    { useClass: OrderRepository, provide: OrderPort },
    CreateOrderUseCase,
  ],

  controllers: [OrderController],
})
export class OrderModule {}
