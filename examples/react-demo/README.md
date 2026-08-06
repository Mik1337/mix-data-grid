# mix-data-grid example

Working React example that consumes `mix-data-grid` the same way an external app would (workspace dependency).

**Run (from repo root):**

```bash
# Build packages first
npm run build

# Start the example
npm run dev -w mix-data-grid-example
```

Then open http://localhost:5174

**Or from this directory:**

```bash
npm run dev
```

This example uses the same imports as in the main README Quick Start:

- `import { DataGrid, type GridColumnDef } from 'mix-data-grid'`
- `import 'mix-data-grid/styles.css'`

If the grid fails when you import it in another project locally, compare with this setup (Vite + React, workspace or `file:` dependency, and the styles import).
