import AppKit

let bundle = URL(fileURLWithPath: CommandLine.arguments[1]).standardizedFileURL
let previous = NSRunningApplication.runningApplications(withBundleIdentifier: "design.vega.nativecatalog")
    .filter { $0.bundleURL?.standardizedFileURL == bundle }
for app in previous { app.terminate() }

let deadline = Date().addingTimeInterval(5)
while previous.contains(where: { !$0.isTerminated }) && Date() < deadline {
    RunLoop.current.run(until: Date().addingTimeInterval(0.05))
}
guard previous.allSatisfy({ $0.isTerminated }) else {
    fputs("Close the running Vega catalog and rerun the command.\n", stderr)
    exit(EXIT_FAILURE)
}
guard NSWorkspace.shared.open(bundle) else {
    fputs("Could not open \(bundle.path).\n", stderr)
    exit(EXIT_FAILURE)
}
