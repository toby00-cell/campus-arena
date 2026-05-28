import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UniversitiesSeed } from './universities.seed';
import { University } from '../modules/universities/university.entity';

@Module({
  imports: [TypeOrmModule.forFeature([University])],
  providers: [UniversitiesSeed],
})
export class SeedsModule {}
