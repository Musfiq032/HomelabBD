import jwt, { JwtPayload, Secret, SignOptions  } from 'jsonwebtoken';

const createToken = (
  payload: Record<string, unknown>,
  secret: Secret,
  expireTime: string,
): string => {

  const options: SignOptions = {
    expiresIn: expireTime as number | SignOptions["expiresIn"], // Type assertion for compatibility
  };

  return jwt.sign(payload, secret, options);
};

const verifyToken = (token: string, secret: Secret): JwtPayload => {
  return jwt.verify(token, secret) as JwtPayload;
};

export const jwtHelpers = {
  createToken,
  verifyToken,
};
