# Sistem Manajemen Inventaris Barang API

## Cara Menjalankan

Docker:

```bash
# 1. Clone repository
git clone <repo-url>
cd backend-test

# 2. Siapkan environment
cp .env.example .env 

# 3. Jalankan server
docker compose up --build -d
```

- API - http://localhost:3000
- Swagger - http://localhost:3000/api-docs.

---

Tanpa Docker (butuh MySQL yang sudah berjalan):

```bash
# 1. Clone repository
git clone <repo-url>
cd backend-test

# 2. Siapkan environment
cp .env.example .env

# 3. Install dependensi
npm install

# 4. Migrasi database
npx prisma migrate dev

# 5. Jalankan server
npm run dev
```

## Struktur Project

```
├── tsconfig.json               
├── prisma7.config.ts          
├── prisma/
│   ├── schema.prisma         
│   └── migrations/
└── src/
    ├── app.ts                
    ├── server.ts           
    ├── config/
    │   ├── env.ts         
    │   └── database.ts
    ├── routes/
    │   ├── auth.ts     
    │   └── item.ts        
    ├── controllers/            
    ├── services/            
    ├── schemas/              
    ├── middlewares/
    │   ├── auth.ts   
    │   ├── validate.ts     
    │   └── error.ts         
    ├── utils/httpError.ts   
    ├── types/express.d.ts   
    ├── docs/swagger.ts       
    └── generated/prisma/   
```

## Jawab Pertanyaan Wajib
### Soal 1:
**Alur Request:** Jelaskan alur perjalanan sebuah request dari saat API dipanggil oleh client hingga data tersimpan di database. (Misal: Router -> Middleware -> Controller -> Service -> Repository). Mengapa Anda memisahkan logic seperti itu?

### Jawab:
**Alur perjalanan request dari client hingga data tersimpan di database:**

```text
Client
  |
  v
Express (app.ts)
  |-- JSON Parser
  |-- Mount Router
  |
  v
Router (routes/)
  |-- Menentukan endpoint dan HTTP method
  |
  v
Middleware (middlewares/)
  |-- Authentication: memverifikasi JWT dan mengambil data user
  |-- Validation: memvalidasi request menggunakan Zod
  |
  v
Controller (controllers/)
  |-- Menerima request
  |-- Memanggil service
  |-- Mengatur HTTP status code dan response
  |
  v
Service (services/)
  |-- Menjalankan business logic
  |-- Menentukan operasi yang perlu dilakukan
  |
  v
Prisma Client (config/database.ts)
  |-- Menjalankan query database
  |
  v
MySQL
  |-- Menyimpan atau mengambil data
```

Setelah database berhasil memproses query, hasilnya dikembalikan melalui Prisma ke Service, kemudian Controller mengirimkan response kepada Client.

**Bagaimana penanganan error?**

Error ditangani secara terpusat melalui `middlewares/error.ts`, sehingga setiap controller tidak perlu menulis penanganan error yang berulang.


Contoh pemetaan error:

| Error | HTTP Status | Keterangan |
|---|---|---|
| `ZodError` | 400 | Request tidak valid |
| `P2002` | 409 | Data melanggar unique constraint |
| `P2025` | 404 | Data yang dicari tidak ditemukan |
| Error lainnya | 500 | Internal Server Error |

Error yang dikirim kepada client sebaiknya memiliki pesan yang sesuai dan tidak membocorkan detail internal aplikasi atau database.

### Mengapa logic dipisahkan ke beberapa layer?

Pemisahan ini bertujuan menerapkan prinsip **Separation of Concerns**, yaitu setiap bagian aplikasi memiliki tanggung jawab yang jelas.

- **Router:** Mengatur endpoint dan menghubungkan request dengan middleware serta controller.
- **Middleware:** Menangani proses sebelum request masuk ke controller, seperti autentikasi dan validasi.
- **Controller:** Mengatur komunikasi HTTP, menerima request, memanggil service, dan mengirimkan response.
- **Service:** Menangani business logic agar aturan bisnis tidak bercampur dengan HTTP.
- **Prisma Client:** Menangani komunikasi dan query ke database.

Saya menggunakan pendekatan pemisahan layer agar setiap bagian aplikasi memiliki tanggung jawab masing-masing. Controller fokus pada HTTP, Service fokus pada business logic, sedangkan Prisma menangani akses database. Dengan demikian, aplikasi lebih mudah dikembangkan, diuji, dan dipelihara.

---

### Soal 2:
**Keamanan & Token:** Dimana sebaiknya frontend menyimpan token JWT yang dikembalikan oleh API ini (Local Storage atau HttpOnly Cookie)? Apa alasan dan risiko keamanannya? 

### Jawab:
Rekomendasi: **HttpOnly cookie**.
- `HttpOnly: true` - Mencegah JavaScript membaca token.
- `Secure: true` - Memastikan cookie hanya dikirim melalui HTTPS.
- `SameSite=Strict` - Membatasi pengiriman cookie lintas situs.
- `CSRF Token` - Melindungi request yang mengubah data.

JWT sebaiknya disimpan menggunakan HttpOnly Cookie daripada Local Storage karena lebih aman dari risiko pencurian token melalui serangan XSS (Cross-Site Scripting).

---

Alasan tidak menggunakan Local Storage:
- Token dapat dibaca oleh JavaScript.
- Jika aplikasi terkena serangan XSS, attacker dapat mencuri token dan menggunakannya untuk mengakses API sebagai pengguna.

Risiko HttpOnly Cookie juga tetap, yaitu serangan **CSRF**.

- Browser melampirkan cookie otomatis ke setiap request ke domainnya, termasuk yang dipicu attacker.
- Solusinya adalah dengan konfigrasi `SameSite=Strict + CSRF token` untuk operasi yang mengubah data.

---

### Soal 3:
**Penanganan Konkurensi (Concurrency):** Misalkan API Anda dipublish ke publik, lalu ada 2 user yang secara TEPAT BERSAMAAN melakukan request untuk mengurangi stok barang X (stok tersisa: 1). Bagaimana cara Anda mencegah stok menjadi -1 di database?

### Jawab:
**Contoh masalah**:
```
Stok awal = 1

User A membaca stok = 1
User B membaca stok = 1

User A mengurangi stok menjadi 0
User B mengurangi stok menjadi -1
```
Solusinya dengan menggunakan **Atomic Conditional Update** pada operasi database untuk mencegah race condition.

```ts
const result = await prisma.item.updateMany({
  where: {
    id: itemId,
    stock: { gte: qty }
  },
  data: {
    stock: { decrement: qty }
  }
});

if (result.count === 0) {
  throw new Error("Stok tidak mencukupi");
}
```

Cara kerjanya:
```
Stok awal = 1

User A melakukan UPDATE
Database mengunci baris yang sedang diubah.
Stok menjadi 0.
UPDATE berhasil (count = 1).

User B melakukan UPDATE
Database memproses setelah perubahan User A.
Kondisi stock >= 1 tidak lagi terpenuhi.
UPDATE gagal mengubah baris (count = 0).

Hasil akhir:
Stok = 0
```