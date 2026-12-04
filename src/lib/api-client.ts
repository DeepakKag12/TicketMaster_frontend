import { env } from './env';

export interface ProblemDetail {
  type?: string;
  title?: string;
  status: number;
  detail?: string;
  instance?: string;
  errorCode?: string;
  timestamp?: string;
  requestId?: string;
  fieldErrors?: Record<string, string>;
}

export class ApiError extends Error {
  readonly status: number;
  readonly errorCode: string;
  readonly problem: ProblemDetail;

  constructor(problem: ProblemDetail) {
    super(problem.detail ?? problem.title ?? `Request failed with status ${problem.status}`);
    this.name = 'ApiError';
    this.status = problem.status;
    this.errorCode = problem.errorCode ?? 'UNKNOWN_ERROR';
    this.problem = problem;
  }
}

let accessTokenGetter: (() => string | null) | null = null;

export function registerAccessTokenGetter(getter: () => string | null): void {
  accessTokenGetter = getter;
}

export interface RequestOptions extends RequestInit {
  idempotencyKey?: string;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { idempotencyKey, headers, ...rest } = options;
  const mergedHeaders = new Headers(headers);

  if (!mergedHeaders.has('Content-Type') && rest.body && !(rest.body instanceof FormData)) {
    mergedHeaders.set('Content-Type', 'application/json');
  }
  if (!mergedHeaders.has('X-Request-Id')) {
    mergedHeaders.set('X-Request-Id', crypto.randomUUID());
  }
  if (idempotencyKey) {
    mergedHeaders.set('Idempotency-Key', idempotencyKey);
  }
  const token = accessTokenGetter?.();
  if (token && !mergedHeaders.has('Authorization')) {
    mergedHeaders.set('Authorization', `Bearer ${token}`);
  }

  const baseUrl = env.VITE_API_BASE_URL.replace(/\/$/, '');
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const response = await fetch(`${baseUrl}${normalizedPath}`, {
    ...rest,
    headers: mergedHeaders,
    credentials: 'include',
  });

  if (!response.ok) {
    let problem: ProblemDetail = {
      status: response.status,
      title: response.statusText,
      detail: 'Request failed',
    };
    const contentType = response.headers.get('content-type') ?? '';
    if (contentType.includes('json')) {
      try {
        problem = (await response.json()) as ProblemDetail;
      } catch {
        // Ignore parse failures and keep default problem structure
      }
    }
    throw new ApiError(problem);
  }

  if (response.status === 204) {
    return undefined as T;
  }
  return (await response.json()) as T;
}
