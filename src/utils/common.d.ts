declare global {
  namespace Express {
    interface Request {
      user?: {
        user_id: string;
        name?: string;
        email?: string;
        role: {
          role_name?: string;
          permissions: { name: string }[];
        };
      };
    }
  }
}

export {};