import crypto from 'node:crypto';
import { getSessionsCollection, getUsersCollection } from '../config/database.js';

const PASSWORD_SALT_BYTES = 16;
const PASSWORD_HASH_KEY_LENGTH = 64;
const SESSION_TOKEN_BYTES = 32;

export function hashPassword(plainPassword) {
  const salt = crypto.randomBytes(PASSWORD_SALT_BYTES).toString('hex');
  const hash = crypto
    .scryptSync(plainPassword, salt, PASSWORD_HASH_KEY_LENGTH)
    .toString('hex');
  return `${salt}:${hash}`;
}

export function verifyPassword(plainPassword, storedPasswordHash) {
  const [salt, originalHashHexadecimal] = String(storedPasswordHash || '').split(':');

  if (!salt || !originalHashHexadecimal) {
    return false;
  }

  const candidateBuffer = crypto.scryptSync(plainPassword, salt, PASSWORD_HASH_KEY_LENGTH);
  const originalBuffer = Buffer.from(originalHashHexadecimal, 'hex');

  if (candidateBuffer.length !== originalBuffer.length) {
    return false;
  }

  return crypto.timingSafeEqual(candidateBuffer, originalBuffer);
}

export function generateSessionToken() {
  return crypto.randomBytes(SESSION_TOKEN_BYTES).toString('hex');
}

export function getBearerToken(request) {
  const authorizationHeader = request.headers.authorization || '';
  if (!authorizationHeader.startsWith('Bearer ')) {
    return null;
  }
  return authorizationHeader.slice('Bearer '.length).trim() || null;
}

export async function getLoggedInUser(request) {
  const token = getBearerToken(request);
  if (!token) {
    return null;
  }

  const session = await getSessionsCollection().findOne({ token });
  if (!session) {
    return null;
  }

  return getUsersCollection().findOne({ _id: session.userId });
}
