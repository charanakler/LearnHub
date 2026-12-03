
import {
  Injectable,
  UnauthorizedException,
  Inject,
} from '@nestjs/common';

import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { PrismaService } from '../../../prisma/prisma.service';

import { CACHE_MANAGER } from '@nestjs/cache-manager';
import type { Cache } from 'cache-manager';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    private prisma: PrismaService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET!,
    });
  }

  async validate(payload: { sub: string; email: string; role: string }) {
    const cacheKey = `user:${payload.sub}`;

    // CHECK REDIS CACHE
    const cachedUser = await this.cacheManager.get<any>(cacheKey);

    if (cachedUser) {
      console.log('User fetched from Redis cache');

      if (!cachedUser.isActive) {
        throw new UnauthorizedException('User not authorized');
      }

      return cachedUser;
    }

    // FETCH FROM POSTGRESQL
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('User not authorized');
    }

    // SAVE IN REDIS FOR 60 SECONDS
    await this.cacheManager.set(cacheKey, user, 60000);

    console.log('User fetched from PostgreSQL');

    return user;
  }
}
