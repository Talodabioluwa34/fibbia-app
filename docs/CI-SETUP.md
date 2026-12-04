# GitHub Actions CI & EAS Workflow Setup

Workflow YAML files under `.github/workflows/` are intentionally deferred until your GitHub CLI token includes the `workflow` OAuth scope (or until added directly via GitHub's web editor).

## 1. Enable Workflow Pushes via GitHub CLI

```powershell
gh auth refresh -h github.com -s workflow
```

---

## 2. `.github/workflows/ci.yml`

```yaml
name: Mobile CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

permissions:
  contents: read

jobs:
  repo-hygiene:
    name: Repository Hygiene & Secret Guard
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Verify baseline security and governance files exist
        run: |
          for file in LICENSE README.md SECURITY.md CONTRIBUTING.md .gitignore .env.example .editorconfig .gitattributes .nvmrc docs/ARCHITECTURE.md docs/DESIGN-SYSTEM.md docs/MOTION-SYSTEM.md docs/COPY.md docs/PRD.md docs/ROADMAP.md; do
            if [ ! -s "$file" ]; then
              echo "ERROR: Missing or empty required file: $file"
              exit 1
            fi
          done

      - name: Block tracked secrets, keystores, DBs, or generated native builds
        run: |
          forbidden=$(git ls-files | grep -E '(^|/)(\.env($|\.)|ios/|android/|GoogleService-Info\.plist$|google-services\.json$|credentials\.json$|eas-credentials\.json$|AuthKey_.*\.p8$)|\.(jks|keystore|p8|p12|key|pem|mobileprovision|db|db-shm|db-wal|db-journal|sqlite|sqlite-shm|sqlite-wal|sqlite-journal|fibbia|enc)$' | grep -v -E '^\.env\.example$' || true)
          if [ -n "$forbidden" ]; then
            echo "ERROR: Forbidden sensitive or generated artifact(s) tracked in git:"
            echo "$forbidden"
            exit 1
          fi

      - name: Enforce LF line endings on tracked text files
        run: |
          crlf_files=$(git grep -Il $'\r$' -- ':(exclude)*.png' ':(exclude)*.jpg' ':(exclude)*.webp' || true)
          if [ -n "$crlf_files" ]; then
            echo "ERROR: CRLF line endings detected in:"
            echo "$crlf_files"
            exit 1
          fi

  mobile-checks:
    name: Lint, Typecheck & Tests
    if: ${{ hashFiles('package.json') != '' }}
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version-file: '.nvmrc'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run ESLint
        run: npm run lint

      - name: Run TypeScript typecheck
        run: npm run typecheck

      - name: Run tests
        run: npm test -- --ci
```

---

## 3. `.github/workflows/eas-preview.yml`

```yaml
name: EAS Build Trigger

on:
  workflow_dispatch:
    inputs:
      platform:
        description: 'Target Platform'
        required: true
        default: 'android'
        type: choice
        options: [android, ios, all]
      profile:
        description: 'EAS Build Profile'
        required: true
        default: 'development'
        type: choice
        options: [development, preview, production]

permissions:
  contents: read

jobs:
  build:
    name: EAS Build (${{ inputs.platform }} / ${{ inputs.profile }})
    runs-on: ubuntu-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Verify app package is initialized
        run: |
          if [ ! -f package.json ] || [ ! -f eas.json ]; then
            echo "ERROR: package.json and eas.json are required before triggering EAS builds (Phase 0+)."
            exit 1
          fi

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version-file: '.nvmrc'
          cache: 'npm'

      - name: Setup EAS CLI
        uses: expo/expo-github-action@v8
        with:
          eas-version: latest
          token: ${{ secrets.EXPO_TOKEN }}

      - name: Install dependencies
        run: npm ci

      - name: Trigger EAS Build
        run: |
          if [ -z "${{ secrets.EXPO_TOKEN }}" ]; then
            echo "ERROR: EXPO_TOKEN repository secret is not configured."
            exit 1
          fi
          eas build --platform "${{ inputs.platform }}" --profile "${{ inputs.profile }}" --non-interactive
```
