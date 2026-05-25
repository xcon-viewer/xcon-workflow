workflow "Button navigation"
  rememberTab: saveData
    target "global"
    key "navigation.currentTab"
    data "catalog"
  openCatalog: activity "screens/catalog.xconj"
    after rememberTab

