# Workflow Report

This report renders an XCON Workflow fence. It is safe: commands are shown as dry-run nodes and are not executed.

```xcon-workflow
workflow "Package release dry-run"
  install: command "npm install"
  test: command "npm test"
    after install
  pack: command "npm pack --dry-run"
    after test
  publish: command "npm publish"
    after pack
```

