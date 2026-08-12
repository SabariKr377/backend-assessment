import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../config/prisma';
import { Roles } from '../utils/role.enum';

export function getSecretForRole(role: string): string | null {
  if (role === Roles.ROLE_USER) {
    return process.env.JWT_USER_SECRET as string;
  } else if (role === Roles.ROLE_ADMIN) {
    return process.env.JWT_ADMIN_SECRET as string;
  } else if (role === Roles.ROLE_GUEST) {
    return process.env.JWT_GUEST_SECRET as string;
  } else {
    return null;
  }
}

export async function authenticate(req: Request, res: Response, next: NextFunction) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'No token provided' });
    }
    const token = authHeader.split(' ')[1];
    console.log('TOKEN RECEIVED:', token);

    const roleFromHeader = req.headers['role'] as string;
    console.log('ROLE HEADER:', roleFromHeader);

    const secret = getSecretForRole(roleFromHeader);
    console.log('SECRET USED TO VERIFY:', secret);

    if (!secret) {
      return res.status(401).json({ message: 'Invalid role in header' });
    }

    let payload: any;
    try {
      payload = jwt.verify(token, secret);
    } catch (err) {
      console.log('JWT VERIFY ERROR:', err);
      return res.status(401).json({ message: 'Invalid or expired token' });
    }

    if (!payload.user_id) {
      return res.status(401).json({ message: 'Invalid token payload' });
    }

    const findUser = await prisma.user.findFirst({
      where: { user_id: payload.user_id },
      include: {
        role: { include: { permissions: true } },
      },
    });

    if (!findUser) {
      return res.status(401).json({ message: 'User access revoked' });
    }

    req.user = {
      user_id: findUser.user_id,
      name: findUser.name,
      email: findUser.email,
      role: {
        role_name: findUser.role?.role_name,
        permissions: findUser.role?.permissions ?? [],
      },
    };

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Authentication failed' });
  }
}