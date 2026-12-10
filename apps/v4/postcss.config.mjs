import path from "node:path"

const config = {
  plugins: {
    [path.resolve("scripts/vega/postcss-recipes.cjs")]: {},
    "@tailwindcss/postcss": {},
  },
}
export default config
