import { NextFunction, Request, Response } from 'express';
import status from 'http-status';
import { Secret } from 'jsonwebtoken';
import config from '../../config';
import ApiError from '../../errors/ApiError';
import { jwtHelpers } from '../../helpers/jwtHelpers';

const auth =
  (...requiredRoles: string[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      //get authorization token
      // const token = req.headers.authorization; // if accessToken come from req.headers.authorization
      const token = req.cookies.accessToken || req.headers.authorization;
     
      if (!token) {
        throw new ApiError(status.UNAUTHORIZED, 'You are not authorized');
      }
      // verify token
      let verifiedUser = null;

      verifiedUser = jwtHelpers.verifyToken(token, config.jwt.secret as Secret);

      req.user = verifiedUser; //   , _id, name, email, role

      // role diye guard korar jnno
      if (requiredRoles.length && !requiredRoles.includes(verifiedUser.role)) {
        throw new ApiError(status.FORBIDDEN, 'Forbidden');
      }

      if (verifiedUser.status === 'deactive') {
        throw new ApiError(status.UNAUTHORIZED, 'You are not authorized');
      }

      next();
    } catch (error) {
      next(error);
    }
  };

export default auth;
