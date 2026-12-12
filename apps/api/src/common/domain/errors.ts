/**
 * Framework-agnostic domain errors. A global exception filter maps these to HTTP
 * responses, keeping the pure domain layer free of transport concerns.
 */
export abstract class DomainError extends Error {
  abstract readonly status: number;
  abstract readonly code: string;
  constructor(message: string) {
    super(message);
    this.name = new.target.name;
  }
}

export class ValidationError extends DomainError {
  readonly status = 400;
  readonly code = "VALIDATION_ERROR";
}
export class ConflictError extends DomainError {
  readonly status = 409;
  readonly code = "CONFLICT";
}
export class NotFoundError extends DomainError {
  readonly status = 404;
  readonly code = "NOT_FOUND";
}
export class ForbiddenError extends DomainError {
  readonly status = 403;
  readonly code = "FORBIDDEN";
}
