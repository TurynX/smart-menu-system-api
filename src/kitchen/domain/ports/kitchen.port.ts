export abstract class KitchenPort {
  abstract updateOrders(orders: any[]): Promise<void>;
}
