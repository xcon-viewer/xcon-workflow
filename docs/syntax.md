# Workflow SKETCH Syntax

Workflow SKETCH is indentation-based.

```xcon-workflow
workflow "Product detail click"
  saveSelected: saveData
    target "global"
    key "selectedProductId"
    data "= item.id"
  openDetail: activity "screens/product-detail.xconj"
    after saveSelected
```

## Root

Every workflow starts with:

```text
workflow "Name"
```

## Action Lines

Named actions:

```text
id: type "optional inline value"
```

Anonymous actions:

```text
type "optional inline value"
```

Named actions are recommended because diagrams, dependencies, and traces become easier to read.

## Properties

Properties are nested under an action:

```text
request: callApi GET "/api/products"
  header {"Authorization":"Bearer token"}
  parameter {"limit":20}
```

## Branches

Branch blocks are nested under an action:

```text
load: callApi GET "/api/home"
  success
    updateList: setNewData
      target "self.productList"
      data "= record.responseData.products"
  failure
    showError: toast "Could not load products"
```

## Dependencies

Use `after` to draw explicit dependency edges:

```text
publish: command "npm publish"
  after build
```

## Execution Boundary

The public package does not execute actions. `command`, `shell`, `callApi`, `activity`, `saveData`, and UI mutation actions are diagrammed and traced symbolically.
