import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { ConflictError, UnauthorizedError } from '../errors.js';
import type { Role, User, UserRepository, UserWithPassword } from '../repositories/userRepository.js';
import type { LoginInput, RegisterInput } from '../validation/authSchemas.js';

export interface AuthResult {
  token: string;
  user: User;
}

export interface TokenPayload {
  sub: number;
  role: Role;
}

const BCRYPT_ROUNDS = 10;
const TOKEN_TTL = '8h';

/** Strips the password hash so it can never leak into a response. */
const toPublicUser = ({ passwordHash: _hash, ...user }: UserWithPassword): User => user;

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwtSecret: string,
    private readonly now: () => Date,
  ) {}

  /** Registers a regular user. The role is never taken from client input. */
  async register(input: RegisterInput): Promise<AuthResult> {
    if (this.users.findByEmail(input.email)) {
      throw new ConflictError('EMAIL_TAKEN', 'An account with this email already exists.');
    }
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS);
    const user = this.users.create({ ...input, passwordHash, role: 'user', createdAt: this.now() });
    return { token: this.issueToken(user), user };
  }

  async login(input: LoginInput): Promise<AuthResult> {
    const found = this.users.findByEmail(input.email);
    // Same error for unknown email and wrong password, so accounts cannot be enumerated.
    if (!found || !(await bcrypt.compare(input.password, found.passwordHash))) {
      throw new UnauthorizedError('INVALID_CREDENTIALS', 'Email or password is incorrect.');
    }
    const user = toPublicUser(found);
    return { token: this.issueToken(user), user };
  }

  /** Creates the admin account if it does not already exist (used at startup and in tests). */
  async ensureAdmin(email: string, password: string, name = 'Administrator'): Promise<User> {
    const existing = this.users.findByEmail(email.toLowerCase());
    if (existing) return toPublicUser(existing);
    const passwordHash = await bcrypt.hash(password, BCRYPT_ROUNDS);
    return this.users.create({ name, email: email.toLowerCase(), passwordHash, role: 'admin', createdAt: this.now() });
  }

  /** Verifies a JWT and returns the user it belongs to, or throws 401. */
  authenticate(token: string): User {
    let payload: TokenPayload;
    try {
      payload = jwt.verify(token, this.jwtSecret) as unknown as TokenPayload;
    } catch {
      throw new UnauthorizedError('INVALID_TOKEN', 'Your session is invalid or has expired. Please log in again.');
    }
    const found = this.users.findById(Number(payload.sub));
    if (!found) throw new UnauthorizedError('INVALID_TOKEN', 'Your session is invalid. Please log in again.');
    return toPublicUser(found);
  }

  private issueToken(user: User): string {
    return jwt.sign({ sub: user.id, role: user.role }, this.jwtSecret, { expiresIn: TOKEN_TTL });
  }
}
