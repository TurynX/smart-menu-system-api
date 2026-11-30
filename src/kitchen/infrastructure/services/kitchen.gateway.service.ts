import {
  OnGatewayConnection,
  OnGatewayDisconnect,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';

import { Server, Socket } from 'socket.io';
import { KitchenPort } from 'src/kitchen/domain/ports/kitchen.port';

@WebSocketGateway({
  cors: {
    origin: '*',
  },
})
export class KitchenGateway
  implements KitchenPort, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    console.log(`Painel do balcão conectado: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    console.log(`Painel do balcão desconectado: ${client.id}`);
  }

  async updateOrders(orders: any[]) {
    this.server.emit('orders', orders);
  }
}
