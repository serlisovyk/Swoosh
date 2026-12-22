import { Catch, type ArgumentsHost, type ExceptionFilter } from '@nestjs/common'
import { BaseExceptionFilter, HttpAdapterHost } from '@nestjs/core'
import type { GqlContextType } from '@nestjs/graphql'

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly adapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): unknown {
    if (host.getType<GqlContextType>() === 'graphql') return exception

    const httpFilter = new BaseExceptionFilter(this.adapterHost.httpAdapter)

    httpFilter.catch(exception, host)

    return undefined
  }
}
