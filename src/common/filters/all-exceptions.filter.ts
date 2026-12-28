import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';

// Every error leaves the API in one shape: { success: false, message }.
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  catch(exception: unknown, host: ArgumentsHost) {
    const response = host.switchToHttp().getResponse<Response>();

    let status: number = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal Server Error';

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const body = exception.getResponse();
      const raw =
        typeof body === 'string'
          ? body
          : ((body as any).message ?? exception.message);
      // ValidationPipe reports one message per failed rule.
      message = Array.isArray(raw) ? raw.join(', ') : raw;
    } else if (exception instanceof Error) {
      const err = exception as any;

      if (err.code === 11000) {
        // MongoDB unique index violation
        status = HttpStatus.BAD_REQUEST;
        message = `${Object.keys(err.keyValue ?? {})[0] ?? 'Value'} already exists`;
      } else if (err.name === 'ValidationError') {
        // Mongoose schema validation
        status = HttpStatus.BAD_REQUEST;
        message = Object.values(err.errors ?? {})
          .map((val: any) => val.message)
          .join(', ');
      } else if (err.name === 'CastError') {
        // e.g. an id that is not a valid ObjectId
        status = HttpStatus.NOT_FOUND;
        message = 'Resource not found';
      }
    }

    // Unexpected errors can carry connection strings or stack details, so
    // log them server-side and send clients only the generic message.
    if (status === HttpStatus.INTERNAL_SERVER_ERROR) {
      this.logger.error(
        exception instanceof Error ? exception.message : String(exception),
        exception instanceof Error ? exception.stack : undefined,
      );
    }

    response.status(status).json({ success: false, message });
  }
}