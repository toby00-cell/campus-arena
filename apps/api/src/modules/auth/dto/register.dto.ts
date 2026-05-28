import { IsEmail, IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';

export class RegisterDto {
  @IsEmail()
  @IsNotEmpty()
  email!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(20)
  username!: string;

  @IsString()
  @IsNotEmpty()
  password!: string;

  @IsString()
  @IsNotEmpty()
  university_id!: string;

  @IsString()
  @IsOptional()
  @MaxLength(10)
  student_level?: string;
}
