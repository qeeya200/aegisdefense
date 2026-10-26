import dashboard from "./cn/dashboard";
import report from "./cn/report";
import shared from "./cn/shared";
import studio from "./cn/studio";
import upload from "./cn/upload";
import type { Dictionary } from "./types";

const cn: Dictionary = {
  ...shared,
  dashboard,
  upload,
  studio,
  report,
};

export default cn;
