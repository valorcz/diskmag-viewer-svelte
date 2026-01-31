
### 4. How to Build & Configure

You can build the application for any subdirectory by setting the `BASE_PATH` environment variable.

**Option A: Development (Localhost)**
If you want to test the prefix locally:

```bash
# Mac/Linux
BASE_PATH=/my-folder npm run dev

# Windows (PowerShell)
$env:BASE_PATH="/my-folder"; npm run dev

```

*Access it at `http://localhost:5173/my-folder/*`

**Option B: Production Build**
When building for deployment:

```bash
# Example: deploying to https://example.com/diskmag
BASE_PATH=/diskmag npm run build

```

This will produce the build in `build/` or `dist/` (depending on your adapter) with all assets and links correctly prefixed with `/diskmag`.

