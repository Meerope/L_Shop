import { User } from '../constants/user.model.ts';

declare global {
  namespace Express {
    interface Request {
      user?: User;
    }
  }
}
