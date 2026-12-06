import {
  Catch,
  HttpException,
  type ArgumentsHost,
  type ExceptionFilter,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { localizeErrorBody, requestLang } from '../i18n/translate.js';

// Sends an HttpException in the client's language (header Accept-Language).
// Used for every NestJS error (404, 400 validation, 401...) and by SqlExceptionFilter.
export function sendHttpError(
  host: ArgumentsHost,
  exception: HttpException,
): void {
  const http = host.switchToHttp();
  const request = http.getRequest<Request>();
  const response = http.getResponse<Response>();
  const body = localizeErrorBody(exception.getResponse(), requestLang(request));
  response.status(exception.getStatus()).json(body);
}

// Catches every HttpException (NotFoundException, BadRequestException...).
// The body keeps NestJS's usual shape { message, error, statusCode }: only the text changes.
@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost): void {
    sendHttpError(host, exception);
  }
}
