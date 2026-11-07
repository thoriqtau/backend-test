import { z } from "zod";

export const itemInputSchema = z.object({
  name: z.string().trim().min(1, "Nama barang wajib diisi"),
  description: z.string().trim().optional(),
  stock: z.int("Stok harus berupa bilangan bulat").min(0, "Stok tidak boleh negatif"),
  price: z.number("Harga harus berupa angka").positive("Harga harus lebih dari 0"),
});

export const itemUpdateSchema = itemInputSchema.partial();

export const listQuerySchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const idParamSchema = z.object({
  id: z.coerce.number().int().positive("ID harus berupa bilangan bulat positif"),
});

export type ItemInput = z.infer<typeof itemInputSchema>;
export type ItemUpdateInput = z.infer<typeof itemUpdateSchema>;
export type ListQuery = z.infer<typeof listQuerySchema>;
