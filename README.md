# Forge React Native Common example

This repository is a public, reproducible React Native Common module for
[Forge](https://github.com/seaooo-code/forge-server). It uses only packages
from the public npm registry and builds with a standard Docker installation.

The bundle registers the React Native component `ForgeCommonExample`. Its
Forge artifact provides the `commonApi` capability at level `1` and uses the
runtime version `rn-0.85.3`.

## Artifact interface

`npm run build` writes the interface consumed by Forge and Feature modules. The
selected output directory is replaced on every build so stale platform artifacts
cannot leak into a later single-platform build.

```text
dist/
  forge.json
  android/
    common.json
    index.android.bundle
  ios/
    common.json
    index.ios.bundle
```

`forge.json` declares the runtime and capability:

```json
{
  "runtimeVersion": "rn-0.85.3",
  "provides": {
    "commonApi": 1
  }
}
```

Each platform's `common.json` is the small dependency manifest consumed by
[forge-example-rn-feature](https://github.com/seaooo-code/forge-example-rn-feature).
It records the same runtime and capability together with the Forge build and
module identifiers.
`forge.module.json` is the source of truth for the component name, runtime, and
provided capabilities.

## Build locally

Node.js 22.11 or newer is required. Native Android and iOS toolchains are not
required because this repository exports JavaScript bundles only.

```sh
npm ci
npm run typecheck
npm test
npm run build
```

Build only one platform when iterating locally:

```sh
npm run build -- --platform ios
```

Build the same artifact through Docker:

```sh
docker build \
  --build-arg FORGE_BUILD_ID=local \
  --build-arg FORGE_MODULE_ID=forge-example-rn-common \
  --output type=local,dest=./docker-output \
  .
```

## Configure in Forge

Create a Common module with these settings:

| Setting | Value |
| --- | --- |
| Repository | `https://github.com/seaooo-code/forge-example-rn-common.git` |
| Module type | Common |
| Build method | Docker |
| Dockerfile | `Dockerfile` |
| Build context | `.` |

Build and publish this module before building the Feature example. Forge then
injects the published Common artifact into the Feature build context.

## Scope

The example exercises real React Native bundling and Forge's artifact, runtime,
capability, and dependency-injection contracts. Both example bundles are
self-contained: they do not deduplicate React Native modules at the JavaScript
module-loader level. Production hosts that need shared JavaScript modules can
replace the bundling implementation while keeping the Forge artifact interface.

## Related repositories

| Repository | Role |
| --- | --- |
| [forge-server](https://github.com/seaooo-code/forge-server) | API, workers, build and delivery protocol |
| [forge-console](https://github.com/seaooo-code/forge-console) | Web console and public deployment guide |
| [forge-example-rn-feature](https://github.com/seaooo-code/forge-example-rn-feature) | Feature module built against this Common artifact |
| [forge-example-rn-client](https://github.com/seaooo-code/forge-example-rn-client) | Android and iOS reference client |

## License

Apache-2.0. Contributions are covered by [CONTRIBUTING.md](CONTRIBUTING.md),
community behavior by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md), support by
[SUPPORT.md](SUPPORT.md), and private vulnerability reports by
[SECURITY.md](SECURITY.md).
