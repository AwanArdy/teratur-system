import "./docs/zodOpenapi.js";
import express from "express";
import helmet from "helmet";
import cors from 'cors';
import { pinoHttp } from "pino-http";
import { Scalar } from "@scalar/express-api-reference";
import { env } from "./config/env.js";
import { logger } from "./lib/logger.js";
import { generateOpenApiDocument } from "./docs/openapi.js";
import { requestId } from "./middleware/requestId.js";
import { errorHandler } from "./middleware/errorHandler.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { meRouter } from "./modules/me/me.routes.js";
import { organizationsRouter } from "./modules/organizations/organizations.routes.js";
import { outletsRouter } from "./modules/outlets/outlets.routes.js";
import { warehousesRouter, warehouseSingleRouter } from "./modules/warehouses/warehouses.routes.js";
import { billingRouter } from "./modules/billing/billing.routes.js";
import { suppliersRouter } from "./modules/suppliers/suppliers.routes.js";
import { ingredientsRouter } from "./modules/ingredients/ingredients.routes.js";
import { productsRouter } from "./modules/products/products.routes.js";
import { inventoryRouter } from "./modules/inventory/inventory.routes.js";
import { salesRouter } from "./modules/sales/sales.routes.js";
import { expensesRouter } from "./modules/expenses/expenses.routes.js";
import { dashboardRouter } from "./modules/dashboard/dashboard.routes.js";
import { transfersRouter } from "./modules/transfers/transfers.routes.js";
import { opnamesRouter } from "./modules/opnames/opnames.routes.js";
import { wastesRouter } from "./modules/wastes/wastes.routes.js";
import { staffRouter } from "./modules/staff/staff.routes.js";
import { shiftsRouter } from "./modules/shifts/shifts.routes.js";
import { payrollRouter } from "./modules/payroll/payroll.routes.js";
import { aiRouter } from "./modules/ai/ai.routes.js";
import { reportsRouter } from "./modules/reports/reports.routes.js";
import { posRouter } from "./modules/pos/pos.routes.js";

export const app = express();

app.use(helmet());
app.use(cors());
app.use(requestId);
app.use(express.json({ limit: '1mb' }));
app.use(
  pinoHttp({
    logger,
    redact: ['req.headers.authorization', 'req.headers.cookie'],
    customProps: (req) => ({
      requestId: req.headers['x-request-id'],
    }),
  })
);

// healthcheck (DESIGN: /healthz; /health dipertahankan untuk kompatibilitas)
app.get('/healthz', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', ts: new Date().toISOString() });
});

const openApiDocument = generateOpenApiDocument();
app.get('/openapi.json', (_req, res) => {
  res.json(openApiDocument);
});
app.get(
  '/docs',
  (_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      "default-src 'self' https://cdn.jsdelivr.net 'unsafe-inline' data: blob:; img-src 'self' data: https:; font-src 'self' https://cdn.jsdelivr.net https://fonts.scalar.com data:;"
    );
    next();
  },
  Scalar({
    url: '/openapi.json',
    pageTitle: 'Teratur API Reference',
  })
);

const v1Router = express.Router();
v1Router.get('/meta', (req, res) => {
  res.json({
    data: {
      timezone: env.APP_TZ,
      currency: 'IDR',
      apiVersion: 'v1',
    },
    requestId: req.headers['x-request-id'],
  });
});

v1Router.use('/auth', authRouter);
v1Router.use('/me', meRouter);
v1Router.use('/organizations', organizationsRouter);
v1Router.use('/outlets', outletsRouter);
v1Router.use('/outlets/:outletId/warehouses', warehousesRouter);
v1Router.use('/warehouses', warehouseSingleRouter);
v1Router.use('/billing', billingRouter);
v1Router.use('/suppliers', suppliersRouter);
v1Router.use('/ingredients', ingredientsRouter);
v1Router.use('/products', productsRouter);
v1Router.use('/inventory', inventoryRouter);
v1Router.use('/sales', salesRouter);
v1Router.use('/expenses', expensesRouter);
v1Router.use('/dashboard', dashboardRouter);
v1Router.use('/transfers', transfersRouter);
v1Router.use('/opnames', opnamesRouter);
v1Router.use('/wastes', wastesRouter);
v1Router.use('/staff', staffRouter);
v1Router.use('/shifts', shiftsRouter);
v1Router.use('/payroll', payrollRouter);
v1Router.use('/ai', aiRouter);
v1Router.use('/reports', reportsRouter);
v1Router.use('/pos', posRouter);

app.use('/api/v1', v1Router);
// Kompatibilitas frontend: VITE_API_URL default masih `http://localhost:3000/api`
// (tanpa /v1). Mount router yang sama di /api agar FE lama tetap jalan.
app.use('/api', v1Router);

app.use((req, res) => {
  res.status(404).json({
    error: {
      code: 'NOT_FOUND',
      message: 'Endpoint tidak ditemukan',
    },
    requestId: req.headers['x-request-id'],
  });
});

app.use(errorHandler);
