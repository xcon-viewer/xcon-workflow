workflow "Package release dry-run"
  install: command "npm install"
  test: command "npm test"
    after install
  pack: command "npm pack --dry-run"
    after test
  publish: command "npm publish"
    after pack

