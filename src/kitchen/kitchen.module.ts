import { Module } from '@nestjs/common';
import { KitchenGateway } from './infrastructure/services/kitchen.gateway.service';
import { KitchenPort } from './domain/ports/kitchen.port';

@Module({
  providers: [{ useClass: KitchenGateway, provide: KitchenPort }],

  exports: [KitchenPort],
})
export class KitchenModule {}
