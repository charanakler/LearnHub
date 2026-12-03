import { Controller, Get, Param, Post, Request, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth/jwt-auth.guard';
import { PaymentsService } from './payments.service';

@Controller('payments')
@UseGuards(JwtAuthGuard)
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Post('dummy/courses/:courseId')
  createDummy(@Param('courseId') courseId: string, @Request() req: any) { return this.paymentsService.createDummyPayment(courseId, req.user.id); }

  @Post('dummy/:paymentId/confirm')
  confirmDummy(@Param('paymentId') paymentId: string, @Request() req: any) { return this.paymentsService.confirmDummyPayment(paymentId, req.user.id); }

  @Get('me')
  list(@Request() req: any) { return this.paymentsService.list(req.user.id); }
}
