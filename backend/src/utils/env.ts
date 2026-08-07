import dotenv from 'dotenv';

// This module is imported before anything else in index.ts specifically so
// this runs first — ES import side effects execute in import order ahead of
// any plain statements in the importing file, so index.ts cannot reliably
// call dotenv.config() itself before this file reads process.env.
dotenv.config();

const required = (name: string): string => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

export const JWT_SECRET = required('JWT_SECRET');
