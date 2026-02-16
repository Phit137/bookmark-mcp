# Process

A record of how this MCP server was built, step by step.

## 1. Project Initialization
- Ran `npm init -y` to create a `package.json` with defaults.

## 2. Server Implementation
- Added `@modelcontextprotocol/sdk` as the sole external dependency.
- Created `index.js` with the full server implementation:
  - **Helper functions** — `ensureDirectoryExists()`, `readBookmarks()`, and `writeBookmarks()` handle all file I/O safely, creating directories and files as needed and handling corrupted data gracefully.
  - **Three tools** registered on the MCP server:
    - `save_bookmark` — appends a `{ title, url }` object to the bookmarks file.
    - `get_bookmark` — searches by title with case-insensitive matching.
    - `list_bookmarks` — returns all bookmarks as an array.
  - **Stdio transport** — the server communicates over stdin/stdout, which is how Claude Code launches and talks to MCP servers.

## 3. Testing
- Tested the server by piping JSON-RPC messages to it via stdin.
- Verified all three tools:
  - Saved two bookmarks (GitHub, Claude).
  - Retrieved a bookmark using a lowercase title (case-insensitive match confirmed).
  - Searched for a nonexistent bookmark (error message confirmed).
  - Listed all bookmarks (both returned).
- Confirmed `~/bookmarks/bookmarks.json` was written to disk with correct content.

## 4. Configuration
- Created `.gitignore` to exclude `node_modules/`.
- Created `.mcp.json` for project-level Claude Code integration.
- The server can also be added globally via `~/.claude/settings.json`.

## 5. Documentation
- Created `notes.md` with a quick reference summary.
- Created a CodeTour (`.tours/bookmark-mcp-walkthrough.tour`) with 12 steps walking through the entire codebase.
- Created `README.md` with installation and usage instructions.
- Created this `PROCESS.md` to document the build process.

## Key Decisions
- **Single JSON file storage** — kept things simple; no database needed for a bookmark list.
- **Case-insensitive search** — more forgiving for users who don't remember exact casing.
- **Graceful fallbacks** — `readBookmarks()` returns `[]` instead of crashing on missing or corrupted files.
- **Only built-in Node.js modules** — no extra libraries beyond the MCP SDK.
