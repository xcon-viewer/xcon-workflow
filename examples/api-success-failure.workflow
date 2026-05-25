workflow "Load home feed"
  loadHome: callApi GET "/api/home"
    parameter {"limit":20}
    success
      bindProducts: setNewData
        target "self.productList"
        data "= record.responseData.products"
      showReady: toast "Home feed loaded"
    failure
      showError: toast "Could not load home feed"
