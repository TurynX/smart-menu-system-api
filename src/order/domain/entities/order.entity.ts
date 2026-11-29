export class OrderEntity {
  constructor(
    private readonly id: string,
    private readonly userId: string,
    private readonly sessionId: string,
    private readonly createdAt: string,
    private readonly tableName?: string,
  ) {}
}
