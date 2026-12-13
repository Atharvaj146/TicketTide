import { Router } from 'express';
import type { AuthService } from '../services/authService.js';
import { loginSchema, registerSchema } from '../validation/authSchemas.js';
import { validate } from '../validation/validate.js';

export function authRoutes(auth: AuthService): Router {
  const router = Router();

  router.post('/register', async (req, res) => {
    const result = await auth.register(validate(registerSchema, req.body));
    res.status(201).json(result);
  });

  router.post('/login', async (req, res) => {
    const result = await auth.login(validate(loginSchema, req.body));
    res.json(result);
  });

  return router;
}
