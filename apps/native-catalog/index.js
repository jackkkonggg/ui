import React from "react"
import { AppRegistry } from "react-native"

import Catalog from "./src/catalog"
import ContractHarness from "./src/contract-harness"

// The host passes `contractHarness` when launched with `--contract-harness`, for the keyboard contract tests.
AppRegistry.registerComponent(
  "VegaNativeCatalog",
  () => (props) =>
    React.createElement(props.contractHarness ? ContractHarness : Catalog)
)
