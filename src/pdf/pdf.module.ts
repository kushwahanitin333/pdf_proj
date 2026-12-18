import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { PdfController } from './pdf.controller';
import { PdfService } from './pdf.service';
import { PdfDocument } from './entities/pdf-document.entity';

@Module({
  imports: [TypeOrmModule.forFeature([PdfDocument])],
  controllers: [PdfController],
  providers: [PdfService],
})
export class PdfModule {}
