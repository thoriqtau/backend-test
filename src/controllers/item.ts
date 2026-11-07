import type { Request, Response } from "express";
import * as itemService from "../services/item";
import type { ItemInput, ItemUpdateInput, ListQuery } from "../schemas/item";
import { getBody, getParams, getQuery } from "../middlewares/validate";

export async function create(req: Request, res: Response) {
  const item = await itemService.create(getBody<ItemInput>(req));
  res.status(201).json({ message: "Barang berhasil ditambahkan", data: item });
}

export async function list(req: Request, res: Response) {
  const query = getQuery<ListQuery>(req);
  const { items, total } = await itemService.list(query);

  res.json({
    message: "Daftar barang",
    data: items,
    meta: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  });
}

export async function update(req: Request, res: Response) {
  const { id } = getParams<{ id: number }>(req);
  const item = await itemService.update(id, getBody<ItemUpdateInput>(req));
  res.json({ message: "Barang berhasil diperbarui", data: item });
}

export async function remove(req: Request, res: Response) {
  const { id } = getParams<{ id: number }>(req);
  await itemService.remove(id);
  res.json({ message: "Barang berhasil dihapus" });
}
