import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { LiveClassesController } from './live-classes.controller';
import { LiveClassesService } from './live-classes.service';

@Module({
  imports: [PrismaModule],
  controllers: [LiveClassesController],
  providers: [LiveClassesService],
})
export class LiveClassesModule {}
