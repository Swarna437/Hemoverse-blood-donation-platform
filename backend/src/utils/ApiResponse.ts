import type { Response } from 'express';

interface Pagination {
  page: number;
  totalPages: number;
  total: number;
}

interface ApiResponsePayload<T> {
  success: true;
  message?: string;
  data: T;
  pagination?: Pagination;
}

/** Sends a consistently shaped success response: { success, message, data, pagination? } */
export function sendResponse<T>(
  res: Response,
  statusCode: number,
  data: T,
  message?: string,
  pagination?: Pagination
): Response<ApiResponsePayload<T>> {
  return res.status(statusCode).json({
    success: true,
    ...(message ? { message } : {}),
    data,
    ...(pagination ? { pagination } : {}),
  });
}
