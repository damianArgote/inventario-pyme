import { Injectable, OnModuleInit, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  S3Client,
  PutObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';

const DEFAULT_EXPIRATION_SECONDS = 3600;

@Injectable()
export class StorageService implements OnModuleInit {
  private s3Client!: S3Client;
  private bucket!: string;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    const endpoint = this.configService.get<string>('R2_ENDPOINT');
    const accessKeyId = this.configService.get<string>('R2_ACCESS_KEY');
    const secretAccessKey = this.configService.get<string>('R2_SECRET_KEY');
    this.bucket = this.configService.get<string>('R2_BUCKET') ?? '';

    if (!endpoint || !accessKeyId || !secretAccessKey || !this.bucket) {
      // Storage will remain unavailable — endpoints will fail with a clear error
      return;
    }

    this.s3Client = new S3Client({
      region: 'auto',
      endpoint,
      credentials: { accessKeyId, secretAccessKey },
      requestChecksumCalculation: 'WHEN_REQUIRED',
    });
  }

  private ensureConfigured(): void {
    if (!this.s3Client) {
      throw new BadRequestException(
        'Storage service is not configured. Set R2_ENDPOINT, R2_ACCESS_KEY, R2_SECRET_KEY, and R2_BUCKET environment variables.',
      );
    }
  }

  async generatePutUrl(
    key: string,
    contentType?: string,
  ): Promise<{ url: string; key: string; expiresAt: string }> {
    this.ensureConfigured();

    const expiresAt = new Date(
      Date.now() + DEFAULT_EXPIRATION_SECONDS * 1000,
    ).toISOString();

    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ...(contentType ? { ContentType: contentType } : {}),
    });

    const url = await getSignedUrl(this.s3Client, command, {
      expiresIn: DEFAULT_EXPIRATION_SECONDS,
    });

    return { url, key, expiresAt };
  }

  async generateGetUrl(
    key: string,
  ): Promise<{ url: string; key: string; expiresAt: string }> {
    this.ensureConfigured();

    const expiresAt = new Date(
      Date.now() + DEFAULT_EXPIRATION_SECONDS * 1000,
    ).toISOString();

    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
    });

    const url = await getSignedUrl(this.s3Client, command, {
      expiresIn: DEFAULT_EXPIRATION_SECONDS,
    });

    return { url, key, expiresAt };
  }
}
