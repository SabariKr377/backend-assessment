import { Router } from 'express';
import * as permission from '../utils/Permissions.common';
import { authenticate } from '../auth/jwt-strategy';
import { authorizePermission } from '../auth/permission.guard';
import { validate } from '../auth/validation';
import { createPropertySchema } from './property.validation';
import { createInquiry, createProperty, deleteProperty, getPropertyById, searchProperties, updateProperty } from './property.controller';
import {  checkPermissionHeader } from '../auth/checkPermission';
import { checkOwnership } from '../auth/checkOwnership';
import { inquiryRateLimiter } from '../auth/rateLimiter';

const propertyRoute = Router();

/**
 * @openapi
 * /property:
 *   post:
 *     tags: [Property]
 *     summary: Create a property listing
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: header
 *         name: role
 *         required: true
 *         schema: { type: string, enum: [User] }
 *         description: Role of the requesting user
 *       - in: header
 *         name: permission
 *         required: true
 *         schema: { type: string, example: create_property }
 *         description: Permission required to create a property
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               city: { type: string }
 *               locality: { type: string }
 *               propertyType: { type: string, enum: [Apartment, Villa, Plot, IndependentHouse, Commercial] }
 *               listingType: { type: string, enum: [Sale, Rent] }
 *               bedrooms: { type: integer }
 *               bathrooms: { type: integer }
 *               areaSqft: { type: number }
 *     responses:
 *       201: { description: Created }
 *       401: { description: Not authenticated }
 *       403: { description: Missing permission }
 */
propertyRoute.post(
  '/',
  authenticate,
  authorizePermission(permission.CREATE_PROPERTY),
  validate(createPropertySchema),
  createProperty
);

/**
 * @openapi
 * /property:
 *   get:
 *     tags: [Property]
 *     summary: Search & filter listings with cursor-based pagination
 *     parameters:
 *       - in: header
 *         name: permission
 *         required: true
 *         schema:
 *           type: string
 *           example: get_property
 *       - in: query
 *         name: city
 *         schema: { type: string }
 *       - in: query
 *         name: minBudget
 *         schema: { type: number }
 *       - in: query
 *         name: maxBudget
 *         schema: { type: number }
 *       - in: query
 *         name: propertyType
 *         schema: { type: string, enum: [Apartment, Villa, Plot, IndependentHouse, Commercial] }
 *       - in: query
 *         name: listingType
 *         schema: { type: string, enum: [Sale, Rent] }
 *       - in: query
 *         name: bedrooms
 *         schema: { type: integer }
 *       - in: query
 *         name: sortBy
 *         schema: { type: string, enum: [createdAt, price] }
 *       - in: query
 *         name: sortOrder
 *         schema: { type: string, enum: [asc, desc] }
 *       - in: query
 *         name: cursor
 *         schema: { type: string }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 20, maximum: 50 }
 *     responses:
 *       200: { description: OK }
 *       403: { description: Missing/invalid permission header }
 */
propertyRoute.get('/', checkPermissionHeader(permission.GET_PROPERTY), searchProperties);

/**
 * @openapi
 * /property/{id}:
 *   get:
 *     tags: [Property]
 *     summary: View property details
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: OK }
 *       404: { description: Property not found }
 */
propertyRoute.get('/:id', getPropertyById);

/**
 * @openapi
 * /property/{id}:
 *   put:
 *     tags: [Property]
 *     summary: Edit own listing (Admin can edit any listing)
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *       - in: header
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [User, Admin]
 *         description: Role of the logged-in user
 *       - in: header
 *         name: permission
 *         required: true
 *         schema:
 *           type: string
 *           example: update_property
 *         description: Permission required to edit a listing
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title: { type: string }
 *               description: { type: string }
 *               price: { type: number }
 *               city: { type: string }
 *               locality: { type: string }
 *               propertyType:
 *                 type: string
 *                 enum: [Apartment, Villa, Plot, IndependentHouse, Commercial]
 *               listingType:
 *                 type: string
 *                 enum: [Sale, Rent]
 *               bedrooms: { type: integer }
 *               bathrooms: { type: integer }
 *               areaSqft: { type: number }
 *               status:
 *                 type: string
 *                 enum: [Active, Sold, Rented, Inactive]
 *     responses:
 *       200: { description: Updated }
 *       403: { description: Not the owner, or missing permission }
 *       404: { description: Property not found }
 */
propertyRoute.put('/:id', authenticate, authorizePermission(permission.UPDATE_PROPERTY), checkOwnership, updateProperty);

/**
 * @openapi
 * /property/{id}:
 *   delete:
 *     tags: [Property]
 *     summary: Delete own listing
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: header
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [User, Admin]
 *         description: Must match the role the token was issued for
 *       - in: header
 *         name: permission
 *         required: true
 *         schema:
 *           type: string
 *           example: delete_property
 *         description: Permission required to edit a listing
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200: { description: Deleted }
 *       403: { description: Not the owner }
 *       404: { description: Not found }
 */
propertyRoute.delete('/:id', authenticate, authorizePermission(permission.DELETE_PROPERTY), checkOwnership, deleteProperty);

/**
 * @openapi
 * /property/{id}/inquire:
 *   post:
 *     tags: [Property]
 *     summary: Send an inquiry to a property owner
 *     security: [{ bearerAuth: [] }]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *         description: Property ID to inquire about
 *       - in: header
 *         name: role
 *         required: true
 *         schema: { type: string, enum: [User] }
 *       - in: header
 *         name: permission
 *         required: true
 *         schema: { type: string, example: create_inquiry }
 *         description: Permission required to perform this action
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               message: { type: string }
 *     responses:
 *       201: { description: Inquiry sent }
 *       400: { description: Invalid request or own listing }
 *       404: { description: Property not found }
 *       409: { description: Duplicate inquiry }
 *       429: { description: Too many inquiries }
 */
propertyRoute.post(
  '/:id/inquire',
  authenticate,
  authorizePermission(permission.CREATE_INQUIRY),
  inquiryRateLimiter,
  createInquiry
);
export default propertyRoute;