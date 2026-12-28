# @deegital/vue-3-trustup-io-translations

## 0.0.30

### Patch Changes

- b0e3faf: Published through npm trusted publishing (GitHub Actions OIDC), no npm token.

## 0.0.29

### Patch Changes

- 435f291: Load the live and build translation files in parallel, each with a 5 s timeout and a validated body, so a blocked, hanging or invalid live file falls back to the build file. Messages no longer wait for the available locales, and `init()` is idempotent so callers can await it.

## 0.0.28

### Patch Changes

- 5e476eb: Load translation file in local first then load api

## 0.0.27

### Patch Changes

- 212b2a3: Adding rnd to prevent cache

## 0.0.26

### Patch Changes

- a539027: prettier

## 0.0.25

### Patch Changes

- 8a30276: fix read json file

## 0.0.24

### Patch Changes

- 9efd419: Missing shebang for node bin script.
- 673c058: Spliting translation CLI to dedicated actions.

## 0.0.23

### Patch Changes

- e10ca51: wrong path

## 0.0.22

### Patch Changes

- a8590ce: switch to cjs

## 0.0.21

### Patch Changes

- a2cf4f2: translation save bin

## 0.0.20

### Patch Changes

- 359d10b: fix ci

## 0.0.19

### Patch Changes

- ba6ddbc: Add translation save

## 0.0.18

### Patch Changes

- b7fe1e0: Toggle show key

## 0.0.17

### Patch Changes

- 57935d4: groupedLocales available

## 0.0.16

### Patch Changes

- bd17285: New language

## 0.0.15

### Patch Changes

- 673abb8: Adding availableLocales and currentLocale

## 0.0.14

### Patch Changes

- 108365b: Refactoring to global instance

## 0.0.13

### Patch Changes

- 46cbffc: Ignoring test in tsconfig
- 5005576: Refactoring to global instance.

## 0.0.12

### Patch Changes

- 8efaf73: Prefix new translation
- 5b171ca: Upgrade version

## 0.0.2

### Patch Changes

- 54dbaf6: Add new boilerplate + new method for adding key
