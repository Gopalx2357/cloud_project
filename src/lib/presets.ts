import type { WorkloadInput } from "./types";

export const TRAFFIC_PRESETS: {
  id: string;
  label: string;
  description: string;
  hourlyRps: number[];
}[] = [
  {
    id: "college-erp",
    label: "College ERP",
    description: "Morning lectures & afternoon exam submissions",
    hourlyRps: [
      18, 15, 12, 10, 14, 28, 65, 130, 240, 340, 290, 220,
      185, 250, 310, 260, 175, 110, 72, 55, 42, 34, 26, 20,
    ],
  },
  {
    id: "food-delivery",
    label: "Food Delivery",
    description: "Sharp lunch & dinner order spikes",
    hourlyRps: [
      55, 38, 25, 20, 22, 32, 58, 95, 145, 230, 310, 460,
      540, 390, 240, 185, 220, 350, 510, 580, 470, 290, 155, 90,
    ],
  },
  {
    id: "ecommerce-flash",
    label: "E-Commerce Flash",
    description: "Sudden flash-sale bursts midday & evening",
    hourlyRps: [
      60, 45, 30, 28, 30, 48, 85, 140, 210, 280, 320, 760,
      820, 410, 260, 240, 290, 340, 520, 690, 480, 260, 140, 85,
    ],
  },
  {
    id: "steady-business",
    label: "Steady Business",
    description: "Predictable 9-to-6 internal enterprise traffic",
    hourlyRps: [
      30, 28, 25, 25, 28, 40, 70, 120, 170, 195, 205, 190,
      175, 200, 210, 198, 175, 130, 80, 55, 45, 38, 34, 32,
    ],
  },
  {
    id: "viral-spike",
    label: "Sudden Viral Spike",
    description: "Low baseline with extreme social-driven surge",
    hourlyRps: [
      22, 20, 18, 18, 20, 26, 35, 48, 70, 95, 120, 145,
      160, 190, 680, 920, 740, 420, 210, 130, 85, 55, 38, 26,
    ],
  },
  {
    id: "flat-24x7",
    label: "Flat 24×7 Load",
    description: "Constant global telemetry or batch API load",
    hourlyRps: [
      180, 185, 178, 182, 180, 188, 190, 192, 195, 190, 188, 184,
      182, 186, 192, 190, 188, 185, 182, 180, 178, 182, 184, 180,
    ],
  },
];

export const WORKLOAD_TEMPLATES: {
  id: string;
  label: string;
  subtitle: string;
  workload: WorkloadInput;
}[] = [
  {
    id: "college-erp",
    label: "College ERP",
    subtitle: "Campus portal · On-prem data rule",
    workload: {
      name: "ABES Campus ERP",
      description:
        "Student attendance, exam grading, timetable, and faculty payroll portal with daytime lecture spikes and on-campus residency compliance.",
      users: 4200,
      category: "education",
      workloadType: "web-app",
      storageGb: 350,
      transferGb: 600,
      requiresOsControl: false,
      mustStayOnCampus: true,
      hourlyRps: TRAFFIC_PRESETS[0].hourlyRps,
    },
  },
  {
    id: "food-delivery",
    label: "Food Delivery",
    subtitle: "BiteRush · Lunch & dinner bursts",
    workload: {
      name: "BiteRush Delivery",
      description:
        "Hyperlocal food ordering app and restaurant dispatch API with dramatic lunch (12:00) and dinner (19:00-20:00) order surges.",
      users: 3500,
      category: "food-delivery",
      workloadType: "burst-api",
      storageGb: 500,
      transferGb: 1200,
      requiresOsControl: false,
      mustStayOnCampus: false,
      hourlyRps: TRAFFIC_PRESETS[1].hourlyRps,
    },
  },
  {
    id: "ecommerce",
    label: "E-Commerce",
    subtitle: "Flash sales · High egress",
    workload: {
      name: "NovaKart Storefront",
      description:
        "Multi-vendor retail storefront with flash sales, payment webhooks, product image CDN egress, and bursty checkout load.",
      users: 8000,
      category: "ecommerce",
      workloadType: "web-app",
      storageGb: 900,
      transferGb: 2400,
      requiresOsControl: false,
      mustStayOnCampus: false,
      hourlyRps: TRAFFIC_PRESETS[2].hourlyRps,
    },
  },
  {
    id: "lms",
    label: "Learning Management System",
    subtitle: "Consortium · Shared university platform",
    workload: {
      name: "EduMesh LMS",
      description:
        "Shared online courses, recorded lectures, and quiz engine operated jointly by a consortium of regional engineering colleges.",
      users: 2600,
      category: "education",
      workloadType: "shared-consortium",
      storageGb: 750,
      transferGb: 1500,
      requiresOsControl: false,
      mustStayOnCampus: false,
      hourlyRps: TRAFFIC_PRESETS[3].hourlyRps,
    },
  },
  {
    id: "social",
    label: "Social Platform",
    subtitle: "Viral spikes · Custom media stack",
    workload: {
      name: "PulseFeed Social",
      description:
        "Short-form community feed with video transcoding workers requiring custom kernel/FFmpeg tuning and handling sudden viral spikes.",
      users: 12000,
      category: "social",
      workloadType: "compute-intensive",
      storageGb: 1800,
      transferGb: 4200,
      requiresOsControl: true,
      mustStayOnCampus: false,
      hourlyRps: TRAFFIC_PRESETS[4].hourlyRps,
    },
  },
  {
    id: "custom",
    label: "Custom Workload",
    subtitle: "Start from clean baseline",
    workload: {
      name: "Custom Cloud App",
      description:
        "Configurable web application workload for rapid cost modelling and 24-hour elasticity benchmarking.",
      users: 500,
      category: "other",
      workloadType: "web-app",
      storageGb: 200,
      transferGb: 400,
      requiresOsControl: false,
      mustStayOnCampus: false,
      hourlyRps: TRAFFIC_PRESETS[3].hourlyRps,
    },
  },
];

export const DEFAULT_WORKLOAD: WorkloadInput = WORKLOAD_TEMPLATES[0].workload;
