// ============================================================
// Bookmark MCP Server
// A simple MCP server that lets Claude save, find, and list
// bookmarks stored in ~/bookmarks/bookmarks.json
// ============================================================

const fs = require("fs");
const path = require("path");
const os = require("os");

const { McpServer } = require("@modelcontextprotocol/sdk/server/mcp.js");
const { StdioServerTransport } = require("@modelcontextprotocol/sdk/server/stdio.js");
const { z } = require("zod");

// --- File paths ---
const BOOKMARKS_DIR = path.join(os.homedir(), "bookmarks");
const BOOKMARKS_FILE = path.join(BOOKMARKS_DIR, "bookmarks.json");

// ============================================================
// Helper functions
// ============================================================

/**
 * Makes sure the ~/bookmarks/ directory exists.
 * Creates it if it doesn't.
 */
function ensureDirectoryExists() {
  if (!fs.existsSync(BOOKMARKS_DIR)) {
    fs.mkdirSync(BOOKMARKS_DIR, { recursive: true });
  }
}

/**
 * Reads bookmarks from the JSON file.
 * Returns an empty array if the file doesn't exist or is invalid.
 */
function readBookmarks() {
  ensureDirectoryExists();

  if (!fs.existsSync(BOOKMARKS_FILE)) {
    return [];
  }

  try {
    const data = fs.readFileSync(BOOKMARKS_FILE, "utf-8");
    return JSON.parse(data);
  } catch {
    // If the file is corrupted or unreadable, start fresh
    return [];
  }
}

/**
 * Writes the bookmarks array to the JSON file.
 */
function writeBookmarks(bookmarks) {
  ensureDirectoryExists();
  fs.writeFileSync(BOOKMARKS_FILE, JSON.stringify(bookmarks, null, 2), "utf-8");
}

// ============================================================
// Create the MCP server
// ============================================================

const server = new McpServer({
  name: "bookmark-server",
  version: "1.0.0",
});

// --- Tool 1: save_bookmark ---
// Saves a new bookmark with a title and URL
server.tool(
  "save_bookmark",
  "Save a bookmark with a title and URL",
  {
    title: z.string().describe("The name of the bookmark"),
    url: z.string().describe("The URL to bookmark"),
  },
  async ({ title, url }) => {
    const bookmarks = readBookmarks();
    bookmarks.push({ title, url });
    writeBookmarks(bookmarks);

    return {
      content: [
        {
          type: "text",
          text: `Bookmark saved: "${title}" -> ${url}`,
        },
      ],
    };
  }
);

// --- Tool 2: get_bookmark ---
// Finds a bookmark by title (case-insensitive)
server.tool(
  "get_bookmark",
  "Find a bookmark by its title (case-insensitive)",
  {
    title: z.string().describe("The title of the bookmark to find"),
  },
  async ({ title }) => {
    const bookmarks = readBookmarks();
    const found = bookmarks.find(
      (b) => b.title.toLowerCase() === title.toLowerCase()
    );

    if (!found) {
      return {
        content: [
          {
            type: "text",
            text: `No bookmark found with title "${title}"`,
          },
        ],
      };
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(found, null, 2),
        },
      ],
    };
  }
);

// --- Tool 3: list_bookmarks ---
// Returns all saved bookmarks
server.tool(
  "list_bookmarks",
  "List all saved bookmarks",
  {},
  async () => {
    const bookmarks = readBookmarks();

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(bookmarks, null, 2),
        },
      ],
    };
  }
);

// ============================================================
// Start the server using stdio transport
// ============================================================

async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("Bookmark MCP server is running");
}

main().catch((error) => {
  console.error("Server failed to start:", error);
  process.exit(1);
});
