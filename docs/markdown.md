# Markdown Integration

Use `@xcon-workflow/markdown-it` to render workflow fences.

```js
import MarkdownIt from 'markdown-it';
import xconWorkflowMarkdownIt from '@xcon-workflow/markdown-it';

const md = new MarkdownIt({ html: true }).use(xconWorkflowMarkdownIt);
const html = md.render(markdown);
```

Supported fences:

- `xcon-workflow`
- `workflow`
- `xcon-node`
- `xcon-action`

Example:

````markdown
```xcon-workflow
workflow "Deploy"
  test: command "npm test"
  build: command "npm run build"
    after test
  publish: command "npm publish"
    after build
```
````

