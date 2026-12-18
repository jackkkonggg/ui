const path = require("node:path")
const { realpathSync } = require("node:fs")
const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config")

const platform = process.env.VEGA_NATIVE_PLATFORM
const renderer = platform === "macos" ? "react-native-macos" : "react-native"
const appModules = path.join(__dirname, "node_modules")
const entry = path.join(__dirname, "index.js")

module.exports = mergeConfig(getDefaultConfig(__dirname), {
  maxWorkers: 2,
  watchFolders: [
    path.resolve(__dirname, "../v4/public/r/vega"),
    path.resolve(__dirname, "../../node_modules"),
    realpathSync(path.join(appModules, "@jackkkonggg/vega-native")),
    realpathSync(path.join(appModules, "@jackkkonggg/vega-tokens")),
    realpathSync(path.join(appModules, "@jackkkonggg/vega-ui")),
  ],
  serializer: {
    getModulesRunBeforeMainModule: () => [
      realpathSync(
        path.join(appModules, renderer, "Libraries/Core/InitializeCore.js")
      ),
    ],
  },
  resolver: {
    platforms: ["ios", "macos", "native"],
    nodeModulesPaths: [appModules],
    blockList: [
      /[/\\]apps[/\\]native-catalog[/\\](?:out|(?:ios|macos)[/\\](?:Pods|build))[/\\]/,
    ],
    resolveRequest(context, name, targetPlatform) {
      const library = name.replace(/^react-native(?=\/|$)/, renderer)
      if (/^(?:react|react-native|react-native-macos)(?:\/|$)/.test(library)) {
        return context.resolveRequest(
          { ...context, originModulePath: entry },
          library,
          targetPlatform
        )
      }
      return context.resolveRequest(context, name, targetPlatform)
    },
  },
})
