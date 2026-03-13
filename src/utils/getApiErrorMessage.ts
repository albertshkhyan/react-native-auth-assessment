import { AxiosError } from 'axios';

const DEFAULT_MESSAGE = 'Something went wrong';

export function getApiErrorMessage(error: unknown): string {
  if (error instanceof AxiosError && error.response?.data) {
    const data = error.response.data as { message?: string };
    if (typeof data.message === 'string') return data.message;
  }
  if (error instanceof Error) return error.message;
  return DEFAULT_MESSAGE;
}
