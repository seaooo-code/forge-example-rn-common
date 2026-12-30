import assert from 'node:assert/strict';
import {access, mkdir, mkdtemp, readFile, rm, writeFile} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import test from 'node:test';
import {fileURLToPath} from 'node:url';

const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));

function runBuild(outputDirectory) {
  return new Promise(resolve => {
    const child = spawn(
      process.execPath,
      ['scripts/build.mjs', '--platform', 'ios', '--out-dir', outputDirectory],
      {
        cwd: repositoryRoot,
        env: {
          ...process.env,
          FORGE_BRANCH: 'main',
          FORGE_BUILD_ID: 'build-42',
          FORGE_COMMIT_SHA: '0123456789abcdef',
          FORGE_MODULE_ID: 'example-common',
        },
      },
    );
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', chunk => {
      stdout += chunk;
    });
    child.stderr.on('data', chunk => {
      stderr += chunk;
    });
    child.on('close', code => resolve({code, stderr, stdout}));
  });
}

test('build emits a Forge Common artifact for the selected platform', async () => {
  const outputDirectory = await mkdtemp(path.join(tmpdir(), 'forge-rn-common-'));

  try {
    await mkdir(path.join(outputDirectory, 'android'), {recursive: true});
    await writeFile(path.join(outputDirectory, 'android', 'stale.bundle'), 'stale');
    const result = await runBuild(outputDirectory);
    assert.equal(result.code, 0, result.stderr || result.stdout);

    const forgeManifest = JSON.parse(
      await readFile(path.join(outputDirectory, 'forge.json'), 'utf8'),
    );
    assert.deepEqual(forgeManifest, {
      runtimeVersion: 'rn-0.85.3',
      provides: {commonApi: 1},
    });

    const commonManifest = JSON.parse(
      await readFile(path.join(outputDirectory, 'ios', 'common.json'), 'utf8'),
    );
    assert.deepEqual(commonManifest, {
      buildId: 'build-42',
      capability: {commonApi: 1},
      moduleId: 'example-common',
      runtimeVersion: 'rn-0.85.3',
    });

    const bundle = await readFile(
      path.join(outputDirectory, 'ios', 'index.ios.bundle'),
      'utf8',
    );
    assert.match(bundle, /ForgeCommonExample/);
    await assert.rejects(
      access(path.join(outputDirectory, 'android', 'stale.bundle')),
      {code: 'ENOENT'},
    );
  } finally {
    await rm(outputDirectory, {force: true, recursive: true});
  }
});
