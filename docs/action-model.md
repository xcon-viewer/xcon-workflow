# Action Model

The normalized public model is:

```json
{
  "type": "workflow",
  "name": "Workflow name",
  "actions": [
    {
      "id": "loadHome",
      "type": "callApi",
      "label": "",
      "props": {
        "method": "GET",
        "url": "/api/home"
      },
      "actions": [],
      "success": [],
      "failure": [],
      "after": []
    }
  ]
}
```

## Public Categories

| Category | Examples | Public behavior |
|---|---|---|
| documentation | `note` | annotation node only |
| control | `batch`, `condition`, `select`, `loop`, `try` | graph and dry-run only |
| expression | `chain`, `formula` | graph and dry-run only |
| data | `saveData`, `setObjectValues`, `setNewData` | symbolic mutation |
| navigation | `activity`, `goBack`, `makeRoot` | symbolic navigation |
| feedback | `log`, `toast`, `alert` | symbolic UI feedback |
| IO | `callApi`, `command`, `shell` | symbolic host IO |
| unsafe | `script`, `custom`, file actions | validation error |

## Documentation Notes

Use `note` for agenda steps, review comments, or human-readable milestones that should appear in diagrams without implying execution.

```xcon-workflow
workflow "Sunday Service Flow"
  prep: note "Prepare slides and bulletin"
  worship: note "Opening worship"
    after prep
```

## Recommended Public Shape

Use explicit, named actions:

```json
{
  "type": "workflow",
  "name": "Save and open detail",
  "actions": [
    {
      "id": "saveSelected",
      "type": "saveData",
      "target": "global",
      "key": "selectedProductId",
      "data": "= item.id"
    },
    {
      "id": "openDetail",
      "type": "activity",
      "xcon": "screens/product-detail.xconj",
      "after": ["saveSelected"]
    }
  ]
}
```
