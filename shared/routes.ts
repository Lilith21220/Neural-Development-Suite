import { z } from 'zod';
import { insertTrainingDataSchema, insertIntegrationSchema, trainingData, integrations, models } from './schema';

// Shared error schemas
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  // Training Data Management
  trainingData: {
    list: {
      method: 'GET' as const,
      path: '/api/training-data',
      responses: {
        200: z.array(z.custom<typeof trainingData.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/training-data',
      input: insertTrainingDataSchema,
      responses: {
        201: z.custom<typeof trainingData.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/training-data/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },

  // Integrations Management
  integrations: {
    list: {
      method: 'GET' as const,
      path: '/api/integrations',
      responses: {
        200: z.array(z.custom<typeof integrations.$inferSelect>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/integrations',
      input: insertIntegrationSchema,
      responses: {
        201: z.custom<typeof integrations.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/integrations/:id',
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },

  // Neural Network Operations
  network: {
    train: {
      method: 'POST' as const,
      path: '/api/network/train',
      responses: {
        200: z.object({
          status: z.enum(['success', 'error']),
          iterations: z.number().optional(),
          error: z.number().optional(),
          message: z.string().optional(),
        }),
      },
    },
    run: {
      method: 'POST' as const,
      path: '/api/network/run',
      input: z.object({
        input: z.string(), // Text to classify
      }),
      responses: {
        200: z.object({
          result: z.any(),
          source: z.string().optional(),
        }),
      },
    },
    // New endpoint: Fetch external data via integration and run model on it
    runExternal: {
        method: 'POST' as const,
        path: '/api/network/run-external',
        input: z.object({
            integrationId: z.number()
        }),
        responses: {
            200: z.object({
                result: z.any(),
                fetchedData: z.string(), // What we fetched
                source: z.string()
            }),
            404: errorSchemas.notFound,
            500: errorSchemas.internal
        }
    }
  },
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
