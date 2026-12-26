import type { InstanceTypeId } from "@/config/cloudRates";

export type AppCategory =
  | "education"
  | "food-delivery"
  | "ecommerce"
  | "social"
  | "saas-tool"
  | "other";

export type WorkloadType =
  | "web-app"
  | "off-the-shelf"
  | "compute-intensive"
  | "shared-consortium"
  | "burst-api";

export type ServiceModel = "IaaS" | "PaaS" | "SaaS";
export type DeploymentModel = "Public" | "Private" | "Hybrid" | "Community";

export interface WorkloadInput {
  name: string;
  description: string;
  users: number;
  category: AppCategory;
  workloadType: WorkloadType;
  storageGb: number;
  transferGb: number;
  requiresOsControl: boolean;
  mustStayOnCampus: boolean;
  hourlyRps: number[]; // length 24
}

export interface SimulationConfig {
  instanceType: InstanceTypeId;
  targetUtilization: number; // 0.3 to 0.95
  minInstances: number; // 1 to 10
  scaleUpDelayHours: number; // 0 to 3
}

export interface TriggeredRule {
  id: string;
  category: "service" | "deployment";
  target: ServiceModel | DeploymentModel;
  points: number;
  expression: string;
  reason: string;
}

export interface Recommendation {
  serviceModel: ServiceModel;
  deploymentModel: DeploymentModel;
  summary: string;
  serviceScores: Record<ServiceModel, number>;
  deploymentScores: Record<DeploymentModel, number>;
  triggeredRules: TriggeredRule[];
  reasoning: string[];
  advantages: string[];
  tradeOffs: string[];
  alternatives: { label: string; note: string }[];
}

export interface HourlySimulationRow {
  hour: number;
  label: string;
  rps: number;
  required: number;
  serving: number;
  booting: number;
  fixed: number;
  cost: number;
  fixedCost: number;
  breach: boolean;
  deficit: number;
  status: "STEADY" | "SLA BREACH" | "SCALE UP" | "SCALE DOWN";
}

export interface ElasticityResult {
  config: SimulationConfig;
  effectiveCap: number;
  peakRps: number;
  avgRps: number;
  peakToAvgRatio: number;
  fixedInstances: number;
  maxServingInstances: number;
  fixedMonthly: number;
  elasticMonthly: number;
  elasticitySavings: number;
  savingsPct: number;
  fixedWaste: number;
  slaBreachHours: number[];
  rows: HourlySimulationRow[];
}

export type CostModelId =
  | "on-demand-iaas"
  | "reserved-iaas"
  | "paas"
  | "saas"
  | "on-prem";

export interface CostModelBreakdown {
  id: CostModelId;
  name: string;
  shortName: string;
  sizing: string;
  compute: number;
  storage: number;
  transfer: number;
  total: number;
  deltaVsBest: number;
  isCheapest: boolean;
  assumptions: string[];
}

export interface IaasTierEvaluation {
  tierId: InstanceTypeId;
  label: string;
  peakInstances: number;
  onDemandMonthly: number;
  reservedMonthly: number;
  breachHours: number;
  isCheapestOnDemand: boolean;
  isCheapestReserved: boolean;
}

export interface BreakEvenPoint {
  month: number;
  onPrem: number;
  onDemand: number;
  reserved: number;
  paas: number;
  saas: number;
}

export interface BreakEvenAnalysis {
  points: BreakEvenPoint[];
  onPremCapexTotal: number;
  onPremServers: number;
  breakEvenMonths: {
    onDemand: number | null;
    reserved: number | null;
    paas: number | null;
    saas: number | null;
  };
}

export interface MixedHourPoint {
  hour: string;
  reserved: number;
  onDemand: number;
  rps: number;
}

export interface MixedOptimization {
  tierId: InstanceTypeId;
  tierLabel: string;
  reservedCount: number;
  maxBurstCount: number;
  reservedMonthly: number;
  onDemandBurstMonthly: number;
  computeMonthly: number;
  totalMonthly: number;
  savingsVsPureOd: number;
  savingsVsPureReserved: number;
  hourly: MixedHourPoint[];
}

export interface AnalysisResult {
  workload: WorkloadInput;
  peakRps: number;
  avgRps: number;
  peakToAvgRatio: number;
  storageCost: number;
  transferCost: number;
  recommendation: Recommendation;
  models: CostModelBreakdown[];
  cheapestModel: CostModelBreakdown;
  highestModel: CostModelBreakdown;
  iaasTiers: IaasTierEvaluation[];
  elasticity: ElasticityResult;
  breakEven: BreakEvenAnalysis;
  mixed: MixedOptimization;
  bestIaasTier: InstanceTypeId;
  bestReservedTier: InstanceTypeId;
}

export interface SavedScenario {
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
  workload: WorkloadInput;
  analysis: AnalysisResult;
}

export interface RuleDefinition {
  id: string;
  category: "service" | "deployment";
  target: ServiceModel | DeploymentModel;
  points: number;
  condition: string;
  explanation: string;
  override?: boolean;
}
