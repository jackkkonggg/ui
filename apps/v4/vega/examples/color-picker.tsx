"use client";

import {
  ColorPicker,
  ColorPickerArea,
  ColorPickerAreaThumb,
  ColorPickerInput,
  ColorPickerSlider,
  ColorPickerSliderThumb,
  ColorPickerSwatch,
  ColorPickerSwatches,
  ColorPickerSwatchItem,
} from "../ui/color-picker";

const subtitleColors = ["#ffffff", "#fff35c", "#5cf2ff", "#7dff7a", "#ff8ad8", "#ffb35c", "#c9c9c9", "#000000"];

export default function ColorPickerDemo() {
  return (
    <ColorPicker aria-label="Subtitle colour" space="hsv" defaultValue="#fff35c">
      <ColorPickerArea>
        <ColorPickerAreaThumb />
      </ColorPickerArea>
      <ColorPickerSlider channel="hue">
        <ColorPickerSliderThumb />
      </ColorPickerSlider>
      <ColorPickerSwatches aria-label="Subtitle presets">
        {subtitleColors.map((color) => (
          <ColorPickerSwatchItem key={color} value={color} />
        ))}
      </ColorPickerSwatches>
      <div>
        <ColorPickerSwatch />
        <ColorPickerInput aria-label="Hex colour" />
      </div>
    </ColorPicker>
  );
}
