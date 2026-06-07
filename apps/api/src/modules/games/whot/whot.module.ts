import { Module } from '@nestjs/common';
import { WhotService } from './whot.service';

@Module({
  providers: [WhotService],
  exports: [WhotService],
})
export class WhotModule {}
