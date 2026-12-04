import './zodOpenapi.js';
import {
  OpenAPIRegistry,
  OpenApiGeneratorV31,
  type RouteConfig,
} from '@asteasolutions/zod-to-openapi';
import z from 'zod';

import {
  registerStartSchema,
  otpVerifySchema,
  registerCompleteSchema,
  loginSchema,
  refreshSchema,
  changePasswordSchema,
  otpResendSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../modules/auth/auth.schemas.js';
import {
  updateProfileSchema,
  updateNotificationPrefrencesSchema,
} from '../modules/me/me.schemas.js';
import { updateOrganizationSchema } from '../modules/organizations/organizations.schemas.js';
import {
  createOutletSchema,
  updateOutletSchema,
} from '../modules/outlets/outlets.schemas.js';
import {
  createWarehouseSchema,
  updateWarehouseSchema,
} from '../modules/warehouses/warehouses.schemas.js';
import {
  createSupplierSchema,
  updateSupplierSchema,
} from '../modules/suppliers/suppliers.schemas.js';
import {
  createIngredientSchema,
  updateIngredientSchema,
} from '../modules/ingredients/ingredients.schemas.js';
import {
  createProductSchema,
  updateProductSchema,
  previewHppSchema,
} from '../modules/products/products.schemas.js';
import {
  stockAdjustmentSchema,
  inventoryQuerySchema,
} from '../modules/inventory/inventory.schemas.js';
import {
  createTransferSchema,
  transfersQuerySchema,
} from '../modules/transfers/transfers.schemas.js';
import { createOpnameSchema } from '../modules/opnames/opnames.schemas.js';
import { createWasteSchema } from '../modules/wastes/wastes.schemas.js';
import {
  createSaleSchema,
  listSalesQuerySchema,
} from '../modules/sales/sales.schemas.js';
import {
  posMenuQuerySchema,
  posSaleSchema,
} from '../modules/pos/pos.schemas.js';
import {
  openShiftSchema,
  closeShiftSchema,
} from '../modules/shifts/shifts.schemas.js';
import {
  createExpenseSchema,
  updateExpenseSchema,
  expensesQuerySchema,
} from '../modules/expenses/expenses.schemas.js';
import {
  createStaffSchema,
  updateStaffSchema,
} from '../modules/staff/staff.schemas.js';
import { createPayrollStubSchema } from '../modules/payroll/payroll.schemas.js';
import { dashboardQuerySchema } from '../modules/dashboard/dashboard.schemas.js';
import {
  salesReportQuerySchema,
  exportSalesSchema,
  stockReportQuerySchema,
} from '../modules/reports/reports.schemas.js';
import {
  askAdvisorSchema,
  aiChatSchema,
} from '../modules/ai/ai.schemas.js';

const registry = new OpenAPIRegistry();

const bearerAuth = registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',
  scheme: 'bearer',
  bearerFormat: 'JWT',
});

const ErrorResponseSchema = registry.register(
  'ErrorResponse',
  z.object({
    error: z.object({
      code: z.string(),
      message: z.string(),
      details: z.unknown().optional(),
    }),
    requestId: z.string(),
  })
);

const SuccessEnvelopeSchema = registry.register(
  'SuccessEnvelope',
  z.object({
    data: z.unknown(),
    meta: z.record(z.unknown()).optional(),
    requestId: z.string().optional(),
  })
);

const HealthResponseSchema = registry.register(
  'HealthResponse',
  z.object({
    status: z.literal('ok'),
    ts: z.string().datetime(),
  })
);

const idParamSchema = z.object({ id: z.string().uuid() });
const paginationQuerySchema = z.object({
  page: z.coerce.number().int().positive().optional(),
  limit: z.coerce.number().int().positive().optional(),
});

const jsonSuccess = (description: string) => ({
  description,
  content: { 'application/json': { schema: SuccessEnvelopeSchema } },
});

const commonErrors = {
  400: {
    description: 'Validation or business rule error',
    content: { 'application/json': { schema: ErrorResponseSchema } },
  },
  401: {
    description: 'Unauthorized',
    content: { 'application/json': { schema: ErrorResponseSchema } },
  },
  403: {
    description: 'Forbidden',
    content: { 'application/json': { schema: ErrorResponseSchema } },
  },
  404: {
    description: 'Not found',
    content: { 'application/json': { schema: ErrorResponseSchema } },
  },
};

const authSecurity = [{ [bearerAuth.name]: [] }];

const addRoute = (config: RouteConfig) => {
  registry.registerPath(config);
};

// --- System ---
addRoute({
  method: 'get',
  path: '/healthz',
  tags: ['System'],
  summary: 'Health check',
  responses: {
    200: {
      description: 'Service is healthy',
      content: { 'application/json': { schema: HealthResponseSchema } },
    },
  },
});

addRoute({
  method: 'get',
  path: '/api/v1/meta',
  tags: ['System'],
  summary: 'API metadata',
  responses: { 200: jsonSuccess('API metadata') },
});

// --- Auth ---
addRoute({
  method: 'post',
  path: '/api/v1/auth/register',
  tags: ['Auth'],
  summary: 'Start registration and send email OTP',
  request: {
    body: { content: { 'application/json': { schema: registerStartSchema } } },
  },
  responses: { 201: jsonSuccess('Registration started, OTP sent'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/otp/verify',
  tags: ['Auth'],
  summary: 'Verify registration OTP',
  request: {
    body: { content: { 'application/json': { schema: otpVerifySchema } } },
  },
  responses: { 200: jsonSuccess('OTP verified, onboarding token issued'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/otp/resend',
  tags: ['Auth'],
  summary: 'Resend registration OTP',
  request: {
    body: { content: { 'application/json': { schema: otpResendSchema } } },
  },
  responses: { 202: jsonSuccess('OTP resent'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/register/complete',
  tags: ['Auth'],
  summary: 'Complete organization onboarding',
  request: {
    body: { content: { 'application/json': { schema: registerCompleteSchema } } },
  },
  responses: { 201: jsonSuccess('Registration completed'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/login',
  tags: ['Auth'],
  summary: 'Login with email and password',
  request: {
    body: { content: { 'application/json': { schema: loginSchema } } },
  },
  responses: { 200: jsonSuccess('Authenticated'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/refresh',
  tags: ['Auth'],
  summary: 'Refresh access token',
  request: {
    body: { content: { 'application/json': { schema: refreshSchema } } },
  },
  responses: { 200: jsonSuccess('Token refreshed'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/logout',
  tags: ['Auth'],
  summary: 'Revoke refresh token',
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({ refreshToken: z.string().optional() }),
        },
      },
    },
  },
  responses: { 204: { description: 'Logged out' } },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/change-password',
  tags: ['Auth'],
  summary: 'Change current user password',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: changePasswordSchema } } },
  },
  responses: { 204: { description: 'Password changed' }, ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/forgot-password',
  tags: ['Auth'],
  summary: 'Request password reset email',
  request: {
    body: { content: { 'application/json': { schema: forgotPasswordSchema } } },
  },
  responses: { 202: jsonSuccess('Reset email queued if account exists') },
});

addRoute({
  method: 'post',
  path: '/api/v1/auth/reset-password',
  tags: ['Auth'],
  summary: 'Reset password using token from email',
  request: {
    body: { content: { 'application/json': { schema: resetPasswordSchema } } },
  },
  responses: { 204: { description: 'Password reset' }, ...commonErrors },
});

// --- Me ---
addRoute({
  method: 'get',
  path: '/api/v1/me',
  tags: ['Me'],
  summary: 'Get current user profile',
  security: authSecurity,
  responses: { 200: jsonSuccess('User profile'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/me',
  tags: ['Me'],
  summary: 'Update current user profile',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: updateProfileSchema } } },
  },
  responses: { 200: jsonSuccess('Profile updated'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/me/notification-preferences',
  tags: ['Me'],
  summary: 'Update notification preferences',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': { schema: updateNotificationPrefrencesSchema },
      },
    },
  },
  responses: { 200: jsonSuccess('Preferences updated'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/me/sessions',
  tags: ['Me'],
  summary: 'List active sessions',
  security: authSecurity,
  responses: { 200: jsonSuccess('Active sessions'), ...commonErrors },
});

addRoute({
  method: 'delete',
  path: '/api/v1/me/sessions/{id}',
  tags: ['Me'],
  summary: 'Revoke a session',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Session revoked'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/me/disable',
  tags: ['Me'],
  summary: 'Disable current user account',
  security: authSecurity,
  request: {
    body: {
      content: {
        'application/json': {
          schema: z.object({ confirmEmail: z.string().email().optional() }),
        },
      },
    },
  },
  responses: { 200: jsonSuccess('Account disabled'), ...commonErrors },
});

// --- Organizations & Outlets & Warehouses & Billing ---
addRoute({
  method: 'get',
  path: '/api/v1/organizations/current',
  tags: ['Organizations'],
  summary: 'Get current organization',
  security: authSecurity,
  responses: { 200: jsonSuccess('Organization details'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/organizations/current',
  tags: ['Organizations'],
  summary: 'Update current organization',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: updateOrganizationSchema } } },
  },
  responses: { 200: jsonSuccess('Organization updated'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/outlets',
  tags: ['Outlets'],
  summary: 'List outlets',
  security: authSecurity,
  responses: { 200: jsonSuccess('Outlet list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/outlets',
  tags: ['Outlets'],
  summary: 'Create outlet',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createOutletSchema } } },
  },
  responses: { 201: jsonSuccess('Outlet created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/outlets/{id}',
  tags: ['Outlets'],
  summary: 'Get outlet by ID',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Outlet details'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/outlets/{id}',
  tags: ['Outlets'],
  summary: 'Update outlet',
  security: authSecurity,
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: updateOutletSchema } } },
  },
  responses: { 200: jsonSuccess('Outlet updated'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/outlets/{outletId}/warehouses',
  tags: ['Warehouses'],
  summary: 'List warehouses for an outlet',
  security: authSecurity,
  request: { params: z.object({ outletId: z.string().uuid() }) },
  responses: { 200: jsonSuccess('Warehouse list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/outlets/{outletId}/warehouses',
  tags: ['Warehouses'],
  summary: 'Create warehouse in outlet',
  security: authSecurity,
  request: {
    params: z.object({ outletId: z.string().uuid() }),
    body: { content: { 'application/json': { schema: createWarehouseSchema } } },
  },
  responses: { 201: jsonSuccess('Warehouse created'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/warehouses/{id}',
  tags: ['Warehouses'],
  summary: 'Update warehouse',
  security: authSecurity,
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: updateWarehouseSchema } } },
  },
  responses: { 200: jsonSuccess('Warehouse updated'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/billing/subscription',
  tags: ['Billing'],
  summary: 'Get subscription details',
  security: authSecurity,
  responses: { 200: jsonSuccess('Subscription details'), ...commonErrors },
});

// --- Catalog: Suppliers, Ingredients, Products ---
addRoute({
  method: 'get',
  path: '/api/v1/suppliers',
  tags: ['Suppliers'],
  summary: 'List suppliers',
  security: authSecurity,
  request: { query: paginationQuerySchema },
  responses: { 200: jsonSuccess('Supplier list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/suppliers',
  tags: ['Suppliers'],
  summary: 'Create supplier',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createSupplierSchema } } },
  },
  responses: { 201: jsonSuccess('Supplier created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/suppliers/{id}',
  tags: ['Suppliers'],
  summary: 'Get supplier by ID',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Supplier details'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/suppliers/{id}',
  tags: ['Suppliers'],
  summary: 'Update supplier',
  security: authSecurity,
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: updateSupplierSchema } } },
  },
  responses: { 200: jsonSuccess('Supplier updated'), ...commonErrors },
});

addRoute({
  method: 'delete',
  path: '/api/v1/suppliers/{id}',
  tags: ['Suppliers'],
  summary: 'Delete supplier',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 204: { description: 'Supplier deleted' }, ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/ingredients',
  tags: ['Ingredients'],
  summary: 'List ingredients',
  security: authSecurity,
  request: { query: paginationQuerySchema },
  responses: { 200: jsonSuccess('Ingredient list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/ingredients',
  tags: ['Ingredients'],
  summary: 'Create ingredient',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createIngredientSchema } } },
  },
  responses: { 201: jsonSuccess('Ingredient created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/ingredients/{id}',
  tags: ['Ingredients'],
  summary: 'Get ingredient by ID',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Ingredient details'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/ingredients/{id}',
  tags: ['Ingredients'],
  summary: 'Update ingredient',
  security: authSecurity,
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: updateIngredientSchema } } },
  },
  responses: { 200: jsonSuccess('Ingredient updated'), ...commonErrors },
});

addRoute({
  method: 'delete',
  path: '/api/v1/ingredients/{id}',
  tags: ['Ingredients'],
  summary: 'Delete ingredient',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 204: { description: 'Ingredient deleted' }, ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/products',
  tags: ['Products'],
  summary: 'List products',
  security: authSecurity,
  request: { query: paginationQuerySchema },
  responses: { 200: jsonSuccess('Product list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/products/preview-hpp',
  tags: ['Products'],
  summary: 'Preview product HPP from recipe',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: previewHppSchema } } },
  },
  responses: { 200: jsonSuccess('HPP preview'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/products',
  tags: ['Products'],
  summary: 'Create product',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createProductSchema } } },
  },
  responses: { 201: jsonSuccess('Product created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/products/{id}',
  tags: ['Products'],
  summary: 'Get product by ID',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Product details'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/products/{id}',
  tags: ['Products'],
  summary: 'Update product',
  security: authSecurity,
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: updateProductSchema } } },
  },
  responses: { 200: jsonSuccess('Product updated'), ...commonErrors },
});

addRoute({
  method: 'delete',
  path: '/api/v1/products/{id}',
  tags: ['Products'],
  summary: 'Delete product',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 204: { description: 'Product deleted' }, ...commonErrors },
});

// --- Inventory, Transfers, Opnames, Wastes ---
addRoute({
  method: 'get',
  path: '/api/v1/inventory',
  tags: ['Inventory'],
  summary: 'List inventory stock',
  security: authSecurity,
  request: { query: inventoryQuerySchema },
  responses: { 200: jsonSuccess('Inventory list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/inventory/adjustments',
  tags: ['Inventory'],
  summary: 'Create stock adjustment',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: stockAdjustmentSchema } } },
  },
  responses: { 201: jsonSuccess('Adjustment recorded'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/inventory/{itemType}/{itemId}/movements',
  tags: ['Inventory'],
  summary: 'List stock movements for an item',
  security: authSecurity,
  request: {
    params: z.object({
      itemType: z.enum(['ingredient', 'finished_good']),
      itemId: z.string().uuid(),
    }),
  },
  responses: { 200: jsonSuccess('Stock movements'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/transfers',
  tags: ['Transfers'],
  summary: 'List stock transfers',
  security: authSecurity,
  request: { query: transfersQuerySchema },
  responses: { 200: jsonSuccess('Transfer list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/transfers',
  tags: ['Transfers'],
  summary: 'Create stock transfer',
  security: authSecurity,
  request: {
    headers: z.object({ 'idempotency-key': z.string() }),
    body: { content: { 'application/json': { schema: createTransferSchema } } },
  },
  responses: { 201: jsonSuccess('Transfer created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/transfers/{id}',
  tags: ['Transfers'],
  summary: 'Get transfer by ID',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Transfer details'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/transfers/{id}/receive',
  tags: ['Transfers'],
  summary: 'Receive stock transfer',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Transfer received'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/transfers/{id}/cancel',
  tags: ['Transfers'],
  summary: 'Cancel stock transfer',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Transfer cancelled'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/opnames',
  tags: ['Opnames'],
  summary: 'List stock opnames',
  security: authSecurity,
  request: { query: paginationQuerySchema },
  responses: { 200: jsonSuccess('Opname list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/opnames',
  tags: ['Opnames'],
  summary: 'Create stock opname',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createOpnameSchema } } },
  },
  responses: { 201: jsonSuccess('Opname created'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/opnames/{id}/approve',
  tags: ['Opnames'],
  summary: 'Approve stock opname',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Opname approved'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/opnames/{id}/reject',
  tags: ['Opnames'],
  summary: 'Reject stock opname',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Opname rejected'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/wastes',
  tags: ['Wastes'],
  summary: 'List waste records',
  security: authSecurity,
  request: { query: paginationQuerySchema },
  responses: { 200: jsonSuccess('Waste list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/wastes',
  tags: ['Wastes'],
  summary: 'Record stock waste',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createWasteSchema } } },
  },
  responses: { 201: jsonSuccess('Waste recorded'), ...commonErrors },
});

// --- Sales, POS, Shifts ---
addRoute({
  method: 'post',
  path: '/api/v1/sales',
  tags: ['Sales'],
  summary: 'Create sale transaction',
  security: authSecurity,
  request: {
    headers: z.object({ 'idempotency-key': z.string() }),
    body: { content: { 'application/json': { schema: createSaleSchema } } },
  },
  responses: { 201: jsonSuccess('Sale created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/sales',
  tags: ['Sales'],
  summary: 'List sales',
  security: authSecurity,
  request: { query: listSalesQuerySchema },
  responses: { 200: jsonSuccess('Sales list'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/sales/{id}',
  tags: ['Sales'],
  summary: 'Get sale by ID',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Sale details'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/sales/{id}/cancel',
  tags: ['Sales'],
  summary: 'Cancel sale',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Sale cancelled'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/pos/menu',
  tags: ['POS'],
  summary: 'Get POS menu',
  security: authSecurity,
  request: { query: posMenuQuerySchema },
  responses: { 200: jsonSuccess('POS menu'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/pos/active-shift',
  tags: ['POS'],
  summary: 'Get active shift for POS',
  security: authSecurity,
  responses: { 200: jsonSuccess('Active shift'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/pos/sales',
  tags: ['POS'],
  summary: 'Create POS sale',
  security: authSecurity,
  request: {
    headers: z.object({ 'idempotency-key': z.string() }),
    body: { content: { 'application/json': { schema: posSaleSchema } } },
  },
  responses: { 201: jsonSuccess('POS sale created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/pos/receipt/{id}',
  tags: ['POS'],
  summary: 'Get POS receipt',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Receipt data'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/shifts/active',
  tags: ['Shifts'],
  summary: 'Get active shift',
  security: authSecurity,
  responses: { 200: jsonSuccess('Active shift'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/shifts',
  tags: ['Shifts'],
  summary: 'List shifts',
  security: authSecurity,
  request: { query: paginationQuerySchema },
  responses: { 200: jsonSuccess('Shift list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/shifts/open',
  tags: ['Shifts'],
  summary: 'Open cashier shift',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: openShiftSchema } } },
  },
  responses: { 201: jsonSuccess('Shift opened'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/shifts/close',
  tags: ['Shifts'],
  summary: 'Close active cashier shift',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: closeShiftSchema } } },
  },
  responses: { 200: jsonSuccess('Shift closed'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/shifts/{id}/close',
  tags: ['Shifts'],
  summary: 'Close specific shift by ID',
  security: authSecurity,
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: closeShiftSchema } } },
  },
  responses: { 200: jsonSuccess('Shift closed'), ...commonErrors },
});

// --- Expenses, Staff, Payroll, Dashboard, Reports, AI ---
addRoute({
  method: 'get',
  path: '/api/v1/expenses/summary',
  tags: ['Expenses'],
  summary: 'Get expenses summary',
  security: authSecurity,
  request: { query: expensesQuerySchema },
  responses: { 200: jsonSuccess('Expenses summary'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/expenses',
  tags: ['Expenses'],
  summary: 'List expenses',
  security: authSecurity,
  request: { query: expensesQuerySchema },
  responses: { 200: jsonSuccess('Expense list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/expenses',
  tags: ['Expenses'],
  summary: 'Create expense',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createExpenseSchema } } },
  },
  responses: { 201: jsonSuccess('Expense created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/expenses/{id}',
  tags: ['Expenses'],
  summary: 'Get expense by ID',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Expense details'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/expenses/{id}',
  tags: ['Expenses'],
  summary: 'Update expense',
  security: authSecurity,
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: updateExpenseSchema } } },
  },
  responses: { 200: jsonSuccess('Expense updated'), ...commonErrors },
});

addRoute({
  method: 'delete',
  path: '/api/v1/expenses/{id}',
  tags: ['Expenses'],
  summary: 'Delete expense',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 204: { description: 'Expense deleted' }, ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/staff',
  tags: ['Staff'],
  summary: 'List staff members',
  security: authSecurity,
  request: { query: paginationQuerySchema },
  responses: { 200: jsonSuccess('Staff list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/staff',
  tags: ['Staff'],
  summary: 'Create staff member',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createStaffSchema } } },
  },
  responses: { 201: jsonSuccess('Staff created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/staff/{id}',
  tags: ['Staff'],
  summary: 'Get staff member by ID',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Staff details'), ...commonErrors },
});

addRoute({
  method: 'patch',
  path: '/api/v1/staff/{id}',
  tags: ['Staff'],
  summary: 'Update staff member',
  security: authSecurity,
  request: {
    params: idParamSchema,
    body: { content: { 'application/json': { schema: updateStaffSchema } } },
  },
  responses: { 200: jsonSuccess('Staff updated'), ...commonErrors },
});

addRoute({
  method: 'delete',
  path: '/api/v1/staff/{id}',
  tags: ['Staff'],
  summary: 'Delete staff member',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 204: { description: 'Staff deleted' }, ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/payroll',
  tags: ['Payroll'],
  summary: 'List payroll records',
  security: authSecurity,
  responses: { 200: jsonSuccess('Payroll list'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/payroll',
  tags: ['Payroll'],
  summary: 'Create payroll stub',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: createPayrollStubSchema } } },
  },
  responses: { 201: jsonSuccess('Payroll created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/dashboard',
  tags: ['Dashboard'],
  summary: 'Get dashboard metrics',
  security: authSecurity,
  request: { query: dashboardQuerySchema },
  responses: { 200: jsonSuccess('Dashboard metrics'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/reports/sales',
  tags: ['Reports'],
  summary: 'Get sales report',
  security: authSecurity,
  request: { query: salesReportQuerySchema },
  responses: { 200: jsonSuccess('Sales report'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/reports/sales/export',
  tags: ['Reports'],
  summary: 'Export sales report',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: exportSalesSchema } } },
  },
  responses: { 202: jsonSuccess('Export job created'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/reports/jobs/{jobId}',
  tags: ['Reports'],
  summary: 'Get report export job status',
  security: authSecurity,
  request: { params: z.object({ jobId: z.string().uuid() }) },
  responses: { 200: jsonSuccess('Export job status'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/reports/stock',
  tags: ['Reports'],
  summary: 'Get stock report',
  security: authSecurity,
  request: { query: stockReportQuerySchema },
  responses: { 200: jsonSuccess('Stock report'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/ai/chat',
  tags: ['AI'],
  summary: 'Send message to AI assistant',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: aiChatSchema } } },
  },
  responses: { 200: jsonSuccess('AI chat response'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/ai/conversations/{id}',
  tags: ['AI'],
  summary: 'Get AI conversation history',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Conversation history'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/ai/conversations/{id}/reset',
  tags: ['AI'],
  summary: 'Reset AI conversation',
  security: authSecurity,
  request: { params: idParamSchema },
  responses: { 200: jsonSuccess('Conversation reset'), ...commonErrors },
});

addRoute({
  method: 'post',
  path: '/api/v1/ai/advisor',
  tags: ['AI'],
  summary: 'Ask AI business advisor',
  security: authSecurity,
  request: {
    body: { content: { 'application/json': { schema: askAdvisorSchema } } },
  },
  responses: { 200: jsonSuccess('AI advisor response'), ...commonErrors },
});

addRoute({
  method: 'get',
  path: '/api/v1/ai/context',
  tags: ['AI'],
  summary: 'Get AI business context',
  security: authSecurity,
  responses: { 200: jsonSuccess('AI context'), ...commonErrors },
});

export const generateOpenApiDocument = () => {
  const generator = new OpenApiGeneratorV31(registry.definitions);
  return generator.generateDocument({
    openapi: '3.1.0',
    info: {
      title: 'Teratur Backend API',
      version: '1.0.0',
      description:
        'Dokumentasi API backend Teratur (dibangun dari skema Zod dengan @asteasolutions/zod-to-openapi dan disajikan menggunakan Scalar).',
    },
    servers: [
      { url: '/', description: 'Current server' },
    ],
  });
};
