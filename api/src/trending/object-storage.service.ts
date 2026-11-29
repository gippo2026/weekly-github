import { Injectable, Logger } from '@nestjs/common';
import { Files } from 'files-sdk';
import { neon } from 'files-sdk/neon';
import type { TrendingResponse } from './trending.types.js';

const BUCKET = 'uploads';

@Injectable()
export class ObjectStorageService {
  private readonly logger = new Logger(ObjectStorageService.name);
  private readonly files: Files | null;

  constructor() {
    const ready = Boolean(
      process.env.AWS_ACCESS_KEY_ID &&
      process.env.AWS_SECRET_ACCESS_KEY &&
      process.env.AWS_ENDPOINT_URL_S3,
    );
    this.files = ready
      ? new Files({ adapter: neon({ bucket: BUCKET }) })
      : null;
  }

  async putSnapshot(payload: TrendingResponse): Promise<void> {
    if (!this.files) {
      return;
    }

    const key = `snapshots/${payload.week}.json`;
    await this.files.upload(key, JSON.stringify(payload, null, 2), {
      contentType: 'application/json',
    });
    this.logger.log(`Uploaded ${key} to ${BUCKET}`);
  }

  async getSnapshot(week: string): Promise<string | null> {
    if (!this.files) {
      return null;
    }

    try {
      const file = await this.files.download(`snapshots/${week}.json`);
      const bytes = new Uint8Array(await file.arrayBuffer());
      return new TextDecoder().decode(bytes);
    } catch {
      return null;
    }
  }
}
