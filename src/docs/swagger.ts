import swaggerJsdoc from "swagger-jsdoc";

export const swaggerSpec = swaggerJsdoc({
  failOnErrors: true,
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Sistem Manajemen Inventaris Barang API",
      version: "1.0.0",
      description:
        "RESTful API sederhana untuk mengelola inventaris barang. " +
        "Endpoint barang memerlukan JWT dari /api/auth/login sebagai Bearer token.",
    },
    servers: [{ url: "http://localhost:3000" }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: "http",
          scheme: "bearer",
          bearerFormat: "JWT",
        },
      },
      parameters: {
        ItemId: {
          name: "id",
          in: "path",
          required: true,
          schema: { type: "integer", minimum: 1 },
          description: "ID barang",
        },
      },
      schemas: {
        RegisterInput: {
          type: "object",
          required: ["name", "email", "password"],
          properties: {
            name: { type: "string", example: "Budi Santoso" },
            email: { type: "string", format: "email", example: "budi@example.com" },
            password: { type: "string", minLength: 6, example: "rahasia123" },
          },
        },
        LoginInput: {
          type: "object",
          required: ["email", "password"],
          properties: {
            email: { type: "string", format: "email", example: "budi@example.com" },
            password: { type: "string", example: "rahasia123" },
          },
        },
        ItemInput: {
          type: "object",
          required: ["name", "stock", "price"],
          properties: {
            name: { type: "string", example: "Laptop ASUS ROG" },
            description: { type: "string", example: "Laptop gaming RTX 4060" },
            stock: { type: "integer", minimum: 0, example: 10 },
            price: { type: "number", exclusiveMinimum: 0, example: 15000000 },
          },
        },
        ItemUpdateInput: {
          type: "object",
          properties: {
            name: { type: "string", example: "Laptop ASUS ROG Strix" },
            description: { type: "string", example: "Laptop gaming RTX 4070" },
            stock: { type: "integer", minimum: 0, example: 8 },
            price: { type: "number", exclusiveMinimum: 0, example: 16500000 },
          },
        },
        User: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Budi Santoso" },
            email: { type: "string", format: "email", example: "budi@example.com" },
          },
        },
        Token: {
          type: "object",
          properties: {
            token: {
              type: "string",
              example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
            },
            user: { $ref: "#/components/schemas/User" },
          },
        },
        Item: {
          type: "object",
          properties: {
            id: { type: "integer", example: 1 },
            name: { type: "string", example: "Laptop ASUS ROG" },
            description: { type: "string", nullable: true, example: "Laptop gaming RTX 4060" },
            stock: { type: "integer", example: 10 },
            price: {
              type: "string",
              description: "Tipe Decimal dikirim sebagai string agar presisi tidak hilang",
              example: "15000000.00",
            },
            createdAt: { type: "string", format: "date-time" },
            updatedAt: { type: "string", format: "date-time" },
          },
        },
        RegisterResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Registrasi berhasil" },
            data: { $ref: "#/components/schemas/User" },
          },
        },
        LoginResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Login berhasil" },
            data: { $ref: "#/components/schemas/Token" },
          },
        },
        ItemResponse: {
          type: "object",
          properties: {
            message: { type: "string" },
            data: { $ref: "#/components/schemas/Item" },
          },
        },
        ItemListResponse: {
          type: "object",
          properties: {
            message: { type: "string" },
            data: {
              type: "array",
              items: { $ref: "#/components/schemas/Item" },
            },
            meta: {
              type: "object",
              properties: {
                page: { type: "integer", example: 1 },
                limit: { type: "integer", example: 10 },
                total: { type: "integer", example: 25 },
                totalPages: { type: "integer", example: 3 },
              },
            },
          },
        },
        MessageResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Barang berhasil dihapus" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            message: { type: "string", example: "Data yang dikirim tidak valid" },
            errors: {
              type: "array",
              items: {
                type: "object",
                properties: {
                  field: { type: "string", example: "stock" },
                  message: { type: "string", example: "Stok tidak boleh negatif" },
                },
              },
            },
          },
        },
      },
      responses: {
        ValidationError: {
          description: "Data yang dikirim tidak valid",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        Unauthorized: {
          description: "Token tidak ada, tidak valid, atau kedaluwarsa",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
        NotFound: {
          description: "Data tidak ditemukan",
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/ErrorResponse" },
            },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.ts"],
});
