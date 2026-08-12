import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Real Estate Listing Platform API',
      version: '1.0.0',
      description: 'API documentation for the real-estate listing platform assignment',
    },
    servers: [{ url: `http://localhost:${process.env.PORT || 3000}` }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
  },
  // scans route files for @openapi JSDoc comments once you add routes
  apis: ['./src/**/*.routes.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);