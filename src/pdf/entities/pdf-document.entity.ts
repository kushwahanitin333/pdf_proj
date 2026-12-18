import { Column, CreateDateColumn, Entity, ObjectIdColumn } from 'typeorm';
import { ObjectId } from 'mongodb';

@Entity('pdf_documents')
export class PdfDocument {
  @ObjectIdColumn()
  id!: ObjectId;

  @Column()
  filename!: string;

  @Column()
  mimeType!: string;

  @Column()
  pageCount!: number;

  @Column()
  ocrPageCount!: number;

  @Column()
  text!: string;

  @Column()
  uploadedBy!: string;

  @CreateDateColumn()
  createdAt!: Date;
}
