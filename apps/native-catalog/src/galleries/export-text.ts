import { NativeModules, Platform, Share } from "react-native"

export async function exportText(contents: string, filename: string) {
  if (Platform.OS === "macos") {
    await NativeModules.VegaCatalogExport.saveText(contents, filename)
  } else {
    await Share.share(
      { message: contents, title: filename },
      { subject: filename }
    )
  }
}
