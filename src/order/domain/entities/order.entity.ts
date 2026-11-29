export class OrderEntity {
  constructor(
    public readonly id: string,
    public readonly userId: string,
    public readonly sessionId: string,
    public readonly total: number,
    public readonly createdAt: string,
    public readonly tableName?: string,
  ) {}
}
