import { BadRequestException, Controller, Delete, Get, Param, Post, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiBody, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PdfService } from './pdf.service';

@Controller('pdf')
@ApiTags('PDFs')
@ApiBearerAuth()
export class PdfController {
  constructor(private readonly pdfService: PdfService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Upload a PDF and extract its text' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
      required: ['file'],
    },
  })
  @UseInterceptors(FileInterceptor('file', { limits: { fileSize: 10 * 1024 * 1024 } }))
  upload(@UploadedFile() file: Express.Multer.File, @Req() req: any) {
    if (!file) throw new BadRequestException('A PDF file is required.');
    return this.pdfService.upload(file, String(req.user.userId));
  }

  @Get()
  @ApiOperation({ summary: 'List the current user’s uploaded PDFs' })
  findAll(@Req() req: any) { return this.pdfService.findAll(String(req.user.userId)); }

  @Get(':id')
  @ApiOperation({ summary: 'Get extracted data for one PDF' })
  findOne(@Param('id') id: string, @Req() req: any) { return this.pdfService.findOne(id, String(req.user.userId)); }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete an uploaded PDF' })
  remove(@Param('id') id: string, @Req() req: any) { return this.pdfService.remove(id, String(req.user.userId)); }
}
