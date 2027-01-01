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
import { toSeconds } from '@/shared/utils'
import {
  CHECKSUM_MODE,
  DOWNLOAD_LINK_LIFETIME_MS,
  MISSING_OBJECT_ERROR,
  SIGNED_UPLOAD_HEADERS,
  STORAGE_CONNECT_TIMEOUT_MS,
  STORAGE_REQUEST_TIMEOUT_MS,
  UNCOPIED_OBJECT_ERRORS,
  UPLOAD_LINK_LIFETIME_MS,
} from './storage.constants'
import type { ObjectStart } from './storage.types'

@Injectable()
export class StorageService implements OnApplicationShutdown {
  private readonly client: S3Client

  private readonly bucket: string

  private readonly privateBucket: string

  private readonly publicUrl: string

  constructor(configService: ConfigService<AppEnv, true>) {
    const {
      endpoint,
      region,
      bucket,
      privateBucket,
      accessKeyId,
      secretAccessKey,
      publicUrl,
    } = getEnv(configService, 'storage')

    this.client = new S3Client({
      endpoint,
      region,
      credentials: { accessKeyId, secretAccessKey },
      forcePathStyle: endpoint !== undefined,
      requestChecksumCalculation: CHECKSUM_MODE,
      responseChecksumValidation: CHECKSUM_MODE,
      requestHandler: {
        connectionTimeout: STORAGE_CONNECT_TIMEOUT_MS,
        requestTimeout: STORAGE_REQUEST_TIMEOUT_MS,
        throwOnRequestTimeout: true,
      },
    })

    this.bucket = bucket
    this.privateBucket = privateBucket
    this.publicUrl = publicUrl
  }

  createUploadUrl(
    key: string,
    contentType: string,
    size: number,
    isPrivate = false,
  ): Promise<string> {
    const command = new PutObjectCommand({
      Bucket: this.toBucket(isPrivate),
      Key: key,
      ContentType: contentType,
      ContentLength: size,
    })

    return getSignedUrl(this.client, command, {
      expiresIn: toSeconds(UPLOAD_LINK_LIFETIME_MS),
      signableHeaders: SIGNED_UPLOAD_HEADERS,
    })
  }

  createDownloadUrl(key: string): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.privateBucket,
      Key: key,
    })

    return getSignedUrl(this.client, command, {
      expiresIn: toSeconds(DOWNLOAD_LINK_LIFETIME_MS),
    })
  }

  toPublicUrl(key: string): string {
    return `${this.publicUrl}/${key}`
  }

  async read(key: string, isPrivate = false): Promise<Uint8Array> {
    const command = new GetObjectCommand({
      Bucket: this.toBucket(isPrivate),
      Key: key,
    })

    const { Body } = await this.client.send(command)

    const bytes = await Body?.transformToByteArray()

    return bytes ?? new Uint8Array()
  }

  async write(
    key: string,
    bytes: Uint8Array,
    contentType: string,
    isPrivate = false,
  ): Promise<void> {
    const command = new PutObjectCommand({
      Bucket: this.toBucket(isPrivate),
      Key: key,
      Body: bytes,
      ContentType: contentType,
    })

    await this.client.send(command)
  }

  async readStart(
    key: string,
    length: number,
    isPrivate = false,
  ): Promise<ObjectStart | undefined> {
    const command = new GetObjectCommand({
      Bucket: this.toBucket(isPrivate),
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
    isPrivate = false,
  ): Promise<boolean> {
    const bucket = this.toBucket(isPrivate)

    const command = new CopyObjectCommand({
      Bucket: bucket,
      Key: targetKey,
      CopySource: `${bucket}/${sourceKey}`,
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

  async remove(key: string, isPrivate = false): Promise<void> {
    const command = new DeleteObjectCommand({
      Bucket: this.toBucket(isPrivate),
      Key: key,
    })

    await this.client.send(command)
  }

  onApplicationShutdown(): void {
    this.client.destroy()
  }

  private toBucket(isPrivate: boolean): string {
    if (isPrivate) return this.privateBucket

    return this.bucket
  }
}
