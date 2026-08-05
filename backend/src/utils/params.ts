import { Request } from 'express';

/**
 * Express 5 types route params as `string | string[]` because a param can be
 * repeated in the path. Our routes only ever declare each param once, so this
 * narrows to the single string we actually get at runtime.
 */
export const param = (req: Request, name: string): string => {
  const value = req.params[name];
  return Array.isArray(value) ? value[0]! : (value ?? '');
};
