# @xcon-workflow/markdown-it

Markdown-it plugin for rendering safe, public XCON Workflow fences.

Supported fences:

- `xcon-workflow`
- `workflow`
- `xcon-node`
- `xcon-action`

The plugin parses workflow SKETCH or JSON, validates it, and renders a static diagram plus diagnostics. It never executes the workflow.

## Install

```bash
npm install @xcon-workflow/markdown-it
```

## Quick usage

```js
import MarkdownIt from 'markdown-it';
import xconWorkflowMarkdownIt from '@xcon-workflow/markdown-it';

const md = new MarkdownIt({ html: true }).use(xconWorkflowMarkdownIt);
const html = md.render(`
\`\`\`workflow
workflow "Product detail click"
  saveSelected: saveData
    target "global"
    key "selectedProductId"
    data "= item.id"
\`\`\`
`);
```
