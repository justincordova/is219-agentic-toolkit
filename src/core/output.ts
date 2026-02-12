import { mkdir, writeFile } from 'fs/promises';
import path from 'path';

function sanitizeInput(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)+/g, '')
    .slice(0, 180);
}

export function buildTimestampedFilename(input: string): string {
  const safeInput = sanitizeInput(input);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const name = safeInput.length > 0 ? safeInput : 'output';
  return `${timestamp}-${name}.md`;
}

export function buildTimestampedFilenameWithExt(
  input: string,
  extension: string
): string {
  const safeInput = sanitizeInput(input);
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
  const name = safeInput.length > 0 ? safeInput : 'output';
  const ext = extension.startsWith('.') ? extension : `.${extension}`;
  return `${timestamp}-${name}${ext}`;
}

export function getReferencesDir(subdir?: string): string {
  if (subdir) {
    if (subdir.includes('..') || path.isAbsolute(subdir)) {
      throw new Error('Invalid subdir: path traversal detected');
    }
    return path.resolve(process.cwd(), 'references', subdir);
  }
  return path.resolve(process.cwd(), 'references');
}

export function getImagesDir(): string {
  return path.resolve(process.cwd(), 'images');
}

export async function writeReferenceFile(
  input: string,
  content: string,
  subdir?: string
): Promise<string> {
  try {
    const referencesDir = getReferencesDir(subdir);
    await mkdir(referencesDir, { recursive: true });
    const filename = buildTimestampedFilename(input);
    const filePath = path.join(referencesDir, filename);
    await writeFile(filePath, content, 'utf8');
    return filePath;
  } catch (error) {
    throw new Error(
      `Failed to write reference file: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}

export async function writeImageFile(
  input: string,
  data: Buffer,
  extension = 'png'
): Promise<string> {
  try {
    if (!data || data.length === 0) {
      throw new Error('Image data is empty');
    }
    const imagesDir = getImagesDir();
    await mkdir(imagesDir, { recursive: true });
    const filename = buildTimestampedFilenameWithExt(input, extension);
    const filePath = path.join(imagesDir, filename);
    await writeFile(filePath, data);
    return filePath;
  } catch (error) {
    throw new Error(
      `Failed to write image file: ${error instanceof Error ? error.message : String(error)}`
    );
  }
}
