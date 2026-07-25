import {
  CallHandler,
  ExecutionContext,
  Injectable,
  NestInterceptor,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { PrismaService } from '../../prisma/prisma.service.js';

@Injectable()
export class AuditInterceptor implements NestInterceptor {
  constructor(private prisma: PrismaService) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest();
    const method = request.method;

    if (method === 'GET' || method === 'OPTIONS') {
      return next.handle();
    }

    const user = request.user;
    const body = request.body;
    const params = request.params;

    return next.handle().pipe(
      tap(() => {
        if (!user?.id) return;

        const entity = this.extractEntity(request.url);
        const entityId = params?.id;

        if (!entity) return;

        const action = this.mapMethodToAction(method);

        // Fire-and-forget: don't block the response
        this.prisma.auditLog
          .create({
            data: {
              entity,
              entityId: entityId ?? '',
              action,
              userId: user.id,
              after: body && Object.keys(body).length > 0 ? body : undefined,
            },
          })
          .catch(() => {
            // Silently ignore audit failures
          });
      }),
    );
  }

  private extractEntity(url: string): string | null {
    const segments = url.split('/').filter(Boolean);
    // URL pattern: /api/v1/{entity}/...
    if (segments.length >= 3) {
      return segments[2] ?? null;
    }
    return null;
  }

  private mapMethodToAction(method: string): 'CREATE' | 'UPDATE' | 'DELETE' {
    if (method === 'POST') return 'CREATE';
    if (method === 'DELETE') return 'DELETE';
    return 'UPDATE';
  }
}
