import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { JwtAuthGuard } from './auth/guards/jwt-auth.guard';
import { User } from './users/entities/user.entity';
import { UsersModule } from './users/users.module';
import { PdfModule } from './pdf/pdf.module';
import { PdfDocument } from './pdf/entities/pdf-document.entity';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        type: 'mongodb' as const,
        url: configService.get<string>('MONGODB_URI', 'mongodb://127.0.0.1:27017'),
        database: configService.get<string>('MONGODB_DATABASE', 'myauthapp'),
        entities: [User, PdfDocument],
        synchronize: true, // for demo/development
      }),
    }),
    UsersModule,
    AuthModule,
    PdfModule,
  ],
  controllers: [AppController],
  providers: [
    AppService,
    {
      provide: APP_GUARD,
      useClass: JwtAuthGuard,
    },
  ],
})
export class AppModule {}
