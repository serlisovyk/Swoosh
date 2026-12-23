import { Injectable, type OnApplicationShutdown } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import {
  CopyObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'
import { getSignedUrl } from '@aws-sdk/s3-request-presigner'
import { getEnv, type AppEnv } from '@/common/config'
import {
  MISSING_OBJECT_ERROR,
  SIGNED_UPLOAD_HEADERS,
  STORAGE_CONNECT_TIMEOUT_MS,
  STORAGE_REQUEST_TIMEOUT_MS,
  UNCOPIED_OBJECT_ERRORS,
  UPLOAD_LINK_LIFETIME_SECONDS,
} from './storage.constants'
import type { ObjectStart } from './storage.types'

@Injectable()
export class StorageService implements OnApplicationShutdown {
  private readonly client: S3Client

  private readonly bucket: string

  private readonly publicUrl: string

  constructor(configService: ConfigService<AppEnv, true>) {
    const {
      endpoint,
      region,
      bucket,
      accessKeyId,
      secretAccessKey,
      publicUrl,
    } = getEnv(configService, 'storage')

    this.client = new S3Client({
      endpoint,
      region,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: endpoint !== undefined,
      requestChecksumCalculation: 'WHEN_REQUIRED',
      responseChecksumValidation: 'WHEN_REQUIRED',
      requestHandler: {
        connectionTimeout: STORAGE_CONNECT_TIMEOUT_MS,
        requestTimeout: STORAGE_REQUEST_TIMEOUT_MS,
        throwOnRequestTimeout: true,
      },
    })

    this.bucket = bucket
    this.publicUrl = publicUrl
  }

  createUploadUrl(
    key: string,
    contentType: string,
    size: number,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
      ContentLength: size,
    })

    return getSignedUrl(this.client, command, {
      expiresIn: UPLOAD_LINK_LIFETIME_SECONDS,
      signableHeaders: SIGNED_UPLOAD_HEADERS,
    })
  }

  toPublicUrl(key: string): string {
    return `${this.publicUrl}/${key}`
  }

  async read(key: string): Promise<Uint8Array> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key })

    const { Body } = await this.client.send(command)

    const bytes = await Body?.transformToByteArray()

    return bytes ?? new Uint8Array()
  }

  async write(
    key: string,
    bytes: Uint8Array,
    contentType: string,
  ): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Body: bytes,
      ContentType: contentType,
    })

    await this.client.send(command)
  }

  async readStart(
    key: string,
    length: number,
  ): Promise<ObjectStart | undefined> {
    const command = new GetObjectCommand({
      Bucket: this.bucket,
      Key: key,
      Range: `bytes=0-${length - 1}`,
    })

    try {
      const { Body, ContentRange, ETag = '' } = await this.client.send(command)

      const bytes = await Body?.transformToByteArray()

      const [, size] = ContentRange?.split('/') ?? []

      return {
        bytes: bytes ?? new Uint8Array(),
        size: Number(size),
        etag: ETag,
      }
    } catch (error) {
      const isMissing =
        error instanceof Error && error.name === MISSING_OBJECT_ERROR

      if (!isMissing) throw error

      return
    }
  }

  async copy(
    sourceKey: string,
    targetKey: string,
    contentType: string,
    etag: string,
  ): Promise<boolean> {
    const command = new CopyObjectCommand({
      Bucket: this.bucket,
      Key: targetKey,
      CopySource: `${this.bucket}/${sourceKey}`,
      CopySourceIfMatch: etag,
      ContentType: contentType,
      MetadataDirective: 'REPLACE',
    })

    try {
      await this.client.send(command)
    } catch (error) {
      const isUncopied =
        error instanceof Error && UNCOPIED_OBJECT_ERRORS.includes(error.name)

      if (!isUncopied) throw error

      return false
    }

    return true
  }

  async remove(key: string): Promise<void> {
    const command = new DeleteObjectCommand({ Bucket: this.bucket, Key: key })

    await this.client.send(command)
  }

  onApplicationShutdown(): void {
    this.client.destroy()
  }
}
