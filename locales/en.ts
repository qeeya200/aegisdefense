import account from "./en/account";
import dashboard from "./en/dashboard";
import history from "./en/history";
import judges from "./en/judges";
import onboarding from "./en/onboarding";
import report from "./en/report";
import shared from "./en/shared";
import studio from "./en/studio";
import upload from "./en/upload";
import voice from "./en/voice";

const en = {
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

export default en;
