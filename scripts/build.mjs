import {mkdir, readFile, rm, writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import path from 'node:path';
import {spawn} from 'node:child_process';
import {fileURLToPath} from 'node:url';

const repositoryRoot = fileURLToPath(new URL('..', import.meta.url));
const moduleConfig = JSON.parse(
  await readFile(path.join(repositoryRoot, 'forge.module.json'), 'utf8'),
);
const runtimeVersion = moduleConfig.runtimeVersion;
const commonApi = moduleConfig.provides.commonApi;

function readArguments(argv) {
  const options = {
    outputDirectory: path.join(repositoryRoot, 'dist'),
    platforms: (process.env.FORGE_PLATFORMS || 'android,ios')
      .split(',')
      .map(value => value.trim())
      .filter(Boolean),
  };

  for (let index = 0; index < argv.length; index += 1) {
    if (argv[index] === '--platform') {
      options.platforms = argv[++index]?.split(',').map(value => value.trim());
    } else if (argv[index] === '--out-dir') {
      options.outputDirectory = path.resolve(repositoryRoot, argv[++index]);
    } else {
      throw new Error(`Unknown argument: ${argv[index]}`);
    }
  }

  if (options.platforms.some(platform => !['android', 'ios'].includes(platform))) {
    throw new Error('Platforms must be android, ios, or a comma-separated combination');
  }

  return options;
}

function runReactNativeBundle(platform, outputDirectory) {
  const executable = path.join(
    repositoryRoot,
    'node_modules',
    '.bin',
    process.platform === 'win32' ? 'react-native.cmd' : 'react-native',
  );
  const platformDirectory = path.join(outputDirectory, platform);

  return new Promise((resolve, reject) => {
    const child = spawn(
      executable,
      [
        'bundle',
        '--platform',
        platform,
        '--dev',
        'false',
        '--entry-file',
        'index.js',
        '--bundle-output',
        path.join(platformDirectory, `index.${platform}.bundle`),
        '--assets-dest',
        path.join(platformDirectory, 'assets'),
      ],
      {cwd: repositoryRoot, stdio: 'inherit'},
    );
    child.on('error', reject);
    child.on('close', code => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`React Native bundling failed for ${platform} (exit ${code})`));
      }
    });
  });
}

function assertSafeOutputDirectory(outputDirectory) {
  const filesystemRoot = path.parse(outputDirectory).root;
  const segments = outputDirectory
    .slice(filesystemRoot.length)
    .split(path.sep)
    .filter(Boolean);
  const protectedDirectories = new Set([
    filesystemRoot,
    homedir(),
    repositoryRoot,
    path.dirname(repositoryRoot),
  ]);

  if (protectedDirectories.has(outputDirectory) || segments.length < 2) {
    throw new Error(`Refusing to replace unsafe output directory: ${outputDirectory}`);
  }
}

async function build() {
  const {outputDirectory, platforms} = readArguments(process.argv.slice(2));
  const buildId = process.env.FORGE_BUILD_ID || 'local';
  const moduleId = process.env.FORGE_MODULE_ID || 'forge-example-rn-common';

  assertSafeOutputDirectory(outputDirectory);
  await rm(outputDirectory, {force: true, recursive: true});
  await mkdir(outputDirectory, {recursive: true});

  for (const platform of platforms) {
    const platformDirectory = path.join(outputDirectory, platform);
    await mkdir(platformDirectory, {recursive: true});
    await runReactNativeBundle(platform, outputDirectory);
    await writeFile(
      path.join(platformDirectory, 'common.json'),
      `${JSON.stringify(
        {
          buildId,
          capability: {commonApi},
          moduleId,
          runtimeVersion,
        },
        null,
        2,
      )}\n`,
    );
  }

  await writeFile(
    path.join(outputDirectory, 'forge.json'),
    `${JSON.stringify(
      {runtimeVersion, provides: {commonApi}},
      null,
      2,
    )}\n`,
  );
}

build().catch(error => {
  process.stderr.write(`${error.message}\n`);
  process.exitCode = 1;
});
