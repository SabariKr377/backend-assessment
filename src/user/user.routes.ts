import { Router } from "express"
import { GuestLogin, Login, registerGuest, registerUser } from "./user.controller";
import { checkPermissionHeader } from "../auth/checkPermission";
import * as permission from "../utils/Permissions.common";

const userRoute=Router()
/**
 * @openapi
 * /user/registerUser:
 *   post:
 *     tags: [User]
 *     summary: Register a new user
 *     parameters:
 *       - in: header
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [User, Admin, Guest]
 *         description: Role to assign to the new user
 *       - in: header
 *         name: permission
 *         required: true
 *         schema:
 *           type: string
 *           example: create_user
 *         description: Permission required to complete registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               phone_number: { type: string }
 *     responses:
 *       201: { description: User created }
 *       400: { description: Missing/invalid fields or role }
 *       403: { description: Missing/invalid permission }
 *       409: { description: Email already registered }
 */
userRoute.post('/registerUser', checkPermissionHeader(permission.CREATE_USER), registerUser)

/**
 * @openapi
 * /user/registerGuest:
 *   post:
 *     tags: [User]
 *     summary: Register a new user
 *     parameters:
 *       - in: header
 *         name: role
 *         required: true
 *         schema:
 *           type: string
 *           enum: [User, Admin, Guest]
 *         description: Role to assign to the new user
 *       - in: header
 *         name: permission
 *         required: true
 *         schema:
 *           type: string
 *           example: create_user
 *         description: Permission required to complete registration
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name: { type: string }
 *               email: { type: string }
 *               password: { type: string }
 *               phone_number: { type: string }
 *     responses:
 *       201: { description: User created }
 *       400: { description: Missing/invalid fields or role }
 *       403: { description: Missing/invalid permission }
 *       409: { description: Email already registered }
 */
userRoute.post('/registerGuest',registerGuest)
/**
 * @openapi
 * /User/login:
 *   post:
 *     tags: [User]
 *     summary: Login with email or phone number (returns user + access token)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               phone_number:
 *                 type: string
 *                 example: "9876543210"
 *               password:
 *                 type: string
 *                 example: password123
 *             oneOf:
 *               - required: [email]
 *               - required: [phone_number]
 *     responses:
 *       200: { description: Logged in }
 *       400: { description: Must provide either email or phone_number }
 *       401: { description: Invalid credentials }
 */
userRoute.post('/Login',Login)

/**
 * @openapi
 * /user/Guestlogin:
 *   post:
 *     tags: [User]
 *     summary: Login with email or phone number (returns user + access token)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [password]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               phone_number:
 *                 type: string
 *                 example: "9876543210"
 *               password:
 *                 type: string
 *                 example: password123
 *             oneOf:
 *               - required: [email]
 *               - required: [phone_number]
 *     responses:
 *       200: { description: Logged in }
 *       400: { description: Must provide either email or phone_number }
 *       401: { description: Invalid credentials }
 */
userRoute.post('/GuestLogin',GuestLogin)

export default userRoute;