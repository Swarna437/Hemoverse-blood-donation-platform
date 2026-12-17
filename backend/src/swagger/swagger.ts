import swaggerJSDoc from 'swagger-jsdoc';
import { env } from '@/config/env';

const options: swaggerJSDoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'LifeDrop API',
      version: '1.0.0',
      description:
        'REST API for the LifeDrop blood donation platform — donors, blood requests, donations, notifications, and admin management. Backed by MySQL.',
      contact: { name: 'LifeDrop Engineering' },
    },
    servers: [
      {
        url: `http://localhost:${env.PORT}${env.API_PREFIX}`,
        description: 'Local development',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    tags: [
      { name: 'Auth', description: 'Registration, login, session' },
      { name: 'Users', description: 'Authenticated user profile' },
      { name: 'Donors', description: 'Public donor search and profiles' },
      { name: 'Blood Requests', description: 'Create, browse, and respond to requests' },
      { name: 'Donations', description: "A donor's donation history" },
      { name: 'Notifications', description: 'In-app notifications' },
      { name: 'Admin', description: 'Platform administration (role: admin)' },
    ],
  },
  apis: ['./src/routes/*.ts', './dist/routes/*.js'],
};

export const swaggerSpec = swaggerJSDoc(options);
