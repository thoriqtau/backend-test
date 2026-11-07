# Sistem Manajemen Inventaris Barang API

## Menjalankan

Docker:

```bash
cp .env.example .env
docker compose up --build -d
```

API di http://localhost:3000, dokumentasi Swagger di http://localhost:3000/api-docs.

Tanpa Docker (MySQL sendiri): salin `.env.example` menjadi `.env`, arahkan `DATABASE_URL` ke MySQL Anda, lalu:

```bash
npm install
npx prisma migrate dev
npm run dev
```

## Struktur Project

```
├── tsconfig.json               # strict, noEmit (type-check), dijalankan via tsx
├── prisma7.config.ts           # konfigurasi Prisma CLI
├── prisma/
│   ├── schema.prisma           # model User & Item
│   └── migrations/
└── src/
    ├── app.ts                  # setup express, mount router, swagger, error handler
    ├── server.ts               # entry point
    ├── config/
    │   ├── env.ts              # validasi environment berbasis Zod, gagal cepat saat startup
    │   └── database.ts         # PrismaClient + driver adapter MySQL
    ├── routes/
    │   ├── auth.ts             # router auth + anotasi Swagger
    │   └── item.ts             # router barang + anotasi Swagger
    ├── controllers/            # status code & bentuk respons
    ├── services/               # logika bisnis
    ├── schemas/                # skema zod + tipe z.infer
    ├── middlewares/
    │   ├── auth.ts             # verifikasi Bearer JWT & attach req.user
    │   ├── validate.ts         # validasi zod body/query/params
    │   └── error.ts            # error handler terpusat
    ├── utils/httpError.ts      # error berstatus HTTP untuk dilempar service
    ├── types/express.d.ts      # augmentasi tipe Request (req.validated & req.user)
    ├── docs/swagger.ts         # definisi OpenAPI 3
    └── generated/prisma/       # hasil prisma generate (gitignored)
```

## Jawaban Pertanyaan Pemahaman

### 1. Alur Request

```
Client
  -> Express (app.ts)          : json parser, mount router
  -> Router (routes/)          : daftarkan endpoint
  -> Middleware (middlewares/) : auth (JWT verifikasi token & attach user), lalu validate (zod)
  -> Controller (controllers/) : susun status code & bentuk respons
  -> Service (services/)       : logika bisnis
  -> Prisma Client (config/database.ts)
  -> MySQL
```

Error tidak dibalik ke controller. Setiap layer melempar, Express 5 meneruskan rejection async handler ke `middlewares/error.ts`:

| Error | Respons |
|---|---|
| `ZodError` | 400 |
| `P2002` (unique constraint duplikat) | 409 |
| `P2025` (data tidak ada) | 404 |
| Lainnya | 500 |

Kenapa dipisah?

- **Controller**: cuma urusan HTTP.
- **Service**: logika bisnis, bisa diuji tanpa HTTP.
- **Middleware validate**: payload bersih sebelum menyentuh service.
- **Satu pintu error**: setiap endpoint tidak menulis penanganannya sendiri.

### 2. Keamanan & Token

Rekomendasi: **HttpOnly cookie**.

Kenapa bukan local storage?

- Local storage bisa dibaca JavaScript. Satu baris script XSS cukup untuk mencuri token.
- HttpOnly tidak bisa dibaca JS. Token selamat dari pencurian.

Risiko HttpOnly: **CSRF**.

- Browser melampirkan cookie otomatis ke setiap request ke domainnya, termasuk yang dipicu attacker.
- Mitigasi: `SameSite=Lax`/`Strict` + CSRF token untuk operasi yang mengubah data.

Kapan local storage masuk akal?

- API murni untuk SPA terpisah atau aplikasi mobile via Bearer header.
- Konsekuensinya: kebersihan XSS jadi tanggung jawab penuh frontend, masa berlaku token dibuat pendek.

API ini mengembalikan JWT di body sesuai soal, jadi keputusan penyimpanan ada di frontend.

### 3. Penanganan Konkurensi

Masalahnya: pola baca-dulu-tulis-belakangan.

1. Request A membaca stok: 1
2. Request B membaca stok: 1
3. A menulis 0, B menulis -1. Rusak.

Pencegahannya: cek dan tulis jadi **satu operasi atomik di database**.

**a. Conditional atomic update (utama)**

```ts
prisma.item.updateMany({
  where: { id, stock: { gte: qty } },
  data: { stock: { decrement: qty } },
});
```

- Satu statement `UPDATE ... WHERE id = ? AND stock >= ?`, memegang row lock.
- Request kedua dieksekusi setelah A selesai.
- `count === 0` berarti stok kurang: tolak request.

**b. Pessimistic lock (untuk transaksi besar)**

- Prisma interactive transaction + `SELECT ... FOR UPDATE`.
- Baris dikunci sampai commit/rollback; request kedua menunggu.

**c. CHECK constraint `stock >= 0`**

- Pengaman terakhir: sekalipun ada bug di aplikasi, database menolak nilai negatif.

Endpoint tugas ini hanya mengeset stok via POST/PUT yang divalidasi tidak negatif. Ketiga pola di atas dipakai begitu ada endpoint pengurangan stok.
