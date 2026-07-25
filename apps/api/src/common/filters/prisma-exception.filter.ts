import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpStatus,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Response } from 'express';

@Catch(Prisma.PrismaClientKnownRequestError)
export class PrismaExceptionFilter implements ExceptionFilter {
  catch(exception: Prisma.PrismaClientKnownRequestError, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();

    let status = HttpStatus.BAD_REQUEST;
    let message = 'Database error';

    switch (exception.code) {
      case 'P2002': {
        const target = (exception.meta?.target as string[]) ?? [];
        message = `Unique constraint violation on: ${target.join(', ')}`;
        status = HttpStatus.CONFLICT;
        break;
      }
      case 'P2025':
        message = 'Record not found';
        status = HttpStatus.NOT_FOUND;
        break;
      case 'P2003':
        message = 'Foreign key constraint violation';
        status = HttpStatus.BAD_REQUEST;
        break;
      case 'P2014':
        message = 'Required relation violation';
        status = HttpStatus.BAD_REQUEST;
        break;
      default:
        message = `Database error: ${exception.code}`;
        status = HttpStatus.INTERNAL_SERVER_ERROR;
    }

    response.status(status).json({
      statusCode: status,
      message,
      error: 'Prisma Error',
      timestamp: new Date().toISOString(),
    });
  }
}
