import fs from 'node:fs/promises';

function isEnoentError(error: unknown): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === 'ENOENT'
  );
}

/**
 * Checks whether a filesystem path exists.
 * Missing paths (`ENOENT`) resolve to `false`; unexpected filesystem errors
 * (for example permission or I/O failures) are rethrown so callers can log or fail cleanly.
 */
export async function pathExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch (error: unknown) {
    if (isEnoentError(error)) {
      return false;
    }
    throw error;
  }
}
