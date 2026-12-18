import { IsOptional, IsString } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'testuser' })
  @IsString()
  // @IsUnique(...) check my previous video on how to make such
  // custom validator as IsUnique doesn't exist in class-validator
  username: string;

  @ApiProperty({ example: 'password123' })
  @IsString()
  // apply more rules for password as you see fit
  password: string;

  @ApiPropertyOptional({ example: 'Test User' })
  @IsString()
  @IsOptional()
  name?: string;
}
