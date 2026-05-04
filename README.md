# Refero Design Extractor

Extract [Refero](https://refero.design) Styles pages into project-ready `design.md` files. Works both as a **Claude/AI skill** and a **standalone CLI tool**.

## Installation

### Option 1: npx (no installation)
```bash
npx refero-design-extractor "https://styles.refero.design/style/<id>" -o design.md
```

### Option 2: Global install
```bash
npm install -g refero-design-extractor
refero-design-extractor "https://styles.refero.design/style/<id>" -o design.md
```

### Option 3: As a Claude Skill
Copy or symlink this directory into your Claude skills folder:
- **Claude Code / OpenCode**: `~/.agents/skills/refero-design-extractor/`
- **Claude Desktop (Codex)**: `~/.codex/skills/refero-design-extractor/`

Then Claude will automatically invoke it when you mention a Refero URL.

## Usage

```bash
refero-design-extractor <url> [options]

Options:
  -o, --output <file>  Write to a file instead of stdout
  -f, --force          Overwrite existing output file
  --stdout             Print to stdout (default when no -o)
  -h, --help           Show help
```

### Examples

```bash
# Save to file
refero-design-extractor https://styles.refero.design/style/abc123 -o design.md

# Print to stdout
refero-design-extractor https://styles.refero.design/style/abc123

# Force overwrite
refero-design-extractor https://styles.refero.design/style/abc123 -o design.md --force
```

## What it extracts

Refero style pages contain a copyable `DESIGN.md` block with:

- **Tokens** — Colors, Typography, Spacing & Shapes
- **Components** — Named UI components with implementation guidance
- **Do's and Don'ts** — Explicit design constraints
- **Surfaces** — Background/card/divider hierarchy
- **Imagery** — Visual asset guidance
- **Layout** — Composition, page rhythm, navigation rules
- **Agent Prompt Guide** — Quick reference for coding agents

The extractor validates that all core sections are present and warns if any are missing.

## File Structure

```
refero-design-extractor/
├── SKILL.md                     # Claude skill instructions
├── cli.js                       # Standalone Node.js CLI
├── package.json                 # npm package config
├── scripts/
│   └── extract_refero_design.py # Legacy Python implementation
├── references/
│   └── design-md-structure.md   # Section checklist
└── agents/
    └── openai.yaml              # Agent interface config
```

## Publishing

### Publish to npm
```bash
npm login
npm publish
```

### Publish to GitHub
1. Create a repo at `https://github.com/YOUR_USERNAME/refero-design-extractor`
2. Update `package.json` with your username
3. Push:
```bash
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/refero-design-extractor.git
git push -u origin main
```

## License

MIT
