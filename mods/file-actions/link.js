import { openOverlay } from "herdr";

export async function handleLink({ link, source }) {
  if (link.kind !== "file") return "pass";
  openOverlay({
    mod: "file-actions", kind: "popup", width: 370, height: 346,
    props: { link, source }
  });
  return "handled";
}
