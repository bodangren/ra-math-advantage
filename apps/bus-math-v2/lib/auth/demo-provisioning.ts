import { isDemoProvisioningEnabled } from "@math-platform/core-auth";
import { isDemoUsername } from "./demo-user";
export { isDemoProvisioningEnabled };

export function isBlockedDemoAccount(username: string) {
  return isDemoUsername(username) && !isDemoProvisioningEnabled();
}
