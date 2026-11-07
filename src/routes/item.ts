import { Router } from "express";
import * as controller from "../controllers/item";
import validate from "../middlewares/validate";
import auth from "../middlewares/auth";
import { idParamSchema, itemInputSchema, itemUpdateSchema, listQuerySchema } from "../schemas/item";

export const itemRouter = Router();

/**
 * @openapi
 * /api/items:
 *   post:
 *     summary: Tambah barang baru
 *     description: Menambahkan barang ke inventaris. Memerlukan login.
 *     tags: [Items]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ItemInput'
 *     responses:
 *       201:
 *         description: Barang berhasil ditambahkan
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ItemResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
itemRouter.post("/", auth, validate(itemInputSchema), controller.create);

/**
 * @openapi
 * /api/items:
 *   get:
 *     summary: Daftar barang
 *     description: Menampilkan daftar barang dengan pencarian nama dan pagination. Memerlukan login.
 *     tags: [Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - name: search
 *         in: query
 *         required: false
 *         schema:
 *           type: string
 *         description: Kata kunci pencarian nama barang
 *       - name: page
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           default: 1
 *       - name: limit
 *         in: query
 *         required: false
 *         schema:
 *           type: integer
 *           minimum: 1
 *           maximum: 100
 *           default: 10
 *     responses:
 *       200:
 *         description: Daftar barang beserta meta pagination
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ItemListResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 */
itemRouter.get("/", auth, validate(listQuerySchema, "query"), controller.list);

/**
 * @openapi
 * /api/items/{id}:
 *   put:
 *     summary: Edit data barang
 *     description: Memperbarui sebagian atau seluruh field barang. Memerlukan login.
 *     tags: [Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ItemId'
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ItemUpdateInput'
 *     responses:
 *       200:
 *         description: Barang berhasil diperbarui
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ItemResponse'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
itemRouter.put(
  "/:id",
  auth,
  validate(idParamSchema, "params"),
  validate(itemUpdateSchema),
  controller.update
);

/**
 * @openapi
 * /api/items/{id}:
 *   delete:
 *     summary: Hapus barang
 *     description: Menghapus barang dari inventaris. Memerlukan login.
 *     tags: [Items]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - $ref: '#/components/parameters/ItemId'
 *     responses:
 *       200:
 *         description: Barang berhasil dihapus
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/MessageResponse'
 *       401:
 *         $ref: '#/components/responses/Unauthorized'
 *       404:
 *         $ref: '#/components/responses/NotFound'
 */
itemRouter.delete("/:id", auth, validate(idParamSchema, "params"), controller.remove);
