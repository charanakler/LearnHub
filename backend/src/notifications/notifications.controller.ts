import { Controller, Get, Param, Patch, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { NotificationsService } from './notifications.service';

@Controller('notifications')
@UseGuards(JwtAuthGuard)
export class NotificationsController {
  constructor(private readonly notificationsService: NotificationsService) {}
  @Get() list(@Request() req: any) { return this.notificationsService.list(req.user.id); }
  @Patch('read-all') markAllRead(@Request() req: any) { return this.notificationsService.markAllRead(req.user.id); }
  @Patch(':id/read') markRead(@Param('id') id: string, @Request() req: any) { return this.notificationsService.markRead(id, req.user.id); }
}
