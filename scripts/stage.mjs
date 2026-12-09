import { cp, rename, rm } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const target = new URL("dist/", root);
const staging = new URL(".dist-staging/", root);
await rm(staging, { recursive: true, force: true });
await cp(new URL("apps/web/out/", root), staging, { recursive: true });
await rm(target, { recursive: true, force: true });
await rename(staging, target);
