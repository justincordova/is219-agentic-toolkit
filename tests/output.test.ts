import { describe, expect, it, afterEach } from 'vitest';
import { rm } from 'fs/promises';
import {
  buildTimestampedFilename,
  buildTimestampedFilenameWithExt,
  getReferencesDir,
  getImagesDir,
  writeReferenceFile,
  writeImageFile
} from '../src/core/output';

const createdFiles: string[] = [];

async function cleanupCreatedFiles() {
  for (const file of createdFiles) {
    try {
      await rm(file);
    } catch (error) {
      // Ignore cleanup errors
    }
  }
  createdFiles.length = 0;
}

afterEach(async () => {
  await cleanupCreatedFiles();
});

describe('buildTimestampedFilename', () => {
  it('creates timestamped filename with safe input', () => {
    const input = 'Test Search Query';
    const filename = buildTimestampedFilename(input);
    expect(filename).toMatch(
      /^\d{4}-\d{2}-\d{2}T[\dZ-]+-test-search-query\.md$/
    );
    expect(filename).toMatch(/test-search-query\.md$/);
  });

  it('handles empty input with default name', () => {
    const filename = buildTimestampedFilename('');
    expect(filename).toMatch(/-output\.md$/);
  });

  it('truncates long input to 180 chars', () => {
    const input = 'a'.repeat(100);
    const filename = buildTimestampedFilename(input);
    const timestampEnd = filename.indexOf('-a'.repeat(10));
    expect(timestampEnd).toBeLessThan(25);
  });
});

describe('buildTimestampedFilenameWithExt', () => {
  it('creates timestamped filename with custom extension', () => {
    const input = 'test-image';
    const filename = buildTimestampedFilenameWithExt(input, 'png');
    expect(filename).toMatch(/\.png$/);
    expect(filename).not.toMatch(/\.\.png$/);
  });

  it('adds dot if extension does not start with dot', () => {
    const filename = buildTimestampedFilenameWithExt('test', 'jpg');
    expect(filename).toMatch(/\.jpg$/);
  });
});

describe('getReferencesDir', () => {
  it('returns references directory path', () => {
    const dir = getReferencesDir();
    expect(dir).toMatch(/references$/);
  });

  it('returns references subdirectory path when specified', () => {
    const dir = getReferencesDir('subdir');
    expect(dir).toMatch(/references\/subdir$/);
  });
});

describe('getImagesDir', () => {
  it('returns images directory path', () => {
    const dir = getImagesDir();
    expect(dir).toMatch(/images$/);
  });
});

describe('getReferencesDir - security', () => {
  it('rejects path traversal with .. in subdir', () => {
    expect(() => getReferencesDir('../etc')).toThrow();
  });

  it('rejects absolute path in subdir', () => {
    expect(() => getReferencesDir('/etc/passwd')).toThrow();
  });

  it('allows safe subdirectory names', () => {
    expect(() => getReferencesDir('valid-subdir')).not.toThrow();
    expect(() => getReferencesDir('subdir123')).not.toThrow();
  });
});

describe('writeReferenceFile', () => {
  it('writes file to references directory', async () => {
    const filename = await writeReferenceFile('test', 'content', 'test-output');
    createdFiles.push(filename);
    expect(filename).toMatch(/test-output/);
    expect(filename).toMatch(/\.md$/);
  });

  it('throws error on invalid subdir path', async () => {
    await expect(
      writeReferenceFile('test', 'content', '../../../etc')
    ).rejects.toThrow();
  });
});

describe('writeImageFile', () => {
  it('writes image file to images directory', async () => {
    const buffer = Buffer.from('test-image-data');
    const filename = await writeImageFile('test', buffer, 'png');
    createdFiles.push(filename);
    expect(filename).toMatch(/images/);
    expect(filename).toMatch(/\.png$/);
  });

  it('throws error with empty buffer', async () => {
    await expect(
      writeImageFile('test', Buffer.alloc(0), 'png')
    ).rejects.toThrow();
  });
});
