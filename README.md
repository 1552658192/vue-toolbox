# Vue Toolbox

**English** | [简体中文](./README.zh-CN.md)

A pluggable, fully client-side toolbox for everyday tasks, built with Vue 3 + Vite. It ships with 19 utilities — JSON formatter, hash calculator, Excel merger, QR code generator, password generator and more — organised as a **Tool Store**: you install the tools you need onto your own workbench, and any tool can be shared with a link.

> The UI is currently Chinese-only.

## Highlights

- **Plugin-style tools.** Every tool is a self-contained folder under `src/tools/components/` and is discovered automatically at start-up — there is no central list to edit.
- **Tool Store + workbench.** Browse every tool in the store, install the ones you use, and your selection is remembered per browser.
- **Quick to get around.** Search with `Ctrl + K`, filter by category, and cycle four layouts with `Ctrl + L`.
- **Shareable.** Every tool has a stable URL: `/share/<tool-id>`.
- **Runs in the browser.** Files you open are processed locally and never leave your machine. The one exception is IP Lookup, which calls the public ip-api.com service.
- **Docker-ready.** A `Dockerfile` and a Compose file are included.

## Built-in tools

| Tool | What it does |
| --- | --- |
| Calculator | Four-operation calculator |
| Unit Converter | Length, weight, area, volume, temperature, time and more |
| JSON Formatter | Format, minify and validate JSON with syntax highlighting |
| Hash Calculator | MD5, SHA-1, SHA-256 and more for text and files, with checksum verification |
| Base64 Converter | Text ⇄ Base64, including Chinese and special characters |
| URL Encoder | URL and URL-component encode / decode |
| Regex Tester | Live regex testing with match highlighting and capture groups |
| Timestamp Converter | Unix timestamps (seconds / milliseconds) ⇄ date-time in several formats |
| UUID Generator | Generate UUIDs in batch and validate them |
| Password Generator | Random passwords with configurable character sets and a strength meter |
| QR Code Generator | Turn text, links and Wi-Fi credentials into QR codes, with styling and download |
| Color Converter | HEX / RGB / HSL conversion, colour picker and presets |
| Text Counter | Characters, words, sentences, paragraphs, frequency analysis and reading time |
| Text Diff | Compare two texts with added / removed lines highlighted |
| CSV Parser | Detect and repair CSV encodings (GB18030 and others) to fix Chinese mojibake |
| Excel Merger | Merge several Excel files with configurable column-matching rules |
| IP Lookup | Geolocation and ISP information for IPv4 / IPv6 addresses and domains |
| Bank Change Tracker | Parse hotel bank-information change records from Excel files |
| Cancellation Parser | Parse hotel cancellation-policy data from Excel files |

Only the Calculator is installed by default. Open the **Tool Store** (`/store`) to add more.

## Getting started

Requirements: Node.js 16 or later.

```bash
git clone https://github.com/1552658192/vue-toolbox.git
cd vue-toolbox
npm install
npm run dev
```

The dev server starts at http://localhost:3000.

### Production build

```bash
npm run build      # outputs to dist/
npm run preview    # serve the build locally
```

### Docker

```bash
docker compose up -d --build
```

The container listens on port 3000 but does not publish it. Uncomment the `ports` section in `docker-compose.yml` to expose it.

## Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| `Ctrl + K` | Focus the search box |
| `Ctrl + L` | Cycle through layouts (card, list, grid, detailed list) |
| `Esc` | Close the open tool or menu |

## Adding a tool

Create a folder under `src/tools/components/` with two files:

```
src/tools/components/hello-tool/
├── HelloTool.vue     # the UI
└── index.js          # exports the component and its toolConfig
```

`index.js`:

```js
import HelloTool from './HelloTool.vue'

export const toolConfig = {
  id: 'hello-tool',          // must be unique
  name: 'Hello Tool',
  description: 'What this tool does',
  category: 'development',    // how the tool is grouped in the store
  icon: '👋',                 // emoji shown on the card
  version: '1.0.0',
  author: 'Your name',
  tags: ['hello']
}

export default HelloTool
```

Restart the dev server and the tool shows up in the Tool Store.

## Project structure

```
src/
├── main.js                  # app bootstrap; registers every tool
├── router/                  # / (workbench), /store, /share/:toolId
├── views/                   # MyTools, ToolStore, SharedTool
├── components/              # ToolList, ToolView, SearchBar, LayoutSelector
├── composables/
│   └── useLayoutStore.js    # layout selection, persisted locally
├── stores/
│   └── userTools.js         # installed tools and usage counts
└── tools/
    ├── registry.js          # auto-discovery and the tool registry
    ├── store.js             # categories, search and store queries
    └── components/
        └── <tool>/          # one self-contained folder per tool
```

## Known limitations

- The UI is Chinese-only.
- IP Lookup uses the free ip-api.com endpoint, which is HTTP-only. Browsers block it when the app itself is served over HTTPS.
- Tool categories are not normalised: some tools use ids such as `development`, others Chinese labels such as `开发工具`, so the category filter can show overlapping groups.
- The router uses HTML5 history mode. Static hosting therefore needs an SPA fallback that rewrites unknown paths to `index.html`, otherwise direct links to `/store` and `/share/...` return 404.

## License

[MIT](./LICENSE) © XiaoMing Zheng
