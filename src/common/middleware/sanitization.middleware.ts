import { Injectable, NestMiddleware } from '@nestjs/common';
import type { NextFunction, Request, Response } from 'express';

@Injectable()
export class SanitizationMiddleware implements NestMiddleware {
  // Values of these fields are stored exactly as sent (no HTML escaping).
  private readonly skipFields = [
    'email',
    'username',
    'password',
    'mediaUrl',
    'profilePicture',
  ];

  use(req: Request, _res: Response, next: NextFunction) {
    if (req.body) {
      req.body = this.sanitize(req.body);
    }
    next();
  }

  private sanitize(value: unknown, skipEscaping = false): unknown {
    if (typeof value === 'string') {
      return skipEscaping
        ? value
        : value.replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    if (value && typeof value === 'object') {
      const obj = value as Record<string, unknown>;
      for (const key of Object.keys(obj)) {
        // MongoDB operators ($gt, $where, ...) are never valid input.
        if (key.startsWith('$')) {
          delete obj[key];
          continue;
        }
        obj[key] = this.sanitize(
          obj[key],
          skipEscaping || this.skipFields.includes(key),
        );
      }
    }

    return value;
  }
}