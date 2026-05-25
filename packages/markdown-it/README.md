# @xcon-workflow/markdown-it

Markdown-it plugin for rendering safe, public XCON Workflow fences.

Supported fences:

- `xcon-workflow`
- `workflow`
- `xcon-node`
- `xcon-action`

The plugin parses workflow SKETCH or JSON, validates it, and renders a static diagram plus diagnostics. It never executes the workflow.
