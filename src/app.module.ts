import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';
import { ProductModule } from './product/product.module';
import { OrderModule } from './order/order.module';
import { SessionModule } from './session/session.module';
import { PaymentModule } from './payment/payment.module';
import { KitchenModule } from './kitchen/kitchen.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: process.env.NODE_ENV === 'test' ? '.env.test' : '.env',
    }),
    AuthModule,
    ProductModule,
    OrderModule,
    SessionModule,
    PaymentModule,
    KitchenModule,
  ],
})
export class AppModule {}
