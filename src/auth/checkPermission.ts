import { Request, Response, NextFunction } from 'express';



export function checkPermissionHeader(requiredPermission: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    const permission = req.headers['permission'] as string;

    if (!permission) {
      return res.status(400).json({ message: 'permission header is required' });
    }

    if (permission !== requiredPermission) {
      return res.status(403).json({ message:"Forbidden: insufficient permissions" });
    }

    next();
  };
}



