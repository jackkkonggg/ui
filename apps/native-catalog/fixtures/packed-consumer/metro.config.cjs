const { getDefaultConfig, mergeConfig } = require("@react-native/metro-config")
const { isAbsolute, sep } = require("node:path")
const renderer =
  process.env.VEGA_NATIVE_PLATFORM === "macos"
    ? "react-native-macos"
    : "react-native"
module.exports = mergeConfig(getDefaultConfig(__dirname), {
  maxWorkers: 2,
  serializer: {
    getModulesRunBeforeMainModule: () => [
      require.resolve(renderer + "/Libraries/Core/InitializeCore.js"),
    ],
    processModuleFilter(module) {
      if (isAbsolute(module.path) && !module.path.startsWith(__dirname + sep)) {
        throw new Error(
          "Metro resolved a module outside the clean consumer: " + module.path
        )
      }
      return true
    },
  },
  resolver: {
    platforms: ["ios", "macos", "native"],
    resolveRequest(ctx, name, platform) {
      return ctx.resolveRequest(
        ctx,
        name.replace(/^react-native(?=\/|$)/, renderer),
        platform
      )
    },
  },
})
