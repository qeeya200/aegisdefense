import account from "./cn/account";
import dashboard from "./cn/dashboard";
import history from "./cn/history";
import judges from "./cn/judges";
import onboarding from "./cn/onboarding";
import report from "./cn/report";
import shared from "./cn/shared";
import studio from "./cn/studio";
import upload from "./cn/upload";
import voice from "./cn/voice";
import type { Dictionary } from "./types";

const cn: Dictionary = {
  ...shared,
  ...account,
  ...judges,
  dashboard,
  upload,
  studio,
  report,
  history,
  voice,
  onboarding,
};

export default cn;
