import { Request, Response, NextFunction } from 'express';

export function authorizePermission(...requiredPermissions: string[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Not authenticated' });
    }

    const userPermissions: string[] = req.user.role?.permissions?.map((p: any) => p.name) || [];

    console.log(userPermissions,":userPermissions")

    const hasPermission = requiredPermissions.some((p) => userPermissions.includes(p));
     console.log(hasPermission,":hasPermission")
    if (!hasPermission) {
      return res.status(403).json({ message: 'Forbidden: insufficient permissions' });
    }

    next();
  };
}