import { codegenNativeComponent, type ViewProps } from "react-native"
import type {
  Float,
  Int32,
  WithDefault,
} from "react-native/Libraries/Types/CodegenTypes"

export interface TransitionViewProps extends ViewProps {
  /** Milliseconds an `opacity` change takes; 0 (the default) changes it at once. */
  opacityDuration?: Float
  /** The opacity's cubic Bézier; linear without one. */
  opacityEasing?: ReadonlyArray<Float>
  /** Milliseconds a `transform` change takes; 0 (the default) changes it at once. */
  transformDuration?: Float
  transformEasing?: ReadonlyArray<Float>
  /**
   * Milliseconds an `opacity` or `transform` change waits before it runs, holding what showed, as CSS
   * `transition-delay`: one commit can start a whole timeline, which then keeps its beats whatever the app is doing.
   */
  transitionDelay?: Float
  /** After a key press this view's changes are immediate: for menus, tabs and dialogs. */
  keyboardInstant?: WithDefault<boolean, false>
  /** Milliseconds a change of the view's frame (size and place) takes; 0 (the default) changes it at once. */
  layoutDuration?: Float
  layoutEasing?: ReadonlyArray<Float>
  /** Milliseconds a `backgroundColor` change takes; 0 (the default) changes it at once. */
  colorDuration?: Float
  colorEasing?: ReadonlyArray<Float>
  /**
   * A repeating keyframe animation of the view's vertical translation, in points, as a CSS animation with
   * `iterations: Infinity` and `fill: backwards` (the loader's sweep): one value per key time. Use it on a view with no
   * `transform` of its own. It restarts when any loop prop changes.
   */
  loopTranslateY?: ReadonlyArray<Float>
  /** The same for the view's vertical scale about its centre (the player's pulse), in place of `loopTranslateY`. */
  loopScaleY?: ReadonlyArray<Float>
  /** The same for its opacity, beside either. */
  loopOpacity?: ReadonlyArray<Float>
  /** Where each loop value falls, 0 to 1 of the cycle, in order. */
  loopKeyTimes?: ReadonlyArray<Float>
  /** Each leg's cubic Bézier; linear without one. */
  loopEasing?: ReadonlyArray<Float>
  /** Milliseconds a cycle takes; 0 (the default) runs no loop. */
  loopDuration?: Float
  /** Milliseconds before the first cycle, holding the first value. */
  loopDelay?: Float
  /**
   * The opacity the view's first appearance starts from, as CSS `@starting-style`: when the view joins a window its
   * opacity transitions from this to its own on the opacity timing. Negative (the default) starts at its own.
   */
  startingOpacity?: WithDefault<Float, -1.0>
  /** The scale (about `transformOrigin`) its first appearance starts from, on the transform timing; 1 (the default) is none. */
  startingScale?: WithDefault<Float, 1.0>
  /**
   * The view's part in content coming in, drawn on the view's own layers:
   * 1, the content a skeleton hands over to; 2, the skeleton's departing copy; 3, content no skeleton stood in for;
   * 0 (the default), none.
   *
   * The content and the copy sharing a `revealPair` take their parts in one commit (the content joining the window, the
   * copy turning its part on); then each piece of either on screen (a line of text, a control, a leaf such as a bone,
   * an image or an icon) fades, linear, at its row's turn of the stagger, on the opacity duration: the copy's bones
   * out, the content's pieces in. What the copy drew exactly where the content draws it holds still; the same words in
   * a new place travel there on the transform easing. With no arriving piece on screen or more than `revealMaxPieces`,
   * the two fade whole at once.
   *
   * An arrival fades in whole when it joins the window, after `revealDelay` and its row's turn. Nothing mounts for any
   * of it and nothing runs per frame: Core Animation runs one animation per piece, once. Focus moving into something
   * that is fading in shows it at once.
   */
  revealPieces?: Int32
  /** Milliseconds an arrival waits before its row's turn, held transparent. */
  revealDelay?: Float
  /**
   * The top-down stagger: a piece waits
   * `round(clamp(top / height, 0, 1) × staggerSteps) × staggerStep` milliseconds, where `top` is where its row stands
   * in the window's content and `height` the content's height. 0 (the default) adds no wait.
   */
  staggerStep?: Float
  staggerSteps?: Float
  /** Past this many arriving pieces on screen the hand-over fades whole (`REVEAL_MAX_PIECES`). */
  revealMaxPieces?: Int32
  /** Pairs a hand-over's content with its departing copy: the two share it, and no other hand-over does. */
  revealPair?: string
}

/**
 * `VegaTransitionView` (`transition/VegaTransitionComponentView.mm`): a view whose `opacity`, `transform`, frame and
 * `backgroundColor` changes run as Core Animation transitions, as CSS transitions on those properties do on web. The
 * window server animates them, so a transition costs the one commit that changed the value and no per-frame work,
 * unlike a React Native animation, which steps every frame and commits again when it lands, or a JS-driven one (any
 * layout property, such as width), which commits and lays out the page every frame. A view mounts at its values; only
 * later changes transition.
 */
export default codegenNativeComponent<TransitionViewProps>("VegaTransitionView")
