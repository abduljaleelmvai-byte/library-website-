import { CanActivate, ExecutionContext, ForbiddenException, Injectable } from '@nestjs/common';
import { UserRole } from '../../entities/user.entity';

/** Allows Super Admins, and admin users the Super Admin has given video permission. */
@Injectable()
export class VideoUploadGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const { user } = context.switchToHttp().getRequest();
    if (user && (user.role === UserRole.SUPER_ADMIN || user.canUploadVideos)) {
      return true;
    }
    throw new ForbiddenException(
      'You do not have permission to upload Book Review videos. Ask the Super Admin to allow it.',
    );
  }
}
