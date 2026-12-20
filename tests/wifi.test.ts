import { describe, expect, it } from "vitest";
import { parseWifiContext, wifiContext, wifiExpiry, wifiLevelForRole } from "@/lib/wifi";

describe("wifi", () => {
  it("only staff get a level", () => {
    expect(wifiLevelForRole("ADMIN")).toBe("admin");
    expect(wifiLevelForRole("EMPLOYEE")).toBe("employee");
    expect(wifiLevelForRole("CLIENT")).toBeNull();
  });
  it("employees get 90 days, admins a year", () => {
    const t = new Date("2026-01-01T00:00:00Z");
    expect(wifiExpiry("employee", t).toISOString()).toBe("2026-04-01T00:00:00.000Z");
    expect(wifiExpiry("admin", t).toISOString()).toBe("2027-01-01T00:00:00.000Z");
  });
  it("keeps router parameters small and plain", () => {
    expect(wifiContext({ mac: "aa:bb", "bad key!": "x", list: ["1", "2"], none: undefined })).toEqual({ mac: "aa:bb", list: "1" });
    expect(parseWifiContext('{"mac":"aa"}')).toEqual({ mac: "aa" });
    expect(parseWifiContext("not json")).toEqual({});
    expect(parseWifiContext("[1]")).toEqual({});
  });
});
