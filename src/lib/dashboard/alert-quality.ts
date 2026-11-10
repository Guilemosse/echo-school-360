import {
  dashboardAlertsMock,
  type DashboardAlert,
} from "./alerts-data.ts";
import { getAlertEvidence } from "./alert-evidence.ts";

export type AlertEvidenceQualityResult = {
  id: string;
  title: string;
  passed: boolean;
  checks: {
    identity: boolean;
    descriptionEvidence: boolean;
    sourceDisclosure: boolean;
    limitationDisclosure: boolean;
  };
};

export type AlertEvidenceQualityReport = {
  evaluated: number;
  passed: boolean;
  results: AlertEvidenceQualityResult[];
};

export function evaluateAlertEvidenceQuality(
  alerts: DashboardAlert[] = dashboardAlertsMock
): AlertEvidenceQualityReport {
  const results = alerts.map((alert) => {
    const detail = getAlertEvidence(alert);
    const indicatorEvidence = detail.evidences.find(
      (item) => item.kind === "indicator"
    );
    const descriptionEvidence = detail.evidences.find(
      (item) => item.kind === "description"
    );
    const checks = {
      identity:
        detail.id === alert.id &&
        detail.title === alert.title &&
        detail.area === alert.area &&
        detail.priority === alert.priority,
      descriptionEvidence:
        indicatorEvidence?.value === alert.indicator &&
        descriptionEvidence?.value === alert.description &&
        Boolean(alert.indicator.trim()) &&
        Boolean(alert.description.trim()),
      sourceDisclosure:
        detail.source.includes("src/lib/dashboard/alerts-data.ts"),
      limitationDisclosure:
        detail.limitations.includes("demonstrativos") &&
        detail.limitations.includes("decisão humana"),
    };

    return {
      id: alert.id,
      title: alert.title,
      passed: Object.values(checks).every(Boolean),
      checks,
    };
  });

  return {
    evaluated: results.length,
    passed:
      results.length > 0 &&
      results.every((result) => result.passed),
    results,
  };
}
