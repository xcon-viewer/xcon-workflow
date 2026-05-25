# XCON Workflow

XCON Workflow is a public, safe-by-default action workflow toolkit. It models XCON-style actions as structured workflow nodes, validates them, renders diagrams, and produces dry-run traces.

It does **not** execute shell commands, network calls, filesystem actions, browser APIs, or host application logic. Execution remains outside this package's public inspection scope.

## Why

XCON actions are useful not only as runtime behavior, but also as documentation:

- Button and screen navigation flows
- `onLoad`, `onClick`, `success`, and `failure` action graphs
- Server-side xNode workflow diagrams
- CI or batch job sketches that can be reviewed before execution
- Markdown and Figma-friendly block diagrams

## Packages

- `@xcon-workflow/core`: parser, normalizer, validator, graph builder, Mermaid/HTML renderer, dry-run trace
- `@xcon-workflow/markdown-it`: Markdown fence renderer for workflow diagrams

## SKETCH Example

```xcon-workflow
workflow "Product detail click"
  saveSelected: saveData
    target "global"
    key "selectedProductId"
    data "= item.id"
  openDetail: activity "screens/product-detail.xconj"
    after saveSelected
```

## JSON Example

```json
{
  "type": "batch",
  "mode": "queue",
  "actions": [
    {
      "type": "saveData",
      "target": "global",
      "key": "selectedProductId",
      "data": "= item.id"
    },
    {
      "type": "activity",
      "xcon": "screens/product-detail.xconj"
    }
  ]
}
```

## API

```js
import {
  parseWorkflowSketch,
  normalizeWorkflow,
  validateWorkflow,
  buildWorkflowGraph,
  workflowToMermaid,
  dryRunWorkflow
} from '@xcon-workflow/core';

const workflow = parseWorkflowSketch(source);
const diagnostics = validateWorkflow(workflow);
const graph = buildWorkflowGraph(workflow);
const mermaid = workflowToMermaid(workflow);
const trace = dryRunWorkflow(workflow);
```

## Security Boundary

The public package treats these as symbolic nodes:

- `callApi`, `command`, `shell`, `script`, `custom`
- file actions such as `saveFile` and `openFile`
- UI host actions such as `activity`, `goBack`, `setObjectValues`, `setNewData`

Use this project to inspect, lint, document, and visualize workflows. Do not treat it as a general automation runner.
