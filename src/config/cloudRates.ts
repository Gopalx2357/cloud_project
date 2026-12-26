export type InstanceTypeId = "vm-small" | "vm-medium" | "vm-large" | "paas";

export interface InstanceSpec {
  id: InstanceTypeId;
  label: string;
  shortLabel: string;
  serviceModel: "IaaS" | "PaaS";
  hourlyRate: number;
  rpsCapacity: number;
}

export const CLOUD_RATES = {
  providerName: "ABES Cloud",
  hoursPerMonth: 720, // 30 days * 24 hours
  daysPerMonth: 30,
  reservedDiscount: 0.4, // 40% discount
  storagePerGbMonth: 2, // ₹2 / GB-month
  transferPerGb: 5, // ₹5 / GB egress
  saasPerUserMonth: 150, // ₹150 / active user / month
  onPrem: {
    capexPerServer: 240000, // ₹2,40,000 upfront
    amortizationMonths: 36, // 3-year depreciation
    monthlyOpexPerServer: 3000, // power, cooling, maintenance
    rpsCapacityPerServer: 400,
  },
  defaults: {
    targetUtilization: 0.7,
    minInstances: 1,
    scaleUpDelayHours: 1,
  },
  instances: {
    "vm-small": {
      id: "vm-small",
      label: "IaaS VM Small",
      shortLabel: "VM Small",
      serviceModel: "IaaS",
      hourlyRate: 4,
      rpsCapacity: 100,
    },
    "vm-medium": {
      id: "vm-medium",
      label: "IaaS VM Medium",
      shortLabel: "VM Medium",
      serviceModel: "IaaS",
      hourlyRate: 8,
      rpsCapacity: 200,
    },
    "vm-large": {
      id: "vm-large",
      label: "IaaS VM Large",
      shortLabel: "VM Large",
      serviceModel: "IaaS",
      hourlyRate: 16,
      rpsCapacity: 400,
    },
    paas: {
      id: "paas",
      label: "PaaS App Instance",
      shortLabel: "PaaS App",
      serviceModel: "PaaS",
      hourlyRate: 6,
      rpsCapacity: 150,
    },
  } satisfies Record<InstanceTypeId, InstanceSpec>,
} as const;

export const IAAS_TIERS: InstanceTypeId[] = ["vm-small", "vm-medium", "vm-large"];
export const ALL_INSTANCE_TYPES: InstanceTypeId[] = [
  "vm-small",
  "vm-medium",
  "vm-large",
  "paas",
];
