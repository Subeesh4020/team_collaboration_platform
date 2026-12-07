import type { RequestHandler, Response } from 'express';
import type { ZodTypeAny, z } from 'zod';

/**
 * Validates `{ body, query, params }` against a Zod schema.
 * On failure the ZodError is forwarded to the error handler (HTTP 400).
 * On success the parsed (and stripped/coerced) result is stored for the controller.
 */
export const validate =
  (schema: ZodTypeAny): RequestHandler =>
  (req, res, next) => {
    res.locals.valid = schema.parse({ body: req.body, query: req.query, params: req.params });
    next();
  };

/** Typed access to what `validate` stored: getValid<typeof mySchema>(res) */
export function getValid<S extends ZodTypeAny>(res: Response): z.infer<S> {
  return res.locals.valid as z.infer<S>;
}
