import type { NextFunction, Request, RequestHandler, Response } from "express";
import type { z } from "zod";

type Source = "body" | "query" | "params";

const validate =
  (schema: z.ZodType, source: Source = "body"): RequestHandler =>
  (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[source]);
    if (!result.success) {
      next(result.error);
      return;
    }
    req.validated = { ...req.validated, [source]: result.data };
    next();
  };

export function getBody<T>(req: Request): T {
  return req.validated!.body as T;
}

export function getQuery<T>(req: Request): T {
  return req.validated!.query as T;
}

export function getParams<T>(req: Request): T {
  return req.validated!.params as T;
}

export default validate;
