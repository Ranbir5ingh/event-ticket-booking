import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from "@nestjs/common";
import { Response } from "express";
import { DomainError } from "../domain/errors";

/** Maps domain errors and HttpExceptions to a consistent { error: { code, message } } envelope. */
@Catch()
export class DomainExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const res = host.switchToHttp().getResponse<Response>();

    if (exception instanceof DomainError) {
      res.status(exception.status).json({ error: { code: exception.code, message: exception.message } });
      return;
    }
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const body = exception.getResponse() as string | { message?: string | string[]; error?: string };
      const message = typeof body === "string" ? body : Array.isArray(body.message) ? body.message.join("; ") : body.message ?? exception.message;
      const code = status === 401 ? "UNAUTHORIZED" : status === 403 ? "FORBIDDEN" : status === 404 ? "NOT_FOUND" : status === 429 ? "TOO_MANY_REQUESTS" : "ERROR";
      res.status(status).json({ error: { code, message } });
      return;
    }
    // eslint-disable-next-line no-console
    console.error("Unexpected error:", exception);
    res.status(500).json({ error: { code: "INTERNAL_ERROR", message: "Something went wrong" } });
  }
}
