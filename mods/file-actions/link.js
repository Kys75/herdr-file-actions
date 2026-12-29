import { openOverlay } from "herdr";
import { linkCommand } from "./source.js";

export function handleLink(request) {
  return linkCommand(openOverlay,request);
}
