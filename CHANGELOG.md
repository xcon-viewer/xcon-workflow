# Changelog

## 0.1.1

- Updated root and package READMEs with install, quickstart, and release-readiness check guidance.
- Added explicit release-readiness verification guidance for npm publish readiness:
  - public-term scan exclusions (`drafts`, `node_modules`, `.npm-cache`, `.git`, `dist-site`)
  - legacy sugar syntax guard for placeholder expression format
  - Korean text scan for public assets
- Validated deployment scripts and public checks:
  - `npm run check:alpha` succeeds
  - static site build command `npm run site:build` works
  - playground links and Mermaid coverage tests pass

## 0.1.0

- Initial public alpha scaffold.
- Added workflow action object model, SKETCH parser, validator, graph builder, Mermaid export, HTML rendering, dry-run traces, Markdown-it plugin, examples, and playground.
- Execution is intentionally not included. Shell, network, filesystem, DOM, and host runtime actions are represented symbolically only.
