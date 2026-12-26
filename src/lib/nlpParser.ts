import { TRAFFIC_PRESETS } from "./presets";
import type { AppCategory, WorkloadInput, WorkloadType } from "./types";

export interface ParseResult {
  workload: Partial<WorkloadInput>;
  source: "huggingface" | "local-fallback";
  message: string;
}

export function parseWorkloadLocally(text: string): ParseResult {
  const lower = text.toLowerCase();

  let category: AppCategory = "other";
  let workloadType: WorkloadType = "web-app";
  let hourlyRps = [...TRAFFIC_PRESETS[3].hourlyRps]; // steady default
  let name = "Parsed Cloud App";

  if (
    lower.includes("food") ||
    lower.includes("delivery") ||
    lower.includes("restaurant") ||
    lower.includes("swiggy") ||
    lower.includes("zomato") ||
    lower.includes("order")
  ) {
    category = "food-delivery";
    workloadType = "burst-api";
    hourlyRps = [...TRAFFIC_PRESETS[1].hourlyRps];
    name = "Food Delivery Platform";
  } else if (
    lower.includes("ecommerce") ||
    lower.includes("e-commerce") ||
    lower.includes("shop") ||
    lower.includes("store") ||
    lower.includes("cart") ||
    lower.includes("flash sale")
  ) {
    category = "ecommerce";
    workloadType = "web-app";
    hourlyRps = [...TRAFFIC_PRESETS[2].hourlyRps];
    name = "E-Commerce Storefront";
  } else if (
    lower.includes("college") ||
    lower.includes("erp") ||
    lower.includes("university") ||
    lower.includes("campus") ||
    lower.includes("lms") ||
    lower.includes("student") ||
    lower.includes("exam")
  ) {
    category = "education";
    workloadType = lower.includes("consortium") || lower.includes("shared")
      ? "shared-consortium"
      : "web-app";
    hourlyRps = [...TRAFFIC_PRESETS[0].hourlyRps];
    name = lower.includes("lms") ? "Campus LMS Platform" : "Campus ERP Portal";
  } else if (
    lower.includes("social") ||
    lower.includes("video") ||
    lower.includes("feed") ||
    lower.includes("chat") ||
    lower.includes("viral")
  ) {
    category = "social";
    workloadType = lower.includes("video") || lower.includes("transcod")
      ? "compute-intensive"
      : "web-app";
    hourlyRps = [...TRAFFIC_PRESETS[4].hourlyRps];
    name = "Social Media Platform";
  } else if (
    lower.includes("crm") ||
    lower.includes("email") ||
    lower.includes("hr") ||
    lower.includes("ticket") ||
    lower.includes("off-the-shelf") ||
    lower.includes("ready-made") ||
    lower.includes("saas")
  ) {
    category = "saas-tool";
    workloadType = "off-the-shelf";
    name = "Internal SaaS Workspace";
  }

  if (
    lower.includes("gpu") ||
    lower.includes("ml ") ||
    lower.includes("ai ") ||
    lower.includes("render") ||
    lower.includes("batch") ||
    lower.includes("compute-intensive") ||
    lower.includes("transcode")
  ) {
    workloadType = "compute-intensive";
  } else if (lower.includes("consortium") || lower.includes("multi-college")) {
    workloadType = "shared-consortium";
  } else if (lower.includes("api") && (lower.includes("burst") || lower.includes("spike"))) {
    workloadType = "burst-api";
  }

  // Extract numbers
  let users = 1500;
  const userMatch = text.match(/(\d[\d,]*)\s*(?:k\s+)?(?:active\s+)?(?:users?|students?|seats?|customers?|people)/i);
  if (userMatch) {
    const raw = parseInt(userMatch[1].replace(/,/g, ""), 10);
    const hasK = /\dk\s+(?:active\s+)?(?:users?|students?|seats?|customers?|people)/i.test(userMatch[0]);
    users = hasK ? raw * 1000 : raw;
  } else {
    const kUserMatch = text.match(/(\d+(?:\.\d+)?)\s*k\s*(?:users?|students?|customers?)/i);
    if (kUserMatch) {
      users = Math.round(parseFloat(kUserMatch[1]) * 1000);
    }
  }

  // Scale curve if explicit peak RPS mentioned
  const rpsMatch = text.match(/(\d[\d,]*)\s*(?:peak\s+)?rps/i);
  if (rpsMatch) {
    const targetPeak = Math.max(10, parseInt(rpsMatch[1].replace(/,/g, ""), 10));
    const currentPeak = Math.max(...hourlyRps, 1);
    const factor = targetPeak / currentPeak;
    hourlyRps = hourlyRps.map((v) => Math.max(5, Math.round(v * factor)));
  }

  let storageGb = 400;
  const storageMatch = text.match(/(\d[\d,]*)\s*(gb|tb)\s*(?:of\s+)?(?:storage|db|database|disk|ssd)/i);
  if (storageMatch) {
    const val = parseInt(storageMatch[1].replace(/,/g, ""), 10);
    storageGb = storageMatch[2].toLowerCase() === "tb" ? val * 1024 : val;
  }

  let transferGb = Math.max(400, Math.round(storageGb * 2));
  const transferMatch = text.match(/(\d[\d,]*)\s*(gb|tb)\s*(?:of\s+)?(?:transfer|egress|bandwidth|traffic)/i);
  if (transferMatch) {
    const val = parseInt(transferMatch[1].replace(/,/g, ""), 10);
    transferGb = transferMatch[2].toLowerCase() === "tb" ? val * 1024 : val;
  }

  const requiresOsControl =
    /(?:root|os[- ]level|kernel|custom driver|ssh|docker host|bare metal|ffmpeg|linux vm)/i.test(
      text
    );
  const mustStayOnCampus =
    /(?:on[- ]?campus|on[- ]?prem|private data|residency|must stay local|hipaa|inside college|hospital server)/i.test(
      text
    );

  // Use quoted/leading app name if present
  const calledMatch = text.match(/(?:called|named)\s+["']?([A-Za-z0-9][A-Za-z0-9\s-]{2,28})["']?/i);
  if (calledMatch) {
    name = calledMatch[1].trim();
  }

  return {
    workload: {
      name,
      description: text.trim(),
      users: Math.min(1000000, Math.max(1, users)),
      category,
      workloadType,
      storageGb: Math.min(100000, Math.max(10, storageGb)),
      transferGb: Math.min(500000, Math.max(10, transferGb)),
      requiresOsControl,
      mustStayOnCampus,
      hourlyRps,
    },
    source: "local-fallback",
    message:
      "Parsed with CloudWise's built-in deterministic NLP extractor (HUGGINGFACE_API_KEY not configured).",
  };
}
