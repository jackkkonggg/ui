# Vega docs and registry

This Next.js app serves the component documentation, charts, blocks, and working examples. See the [workspace README](../../README.md) for setup and CLI installation.

The editable registry lives in `registry/bases/ui-sdk/`. Run `pnpm registry:build` from the workspace root after editing the registry or style recipes. The docs render the resulting `styles/ui-sdk-vega/` sources. Consumers install the generated files under `public/r/vega/`.

## Production

`ui.jackkkonggg.xyz` runs on `prod-01` from the `vps-ops` inventory. The Compose project in `/opt/vega-ui` connects the web container to Cloudflare through the named tunnel `vega-design-web-prod`. The tunnel credential lives on the host at `/etc/vega-ui/tunnel.json`.

1. From the repository root, build the Linux image with a unique release tag.

   ```sh
   docker buildx build --platform linux/amd64 --load -f apps/v4/Dockerfile -t "vega-design-web:$release" .
   ```

2. Transfer the image with `docker save` and `docker load` over the verified `prod-01` SSH connection. Sync the two files from `apps/v4/deploy/` into `/opt/vega-ui/` when they change.
3. In `/opt/vega-ui/.env`, set `VEGA_UI_IMAGE` to the new tag. Keep the previous tag for rollback. Run `docker compose up -d --wait` from `/opt/vega-ui`.
4. Check the public homepage, `/docs/components/button`, `/api/search?query=button`, and `/r/vega/button.json`. To roll back, restore the previous image tag in `.env` and run the same Compose command.
