import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { getDb } from '../../database/connection';
import { config } from '../../config';
import { AuthUser } from '../../middleware/auth';

interface UserRow {
  id: number;
  username: string;
  password_hash: string;
  role: 'Admin' | 'Pharmacist';
}

export function login(username: string, password: string) {
  const db = getDb();
  const user = db
    .prepare('SELECT id, username, password_hash, role FROM users WHERE username = ?')
    .get(username) as UserRow | undefined;

  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return null;
  }

  const payload: AuthUser = {
    id: user.id,
    username: user.username,
    role: user.role,
  };

  const token = jwt.sign(payload, config.jwtSecret, { expiresIn: '24h' });
  return { token, user: payload };
}

export function getMe(userId: number): AuthUser | null {
  const db = getDb();
  const user = db
    .prepare('SELECT id, username, role FROM users WHERE id = ?')
    .get(userId) as AuthUser | undefined;
  return user || null;
}
