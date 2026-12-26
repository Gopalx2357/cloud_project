import {
  CLOUD_RATES,
  IAAS_TIERS,
  type InstanceTypeId,
} from "@/config/cloudRates";
import { formatHour, formatINR } from "./format";
import type {
  AnalysisResult,
  BreakEvenAnalysis,
  BreakEvenPoint,
  CostModelBreakdown,
  DeploymentModel,
  ElasticityResult,
  HourlySimulationRow,
  IaasTierEvaluation,
  MixedHourPoint,
  MixedOptimization,
  Recommendation,
  RuleDefinition,
  ServiceModel,
  SimulationConfig,
  TriggeredRule,
  WorkloadInput,
} from "./types";

export const RULE_CATALOG: RuleDefinition[] = [
  {
    id: "S1",
    category: "service",
    target: "IaaS",
    points: 100,
    condition: "requiresOsControl === true",
    explanation:
      "Hard override when workloads need root/OS-level access, custom kernels, drivers, or specialized daemons.",
    override: true,
  },
  {
    id: "S2",
    category: "service",
    target: "IaaS",
    points: 60,
    condition: 'workloadType === "compute-intensive"',
    explanation:
      "Dedicated VM sizing avoids noisy neighbors and maximizes price-performance for heavy batch or media compute.",
  },
  {
    id: "S3",
    category: "service",
    target: "IaaS",
    points: 30,
    condition: 'peakRps > 600 && workloadType !== "off-the-shelf"',
    explanation:
      "Very high peak throughput benefits from explicit VM fleet tuning, custom load balancers, and reserved capacity.",
  },
  {
    id: "S4",
    category: "service",
    target: "SaaS",
    points: 90,
    condition: 'workloadType === "off-the-shelf" && !requiresOsControl',
    explanation:
      "Standardized business software (CRM, mail, ticketing) delivers fastest ROI via turnkey per-seat subscriptions.",
  },
  {
    id: "S5",
    category: "service",
    target: "SaaS",
    points: 35,
    condition:
      'users <= 100 && workloadType === "off-the-shelf" && !requiresOsControl',
    explanation:
      "Small teams under 100 seats avoid DevOps overhead completely with managed per-user pricing.",
  },
  {
    id: "S6",
    category: "service",
    target: "PaaS",
    points: 85,
    condition:
      '(workloadType === "web-app" || workloadType === "burst-api") && !requiresOsControl',
    explanation:
      "Managed application runtimes handle patching, TLS, routing, and autoscaling without touching Linux VMs.",
  },
  {
    id: "S7",
    category: "service",
    target: "PaaS",
    points: 35,
    condition:
      'peakToAvgRatio >= 2.2 && !requiresOsControl && workloadType !== "off-the-shelf"',
    explanation:
      "Spiky traffic patterns (peak/avg ≥ 2.2×) benefit from rapid platform-managed horizontal scaling.",
  },
  {
    id: "S8",
    category: "service",
    target: "PaaS",
    points: 70,
    condition: 'workloadType === "shared-consortium" && !requiresOsControl',
    explanation:
      "Multi-organization consortium platforms move faster on standardized PaaS containers and managed databases.",
  },
  {
    id: "D1",
    category: "deployment",
    target: "Private",
    points: 95,
    condition: "mustStayOnCampus && peakToAvgRatio < 2.2",
    explanation:
      "Strict data residency combined with predictable load makes dedicated on-campus Private Cloud optimal.",
  },
  {
    id: "D2",
    category: "deployment",
    target: "Hybrid",
    points: 100,
    condition: "mustStayOnCampus && peakToAvgRatio >= 2.2",
    explanation:
      "Sensitive records remain on campus while peak bursts spill elastically onto public compute nodes.",
  },
  {
    id: "D3",
    category: "deployment",
    target: "Community",
    points: 90,
    condition: 'workloadType === "shared-consortium" && !mustStayOnCampus',
    explanation:
      "Peer institutions sharing compliance mandates pool infrastructure cost via a Community Cloud.",
  },
  {
    id: "D4",
    category: "deployment",
    target: "Public",
    points: 85,
    condition: '!mustStayOnCampus && workloadType !== "shared-consortium"',
    explanation:
      "No campus residency lock-in allows full elasticity, pay-per-hour billing, and zero upfront CapEx.",
  },
];

export function computeTrafficStats(hourlyRps: number[]) {
  const safe = Array.from({ length: 24 }, (_, i) =>
    Math.max(0, Number(hourlyRps[i] ?? 0) || 0)
  );
  const peakRps = Math.max(...safe, 0);
  const sum = safe.reduce((acc, v) => acc + v, 0);
  const avgRps = Math.round(sum / 24);
  const peakToAvgRatio = avgRps > 0 ? peakRps / avgRps : 1;
  return { hourlyRps: safe, peakRps, avgRps, peakToAvgRatio };
}

export function simulateElasticity(
  hourlyRps: number[],
  config: SimulationConfig
): ElasticityResult {
  const spec = CLOUD_RATES.instances[config.instanceType];
  const { hourlyRps: safeRps, peakRps, avgRps, peakToAvgRatio } =
    computeTrafficStats(hourlyRps);

  const clampedUtil = Math.min(0.95, Math.max(0.3, config.targetUtilization));
  const minInst = Math.max(1, Math.round(config.minInstances));
  const delay = Math.max(0, Math.round(config.scaleUpDelayHours));

  const effectiveCap = Math.max(1, Math.round(spec.rpsCapacity * clampedUtil));
  const required = safeRps.map((rps) =>
    Math.max(minInst, Math.ceil(rps / effectiveCap))
  );
  const fixedInstances = Math.max(minInst, Math.ceil(peakRps / effectiveCap));

  // Scale-up delay simulation with boot queue.
  // Start steady at hour 0 using min(required[0], fixed) so midnight doesn't start falsely breached.
  let serving = required[0];
  let pending: { readyAt: number; count: number }[] = [];
  const rows: HourlySimulationRow[] = [];
  const slaBreachHours: number[] = [];

  for (let h = 0; h < 24; h++) {
    // Activate instances scheduled to finish booting by hour h
    const readyNow = pending
      .filter((p) => p.readyAt <= h)
      .reduce((acc, p) => acc + p.count, 0);
    pending = pending.filter((p) => p.readyAt > h);
    serving += readyNow;

    const req = required[h];
    const prevServing = serving;
    let status: HourlySimulationRow["status"] = "STEADY";

    if (req > serving) {
      const pendingCount = pending.reduce((acc, p) => acc + p.count, 0);
      const totalCommitted = serving + pendingCount;
      if (delay === 0) {
        serving = req;
        pending = [];
        status = "SCALE UP";
      } else if (req > totalCommitted) {
        pending.push({ readyAt: h + delay, count: req - totalCommitted });
        status = "SCALE UP";
      } else {
        status = "SCALE UP";
      }
    } else if (req < serving) {
      // Scale down immediately; cancel excess pending boots
      serving = req;
      pending = [];
      status = "SCALE DOWN";
    } else if (pending.length > 0) {
      pending = [];
    }

    const booting = pending.reduce((acc, p) => acc + p.count, 0);
    const breach = serving < req;
    const deficit = Math.max(0, req - serving);
    if (breach) {
      slaBreachHours.push(h);
      status = "SLA BREACH";
    } else if (readyNow > 0 && status === "STEADY" && serving > prevServing) {
      status = "SCALE UP";
    }

    const cost = serving * spec.hourlyRate;
    const fixedCost = fixedInstances * spec.hourlyRate;

    rows.push({
      hour: h,
      label: formatHour(h),
      rps: safeRps[h],
      required: req,
      serving,
      booting,
      fixed: fixedInstances,
      cost,
      fixedCost,
      breach,
      deficit,
      status,
    });
  }

  const dailyElasticCost = rows.reduce((acc, r) => acc + r.cost, 0);
  const elasticMonthly = dailyElasticCost * CLOUD_RATES.daysPerMonth;
  const fixedMonthly =
    fixedInstances * spec.hourlyRate * CLOUD_RATES.hoursPerMonth;
  const elasticitySavings = Math.max(0, fixedMonthly - elasticMonthly);
  const savingsPct =
    fixedMonthly > 0 ? (elasticitySavings / fixedMonthly) * 100 : 0;
  const fixedWaste =
    rows.reduce(
      (acc, r) => acc + Math.max(0, fixedInstances - r.required) * spec.hourlyRate,
      0
    ) * CLOUD_RATES.daysPerMonth;
  const maxServingInstances = Math.max(...rows.map((r) => r.serving), minInst);

  return {
    config: {
      instanceType: config.instanceType,
      targetUtilization: clampedUtil,
      minInstances: minInst,
      scaleUpDelayHours: delay,
    },
    effectiveCap,
    peakRps,
    avgRps,
    peakToAvgRatio,
    fixedInstances,
    maxServingInstances,
    fixedMonthly,
    elasticMonthly,
    elasticitySavings,
    savingsPct,
    fixedWaste,
    slaBreachHours,
    rows,
  };
}

export function evaluateRecommendation(
  workload: WorkloadInput,
  peakRps: number,
  peakToAvgRatio: number
): Recommendation {
  const serviceScores: Record<ServiceModel, number> = {
    IaaS: 0,
    PaaS: 0,
    SaaS: 0,
  };
  const deploymentScores: Record<DeploymentModel, number> = {
    Public: 0,
    Private: 0,
    Hybrid: 0,
    Community: 0,
  };
  const triggeredRules: TriggeredRule[] = [];

  const pushRule = (
    id: string,
    category: "service" | "deployment",
    target: ServiceModel | DeploymentModel,
    points: number,
    expression: string,
    reason: string
  ) => {
    triggeredRules.push({ id, category, target, points, expression, reason });
    if (category === "service") {
      serviceScores[target as ServiceModel] += points;
    } else {
      deploymentScores[target as DeploymentModel] += points;
    }
  };

  // Service Model Rules S1-S8
  if (workload.requiresOsControl) {
    pushRule(
      "S1",
      "service",
      "IaaS",
      100,
      "requiresOsControl === true",
      "Full OS/root control requested, triggering the hard IaaS override."
    );
  }
  if (workload.workloadType === "compute-intensive") {
    pushRule(
      "S2",
      "service",
      "IaaS",
      60,
      'workloadType === "compute-intensive"',
      "Compute-intensive jobs perform best on tunable virtual machines."
    );
  }
  if (peakRps > 600 && workload.workloadType !== "off-the-shelf") {
    pushRule(
      "S3",
      "service",
      "IaaS",
      30,
      'peakRps > 600 && workloadType !== "off-the-shelf"',
      `Peak traffic (${peakRps} RPS) exceeds 600 RPS, rewarding dedicated VM fleet control.`
    );
  }
  if (
    workload.workloadType === "off-the-shelf" &&
    !workload.requiresOsControl
  ) {
    pushRule(
      "S4",
      "service",
      "SaaS",
      90,
      'workloadType === "off-the-shelf" && !requiresOsControl',
      "Off-the-shelf application needs no OS access — SaaS eliminates engineering upkeep."
    );
  }
  if (
    workload.users <= 100 &&
    workload.workloadType === "off-the-shelf" &&
    !workload.requiresOsControl
  ) {
    pushRule(
      "S5",
      "service",
      "SaaS",
      35,
      'users <= 100 && workloadType === "off-the-shelf"',
      `Small active user count (${workload.users} seats) keeps per-seat SaaS cost attractive.`
    );
  }
  if (
    (workload.workloadType === "web-app" ||
      workload.workloadType === "burst-api") &&
    !workload.requiresOsControl
  ) {
    pushRule(
      "S6",
      "service",
      "PaaS",
      85,
      'workloadType === "web-app | burst-api" && !requiresOsControl',
      "Managed PaaS runtime removes VM patching and accelerates deployments."
    );
  }
  if (
    peakToAvgRatio >= 2.2 &&
    !workload.requiresOsControl &&
    workload.workloadType !== "off-the-shelf"
  ) {
    pushRule(
      "S7",
      "service",
      "PaaS",
      35,
      "peakToAvgRatio >= 2.2 && !requiresOsControl",
      `High peak-to-average ratio (${peakToAvgRatio.toFixed(1)}×) benefits from built-in autoscaling.`
    );
  }
  if (
    workload.workloadType === "shared-consortium" &&
    !workload.requiresOsControl
  ) {
    pushRule(
      "S8",
      "service",
      "PaaS",
      70,
      'workloadType === "shared-consortium" && !requiresOsControl',
      "Shared multi-institution workloads standardize cleanly on managed PaaS."
    );
  }

  // Deployment Model Rules D1-D4
  if (workload.mustStayOnCampus && peakToAvgRatio < 2.2) {
    pushRule(
      "D1",
      "deployment",
      "Private",
      95,
      "mustStayOnCampus && peakToAvgRatio < 2.2",
      "Data residency requirement with steady load fits a dedicated Private Cloud."
    );
  }
  if (workload.mustStayOnCampus && peakToAvgRatio >= 2.2) {
    pushRule(
      "D2",
      "deployment",
      "Hybrid",
      100,
      "mustStayOnCampus && peakToAvgRatio >= 2.2",
      `Sensitive data stays on campus while ${peakToAvgRatio.toFixed(1)}× bursts overflow to cloud.`
    );
  }
  if (
    workload.workloadType === "shared-consortium" &&
    !workload.mustStayOnCampus
  ) {
    pushRule(
      "D3",
      "deployment",
      "Community",
      90,
      'workloadType === "shared-consortium" && !mustStayOnCampus',
      "Multiple partner organizations can share governance and costs in a Community Cloud."
    );
  }
  if (
    !workload.mustStayOnCampus &&
    workload.workloadType !== "shared-consortium"
  ) {
    pushRule(
      "D4",
      "deployment",
      "Public",
      85,
      '!mustStayOnCampus && workloadType !== "shared-consortium"',
      "Flexible residency allows maximum elasticity and pay-per-use savings in Public Cloud."
    );
  }

  // Resolve winners
  let serviceModel: ServiceModel = "PaaS";
  if (workload.requiresOsControl) {
    serviceModel = "IaaS";
  } else {
    const entries = Object.entries(serviceScores) as [ServiceModel, number][];
    entries.sort((a, b) => b[1] - a[1]);
    serviceModel = entries[0][1] > 0 ? entries[0][0] : "PaaS";
  }

  const deployEntries = Object.entries(deploymentScores) as [
    DeploymentModel,
    number
  ][];
  deployEntries.sort((a, b) => b[1] - a[1]);
  const deploymentModel: DeploymentModel =
    deployEntries[0][1] > 0 ? deployEntries[0][0] : "Public";

  const reasoning = triggeredRules.map((r) => `${r.id}: ${r.reason}`);

  const advantagesMap: Record<ServiceModel, string[]> = {
    IaaS: [
      "Complete root, kernel, and networking stack control.",
      "Lowest raw compute pricing when tuned with Mixed Reserved + On-Demand capacity.",
      "Supports custom binaries, GPUs, and legacy OS dependencies.",
    ],
    PaaS: [
      "Zero VM patching, OS hardening, or reverse-proxy maintenance.",
      "Faster CI/CD deployments for lean engineering teams.",
      "Native horizontal autoscaling handles burst traffic cleanly.",
    ],
    SaaS: [
      "Instant launch with zero infrastructure or DevOps headcount.",
      "Predictable per-seat billing with vendor-managed uptime SLAs.",
      "Automatic feature upgrades, backups, and security compliance.",
    ],
  };

  const tradeOffsMap: Record<ServiceModel, string[]> = {
    IaaS: [
      "Team must manage OS patching, autoscaling policies, and load balancers.",
      "Slow VM boot times can introduce 1-hour scale-up delay SLA breaches.",
    ],
    PaaS: [
      "Slightly higher per-RPS unit price than raw IaaS VMs.",
      "No root/kernel access and mild vendor runtime constraints.",
    ],
    SaaS: [
      "Per-user pricing grows linearly and becomes expensive above ~200 users.",
      "Limited customization over internal workflows and data schema.",
    ],
  };

  const alternatives: { label: string; note: string }[] = [];
  if (serviceModel !== "IaaS") {
    alternatives.push({
      label: "IaaS (Reserved / Mixed)",
      note: "Consider if your team grows and wants maximum compute discount control.",
    });
  }
  if (serviceModel !== "PaaS") {
    alternatives.push({
      label: "PaaS App Platform",
      note: "Strong middle ground for rapid shipping with lower ops burden.",
    });
  }
  if (serviceModel !== "SaaS") {
    alternatives.push({
      label: "SaaS Subscription",
      note: "Only viable if an off-the-shelf tool fits all core requirements for small teams.",
    });
  }

  const summary = `For ${workload.name} (${workload.users.toLocaleString(
    "en-IN"
  )} users, ${peakRps} RPS peak, ${peakToAvgRatio.toFixed(
    1
  )}× burst ratio), CloudWise recommends ${serviceModel} on ${deploymentModel} Cloud to balance operational velocity, governance, and monthly cost.`;

  return {
    serviceModel,
    deploymentModel,
    summary,
    serviceScores,
    deploymentScores,
    triggeredRules,
    reasoning,
    advantages: advantagesMap[serviceModel],
    tradeOffs: tradeOffsMap[serviceModel],
    alternatives,
  };
}

export function analyzeWorkload(
  workload: WorkloadInput,
  customSimConfig?: Partial<SimulationConfig>
): AnalysisResult {
  const { hourlyRps, peakRps, avgRps, peakToAvgRatio } = computeTrafficStats(
    workload.hourlyRps
  );
  const storageCost = workload.storageGb * CLOUD_RATES.storagePerGbMonth;
  const transferCost = workload.transferGb * CLOUD_RATES.transferPerGb;
  const overhead = storageCost + transferCost;

  const targetUtil =
    customSimConfig?.targetUtilization ??
    CLOUD_RATES.defaults.targetUtilization;
  const minInst =
    customSimConfig?.minInstances ?? CLOUD_RATES.defaults.minInstances;
  const delay =
    customSimConfig?.scaleUpDelayHours ??
    CLOUD_RATES.defaults.scaleUpDelayHours;

  // Evaluate IaaS tiers
  const iaasResults = IAAS_TIERS.map((tierId) => {
    const sim = simulateElasticity(hourlyRps, {
      instanceType: tierId,
      targetUtilization: targetUtil,
      minInstances: minInst,
      scaleUpDelayHours: delay,
    });
    const spec = CLOUD_RATES.instances[tierId];
    const reservedCompute = Math.round(
      sim.fixedInstances *
        spec.hourlyRate *
        (1 - CLOUD_RATES.reservedDiscount) *
        CLOUD_RATES.hoursPerMonth
    );
    return {
      tierId,
      spec,
      sim,
      onDemandMonthly: sim.elasticMonthly + overhead,
      reservedMonthly: reservedCompute + overhead,
    };
  });

  const bestIaas = [...iaasResults].sort(
    (a, b) => a.onDemandMonthly - b.onDemandMonthly
  )[0];
  const bestReserved = [...iaasResults].sort(
    (a, b) => a.reservedMonthly - b.reservedMonthly
  )[0];

  const iaasTiers: IaasTierEvaluation[] = iaasResults.map((r) => ({
    tierId: r.tierId,
    label: r.spec.shortLabel,
    peakInstances: r.sim.fixedInstances,
    onDemandMonthly: r.onDemandMonthly,
    reservedMonthly: r.reservedMonthly,
    breachHours: r.sim.slaBreachHours.length,
    isCheapestOnDemand: r.tierId === bestIaas.tierId,
    isCheapestReserved: r.tierId === bestReserved.tierId,
  }));

  // PaaS elastic simulation
  const paasSim = simulateElasticity(hourlyRps, {
    instanceType: "paas",
    targetUtilization: targetUtil,
    minInstances: minInst,
    scaleUpDelayHours: delay,
  });

  // SaaS
  const saasCompute = workload.users * CLOUD_RATES.saasPerUserMonth;

  // On-Premise
  const onPremEffectiveCap =
    CLOUD_RATES.onPrem.rpsCapacityPerServer * targetUtil;
  const onPremServers = Math.max(
    1,
    Math.ceil(peakRps / Math.max(1, onPremEffectiveCap))
  );
  const monthlyDepPerServer =
    CLOUD_RATES.onPrem.capexPerServer / CLOUD_RATES.onPrem.amortizationMonths;
  const onPremCompute = Math.round(
    onPremServers *
      (monthlyDepPerServer + CLOUD_RATES.onPrem.monthlyOpexPerServer)
  );

  const rawModels: Omit<CostModelBreakdown, "deltaVsBest" | "isCheapest">[] = [
    {
      id: "on-demand-iaas",
      name: "On-Demand IaaS",
      shortName: "On-Demand",
      sizing: `${bestIaas.spec.shortLabel} · elastic (${bestIaas.sim.config.minInstances}–${bestIaas.sim.maxServingInstances} nodes)`,
      compute: bestIaas.sim.elasticMonthly,
      storage: storageCost,
      transfer: transferCost,
      total: bestIaas.sim.elasticMonthly + overhead,
      assumptions: [
        `Auto-selected cheapest VM tier: ${bestIaas.spec.label} (₹${bestIaas.spec.hourlyRate}/hr, ${bestIaas.spec.rpsCapacity} RPS raw capacity).`,
        `Target utilization ceiling set to ${Math.round(targetUtil * 100)}% (${bestIaas.sim.effectiveCap} effective RPS/VM).`,
        `Elastic autoscaler with ${delay}h scale-up boot delay and minimum ${minInst} instance(s).`,
        `Monthly total = (24h elastic compute × 30 days) + storage (${formatINR(storageCost)}) + egress (${formatINR(transferCost)}).`,
      ],
    },
    {
      id: "reserved-iaas",
      name: "Reserved IaaS",
      shortName: "Reserved",
      sizing: `${bestReserved.spec.shortLabel} · ${bestReserved.sim.fixedInstances} fixed (40% off)`,
      compute: bestReserved.reservedMonthly - overhead,
      storage: storageCost,
      transfer: transferCost,
      total: bestReserved.reservedMonthly,
      assumptions: [
        `Committed capacity sized for peak ${peakRps} RPS: ${bestReserved.sim.fixedInstances}× ${bestReserved.spec.shortLabel}.`,
        `Applies ABES Cloud 40% Reserved discount over 720 billed hours/month.`,
        `Zero SLA breach risk from scale-up delays because peak capacity runs 24×7.`,
        `Fixed waste occurs during low-traffic overnight hours.`,
      ],
    },
    {
      id: "paas",
      name: "PaaS App Platform",
      shortName: "PaaS",
      sizing: `PaaS App · elastic (${minInst}–${paasSim.maxServingInstances} units)`,
      compute: paasSim.elasticMonthly,
      storage: storageCost,
      transfer: transferCost,
      total: paasSim.elasticMonthly + overhead,
      assumptions: [
        `Managed ABES PaaS App Units billed at ₹${CLOUD_RATES.instances.paas.hourlyRate}/hr (${CLOUD_RATES.instances.paas.rpsCapacity} RPS raw capacity).`,
        `Target utilization ceiling: ${Math.round(targetUtil * 100)}% (${paasSim.effectiveCap} effective RPS/unit).`,
        `Scale-up delay: ${delay}h simulated to reflect container cold-start / routing warmup.`,
        `Removes OS patching, TLS management, and load-balancer upkeep.`,
      ],
    },
    {
      id: "saas",
      name: "SaaS Subscription",
      shortName: "SaaS",
      sizing: `${workload.users.toLocaleString("en-IN")} seats × ₹150/mo`,
      compute: saasCompute,
      storage: storageCost,
      transfer: transferCost,
      total: saasCompute + overhead,
      assumptions: [
        `Per-seat billing at ₹${CLOUD_RATES.saasPerUserMonth}/active user/month across ${workload.users.toLocaleString("en-IN")} users.`,
        `No VM or cluster capacity sizing required; vendor guarantees uptime.`,
        `Includes simulated storage and egress add-ons for apples-to-apples comparison.`,
        `Linear seat growth makes SaaS costly for consumer-scale apps.`,
      ],
    },
    {
      id: "on-prem",
      name: "On-Premise Servers",
      shortName: "On-Premise",
      sizing: `${onPremServers} server(s) · 36m amort.`,
      compute: onPremCompute,
      storage: storageCost,
      transfer: transferCost,
      total: onPremCompute + overhead,
      assumptions: [
        `Each physical server supports ${CLOUD_RATES.onPrem.rpsCapacityPerServer} RPS raw (${Math.round(onPremEffectiveCap)} effective @ ${Math.round(targetUtil * 100)}% util).`,
        `Upfront CapEx of ${formatINR(CLOUD_RATES.onPrem.capexPerServer)}/server amortized over ${CLOUD_RATES.onPrem.amortizationMonths} months.`,
        `Adds ${formatINR(CLOUD_RATES.onPrem.monthlyOpexPerServer)}/server/month for power, cooling, and sysadmin OpEx.`,
        `Requires ${formatINR(onPremServers * CLOUD_RATES.onPrem.capexPerServer)} upfront capital outlay.`,
      ],
    },
  ];

  // Clean up accidental prop on first object
  const sortedTotals = [...rawModels].sort((a, b) => a.total - b.total);
  const minTotal = sortedTotals[0].total;

  const models: CostModelBreakdown[] = rawModels.map((m) => ({
    id: m.id,
    name: m.name,
    shortName: m.shortName,
    sizing: m.sizing,
    compute: m.compute,
    storage: m.storage,
    transfer: m.transfer,
    total: m.total,
    assumptions: m.assumptions,
    deltaVsBest: m.total - minTotal,
    isCheapest: m.total === minTotal && m.id === sortedTotals[0].id,
  }));

  const cheapestModel = models.find((m) => m.isCheapest) ?? models[0];
  const highestModel = [...models].sort((a, b) => b.total - a.total)[0];

  // Recommendation
  const recommendation = evaluateRecommendation(
    workload,
    peakRps,
    peakToAvgRatio
  );

  // Selected elasticity simulator instance
  const defaultSimInstance: InstanceTypeId =
    customSimConfig?.instanceType ??
    (recommendation.serviceModel === "PaaS" ? "paas" : bestIaas.tierId);
  const elasticity = simulateElasticity(hourlyRps, {
    instanceType: defaultSimInstance,
    targetUtilization: targetUtil,
    minInstances: minInst,
    scaleUpDelayHours: delay,
  });

  // Bonus A: 48-Month Break-Even Analysis
  const onPremCapexTotal = onPremServers * CLOUD_RATES.onPrem.capexPerServer;
  const onPremMonthlyOpex =
    onPremServers * CLOUD_RATES.onPrem.monthlyOpexPerServer + overhead;
  const odTotal = bestIaas.onDemandMonthly;
  const resTotal = bestReserved.reservedMonthly;
  const paasTotal = paasSim.elasticMonthly + overhead;
  const saasTotal = saasCompute + overhead;

  const points: BreakEvenPoint[] = [];
  const breakEvenMonths: BreakEvenAnalysis["breakEvenMonths"] = {
    onDemand: null,
    reserved: null,
    paas: null,
    saas: null,
  };

  for (let m = 0; m <= 48; m++) {
    const onPremCum = onPremCapexTotal + m * onPremMonthlyOpex;
    const odCum = m * odTotal;
    const resCum = m * resTotal;
    const paasCum = m * paasTotal;
    const saasCum = m * saasTotal;
    points.push({
      month: m,
      onPrem: onPremCum,
      onDemand: odCum,
      reserved: resCum,
      paas: paasCum,
      saas: saasCum,
    });
    if (m > 0) {
      if (breakEvenMonths.onDemand === null && odCum >= onPremCum)
        breakEvenMonths.onDemand = m;
      if (breakEvenMonths.reserved === null && resCum >= onPremCum)
        breakEvenMonths.reserved = m;
      if (breakEvenMonths.paas === null && paasCum >= onPremCum)
        breakEvenMonths.paas = m;
      if (breakEvenMonths.saas === null && saasCum >= onPremCum)
        breakEvenMonths.saas = m;
    }
  }

  const breakEven: BreakEvenAnalysis = {
    points,
    onPremCapexTotal,
    onPremServers,
    breakEvenMonths,
  };

  // Bonus B: Mixed Reserved + On-Demand Optimizer
  const mixedSpec = bestIaas.spec;
  const mixedSim = bestIaas.sim;
  let bestMixed: MixedOptimization | null = null;

  for (let r = 0; r <= mixedSim.fixedInstances; r++) {
    const resHourlyRate =
      mixedSpec.hourlyRate * (1 - CLOUD_RATES.reservedDiscount);
    const reservedMonthly = Math.round(
      r * resHourlyRate * CLOUD_RATES.hoursPerMonth
    );
    let burstDaily = 0;
    let maxBurst = 0;
    const hourly: MixedHourPoint[] = mixedSim.rows.map((row) => {
      const usedRes = Math.min(row.serving, r);
      const burst = Math.max(0, row.serving - r);
      if (burst > maxBurst) maxBurst = burst;
      burstDaily += burst * mixedSpec.hourlyRate;
      return {
        hour: row.label,
        reserved: usedRes,
        onDemand: burst,
        rps: row.rps,
      };
    });
    const onDemandBurstMonthly = Math.round(
      burstDaily * CLOUD_RATES.daysPerMonth
    );
    const computeMonthly = reservedMonthly + onDemandBurstMonthly;
    const totalMonthly = computeMonthly + overhead;

    if (!bestMixed || totalMonthly < bestMixed.totalMonthly) {
      bestMixed = {
        tierId: bestIaas.tierId,
        tierLabel: mixedSpec.shortLabel,
        reservedCount: r,
        maxBurstCount: maxBurst,
        reservedMonthly,
        onDemandBurstMonthly,
        computeMonthly,
        totalMonthly,
        savingsVsPureOd: bestIaas.onDemandMonthly - totalMonthly,
        savingsVsPureReserved: bestReserved.reservedMonthly - totalMonthly,
        hourly,
      };
    }
  }

  return {
    workload: { ...workload, hourlyRps },
    peakRps,
    avgRps,
    peakToAvgRatio,
    storageCost,
    transferCost,
    recommendation,
    models,
    cheapestModel,
    highestModel,
    iaasTiers,
    elasticity,
    breakEven,
    mixed: bestMixed!,
    bestIaasTier: bestIaas.tierId,
    bestReservedTier: bestReserved.tierId,
  };
}
