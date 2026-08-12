import { Request, Response, NextFunction } from 'express';
import prisma from '../config/prisma';

export async function checkOwnership(req: Request, res: Response, next: NextFunction) {
  try {
    const id  = req.params.id as string ;
    const property = await prisma.property.findUnique({ where: { property_id: id } });

    if (!property) {
      return res.status(404).json({ message: 'Property not found' });
    }

    const isOwner = property.ownerId === req.user?.user_id;
    const isAdmin = req.user?.role.role_name === 'Admin';

    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'You do not own this listing' });
    }

    next();
  } catch (error) {
    next(error);
  }
}