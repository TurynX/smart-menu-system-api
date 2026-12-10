import {
  ForbiddenException,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { KitchenPort } from 'src/kitchen/domain/ports/kitchen.port';
import { OrderPort } from 'src/order/domain/ports/order.port';
import { ProductPort } from 'src/product/domain/ports/product.port';
import { SessionPort } from 'src/session/domain/ports/session.port';

@Injectable()
export class CreateOrderUseCase {
  constructor(
    private readonly sessionPort: SessionPort,
    private readonly orderPort: OrderPort,
    private readonly productPort: ProductPort,
    private readonly kitchenPort: KitchenPort,
  ) {}

  async execute(
    sessionId: string,
    userId: string,
    products: [string, number][],
  ) {
    const sessionIsYours = await this.sessionPort.findSessionById(sessionId);
    if (sessionIsYours.userId !== userId) {
      throw new ForbiddenException('This session is not yours');
    }
    const productIds = products.map((p) => p[0]);

    const productsExists = await this.productPort.findProductsByIds(productIds);

    if (productIds.length !== productsExists.length) {
      throw new NotFoundException('1 or more products does not exists');
    }

    let calculatedTotal = 0;

    products.map(([productId, quantity]) => {
      const product = productsExists.find((p) => p.id === productId);
      calculatedTotal += product!.price * quantity;
    });

    const order = await this.orderPort.createOrder(
      userId,
      sessionId,
      products,
      calculatedTotal,
    );

    if (!order) throw new InternalServerErrorException('Error creating order');

    const orders = await this.orderPort.findAllOrders();
    await this.kitchenPort.updateOrders(orders);

    return order;
  }
}
