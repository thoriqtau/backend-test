import { prisma } from "../config/database";
import type { ItemInput, ItemUpdateInput, ListQuery } from "../schemas/item";

export async function create(data: ItemInput) {
  return prisma.item.create({ data });
}

export async function list({ search, page, limit }: ListQuery) {
  const where = search ? { name: { contains: search } } : {};

  // MySQL default collation (ci) makes contains case-insensitive; Prisma's mode:"insensitive" is PostgreSQL-only.
  const [items, total] = await prisma.$transaction([
    prisma.item.findMany({
      where,
      skip: (page - 1) * limit,
      take: limit,
      orderBy: { createdAt: "desc" },
    }),
    prisma.item.count({ where }),
  ]);

  return { items, total };
}

export async function update(id: number, data: ItemUpdateInput) {
  // Missing ID throws P2025 → caught as 404 in error handler.
  return prisma.item.update({ where: { id }, data });
}

export async function remove(id: number) {
  return prisma.item.delete({ where: { id } });
}
