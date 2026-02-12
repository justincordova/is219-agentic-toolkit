'use strict';
Object.defineProperty(exports, '__esModule', { value: true });
const vitest_1 = require('vitest');
const promises_1 = require('fs/promises');
const output_1 = require('../src/core/output');
const createdFiles = [];
async function cleanupCreatedFiles() {
  for (const file of createdFiles) {
    try {
      await (0, promises_1.rm)(file);
    } catch (error) {
      // Ignore cleanup errors
    }
  }
  createdFiles.length = 0;
}
(0, vitest_1.afterEach)(async () => {
  await cleanupCreatedFiles();
});
(0, vitest_1.describe)('buildTimestampedFilename', () => {
  (0, vitest_1.it)('creates timestamped filename with safe input', () => {
    const input = 'Test Search Query';
    const filename = (0, output_1.buildTimestampedFilename)(input);
    (0, vitest_1.expect)(filename).toMatch(
      /^\d{4}-\d{2}-\d{2}T[\dZ-]+-test-search-query\.md$/
    );
    (0, vitest_1.expect)(filename).toMatch(/test-search-query\.md$/);
  });
  (0, vitest_1.it)('handles empty input with default name', () => {
    const filename = (0, output_1.buildTimestampedFilename)('');
    (0, vitest_1.expect)(filename).toMatch(/-output\.md$/);
  });
  (0, vitest_1.it)('truncates long input to 180 chars', () => {
    const input = 'a'.repeat(100);
    const filename = (0, output_1.buildTimestampedFilename)(input);
    const timestampEnd = filename.indexOf('-a'.repeat(10));
    (0, vitest_1.expect)(timestampEnd).toBeLessThan(25);
  });
});
(0, vitest_1.describe)('buildTimestampedFilenameWithExt', () => {
  (0, vitest_1.it)('creates timestamped filename with custom extension', () => {
    const input = 'test-image';
    const filename = (0, output_1.buildTimestampedFilenameWithExt)(
      input,
      'png'
    );
    (0, vitest_1.expect)(filename).toMatch(/\.png$/);
    (0, vitest_1.expect)(filename).not.toMatch(/\.\.png$/);
  });
  (0, vitest_1.it)('adds dot if extension does not start with dot', () => {
    const filename = (0, output_1.buildTimestampedFilenameWithExt)(
      'test',
      'jpg'
    );
    (0, vitest_1.expect)(filename).toMatch(/\.jpg$/);
  });
});
(0, vitest_1.describe)('getReferencesDir', () => {
  (0, vitest_1.it)('returns references directory path', () => {
    const dir = (0, output_1.getReferencesDir)();
    (0, vitest_1.expect)(dir).toMatch(/references$/);
  });
  (0, vitest_1.it)(
    'returns references subdirectory path when specified',
    () => {
      const dir = (0, output_1.getReferencesDir)('subdir');
      (0, vitest_1.expect)(dir).toMatch(/references\/subdir$/);
    }
  );
});
(0, vitest_1.describe)('getImagesDir', () => {
  (0, vitest_1.it)('returns images directory path', () => {
    const dir = (0, output_1.getImagesDir)();
    (0, vitest_1.expect)(dir).toMatch(/images$/);
  });
});
(0, vitest_1.describe)('getReferencesDir - security', () => {
  (0, vitest_1.it)('rejects path traversal with .. in subdir', () => {
    (0, vitest_1.expect)(() =>
      (0, output_1.getReferencesDir)('../etc')
    ).toThrow();
  });
  (0, vitest_1.it)('rejects absolute path in subdir', () => {
    (0, vitest_1.expect)(() =>
      (0, output_1.getReferencesDir)('/etc/passwd')
    ).toThrow();
  });
  (0, vitest_1.it)('allows safe subdirectory names', () => {
    (0, vitest_1.expect)(() =>
      (0, output_1.getReferencesDir)('valid-subdir')
    ).not.toThrow();
    (0, vitest_1.expect)(() =>
      (0, output_1.getReferencesDir)('subdir123')
    ).not.toThrow();
  });
});
(0, vitest_1.describe)('writeReferenceFile', () => {
  (0, vitest_1.it)('writes file to references directory', async () => {
    const filename = await (0, output_1.writeReferenceFile)(
      'test',
      'content',
      'test-output'
    );
    createdFiles.push(filename);
    (0, vitest_1.expect)(filename).toMatch(/test-output/);
    (0, vitest_1.expect)(filename).toMatch(/\.md$/);
  });
  (0, vitest_1.it)('throws error on invalid subdir path', async () => {
    await (0, vitest_1.expect)(
      (0, output_1.writeReferenceFile)('test', 'content', '../../../etc')
    ).rejects.toThrow();
  });
});
(0, vitest_1.describe)('writeImageFile', () => {
  (0, vitest_1.it)('writes image file to images directory', async () => {
    const buffer = Buffer.from('test-image-data');
    const filename = await (0, output_1.writeImageFile)('test', buffer, 'png');
    createdFiles.push(filename);
    (0, vitest_1.expect)(filename).toMatch(/images/);
    (0, vitest_1.expect)(filename).toMatch(/\.png$/);
  });
  (0, vitest_1.it)('throws error with empty buffer', async () => {
    await (0, vitest_1.expect)(
      (0, output_1.writeImageFile)('test', Buffer.alloc(0), 'png')
    ).rejects.toThrow();
  });
});
