# API

```js
import {
  parseWorkflow,
  parseWorkflowSketch,
  normalizeWorkflow,
  validateWorkflow,
  buildWorkflowGraph,
  workflowToMermaid,
  renderWorkflowHtml,
  dryRunWorkflow
} from '@xcon-workflow/core';
```

## parseWorkflow(input)

Accepts SKETCH text, JSON text, or a JavaScript object.

```js
const workflow = parseWorkflow(`
workflow "Open detail"
  saveSelected: saveData
    target "global"
    key "selectedProductId"
    data "= item.id"
  openDetail: activity "screens/product-detail.xconj"
`);
```

## validateWorkflow(workflow)

Returns diagnostics:

```js
const diagnostics = validateWorkflow(workflow);
```

## buildWorkflowGraph(workflow)

Returns graph nodes and edges for custom rendering.

## workflowToMermaid(workflow)

Returns Mermaid flowchart text.

## renderWorkflowHtml(workflow)

Returns small static HTML suitable for docs, playgrounds, and Markdown renderers.

## dryRunWorkflow(workflow)

Returns a trace without executing anything.
