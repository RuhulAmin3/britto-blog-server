import {
  Injectable,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ExtractJwt } from 'passport-jwt';
import { Request } from 'express';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  jwtFromRequestFn: (request: Request) => string | null;

  constructor() {
    super();
    this.jwtFromRequestFn = ExtractJwt.fromAuthHeaderAsBearerToken();
  }

  canActivate(context: ExecutionContext) {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.jwtFromRequestFn(request);
    if (!token) {
      throw new UnauthorizedException('Unauthorized');
    }
    return super.canActivate(context);
  }
}
