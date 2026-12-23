import TransitionView from "@jackkkonggg/vega-native/transition"
import { registerTransitionView } from "react-strict-dom"

// An app imports this once, before anything renders: from then on every strict-dom element with a CSS transition or a
// starting style is drawn by the Core Animation view, each property on its own timing. A registration after the first
// render would remount the elements already drawn.
registerTransitionView(TransitionView)
