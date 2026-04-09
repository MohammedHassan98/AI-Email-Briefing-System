export function asyncHandler<THandler>(handler: THandler): THandler {
  return (async (request: any, response: any, next: any) => {
    try {
      await (handler as (request: any, response: any, next: any) => Promise<void>)(
        request,
        response,
        next,
      );
    } catch (error: unknown) {
      next(error);
    }
  }) as THandler;
}
