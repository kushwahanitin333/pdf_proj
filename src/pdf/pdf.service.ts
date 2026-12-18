import { BadRequestException, Injectable, UnprocessableEntityException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { MongoRepository } from 'typeorm';
import { PDFParse, PasswordException } from 'pdf-parse';
import { ObjectId } from 'mongodb';
import { dirname, join } from 'node:path';
import { createWorker, OEM, PSM } from 'tesseract.js';
import { PdfDocument } from './entities/pdf-document.entity';

@Injectable()
export class PdfService {
  constructor(@InjectRepository(PdfDocument) private readonly repository: MongoRepository<PdfDocument>) {}

  async upload(file: Express.Multer.File, uploadedBy: string) {
    if (!file?.buffer?.length) throw new BadRequestException('Select a PDF file.');
    if (!file.buffer.subarray(0, 1024).includes('%PDF-')) throw new BadRequestException('Select a valid PDF file.');
    const parser = new PDFParse({ data: new Uint8Array(file.buffer), isEvalSupported: false });
    try {
      const result = await parser.getText();
      const pages = result.pages.map((page) => ({ num: page.num, text: page.text.trim() }));
      const scannedPages = pages.filter((page) => !page.text);
      if (scannedPages.length) await this.ocrPages(parser, scannedPages);
      const document = this.repository.create({
        filename: file.originalname,
        mimeType: file.mimetype,
        pageCount: result.total,
        ocrPageCount: scannedPages.length,
        text: pages.map((page) => page.text).filter(Boolean).join('\n\n'),
        uploadedBy,
      });
      return this.repository.save(document);
    } catch (error) {
      if (error instanceof PasswordException) throw new UnprocessableEntityException('This PDF is password protected.');
      throw new UnprocessableEntityException('This PDF could not be read.');
    } finally {
      await parser.destroy();
    }
  }

  private async ocrPages(parser: PDFParse, pages: { num: number; text: string }[]) {
    const langPath = join(dirname(require.resolve('@tesseract.js-data/eng')), '4.0.0_best_int');
    const worker = await createWorker('eng', OEM.LSTM_ONLY, { langPath, cacheMethod: 'none' });
    try {
      await worker.setParameters({ tessedit_pageseg_mode: PSM.AUTO, user_defined_dpi: '300' });
      for (const page of pages) {
        const screenshot = await parser.getScreenshot({ partial: [page.num], desiredWidth: 1800, imageDataUrl: false });
        page.text = (await worker.recognize(Buffer.from(screenshot.pages[0].data))).data.text.trim();
      }
    } finally {
      await worker.terminate();
    }
  }

  findAll(userId: string) { return this.repository.find({ where: { uploadedBy: userId }, order: { createdAt: 'DESC' } }); }
  findOne(id: string, userId: string) {
    if (!ObjectId.isValid(id)) return null;
    return this.repository.findOneById(new ObjectId(id));
  }
  remove(id: string, userId: string) {
    if (!ObjectId.isValid(id)) return { affected: 0, raw: [] };
    return this.repository.delete({ id: new ObjectId(id), uploadedBy: userId });
  }
}
