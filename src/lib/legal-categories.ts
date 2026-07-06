import {
  Briefcase,
  Home,
  ShoppingCart,
  Shield,
  Users,
  FileWarning,
  type LucideIcon,
} from "lucide-react";

export interface LegalCategory {
  id: string;
  code: string;
  label: string;
  blurb: string;
  icon: LucideIcon;
  examples: string[];
}

export const CATEGORIES: LegalCategory[] = [
  {
    id: "employment",
    code: "01",
    label: "Employment",
    blurb: "Unfair dismissal, unpaid wages, workplace discrimination.",
    icon: Briefcase,
    examples: ["Wrongful termination", "Unpaid overtime", "Harassment"],
  },
  {
    id: "tenancy",
    code: "02",
    label: "Tenancy & Housing",
    blurb: "Eviction notices, deposit disputes, unsafe conditions.",
    icon: Home,
    examples: ["Deposit refusal", "Illegal eviction", "Repair neglect"],
  },
  {
    id: "consumer",
    code: "03",
    label: "Consumer Rights",
    blurb: "Faulty products, refund refusals, misleading contracts.",
    icon: ShoppingCart,
    examples: ["Defective product", "Refund denied", "Hidden fees"],
  },
  {
    id: "police",
    code: "04",
    label: "Police Conduct",
    blurb: "Complaints, unlawful searches, procedural violations.",
    icon: Shield,
    examples: ["Unlawful stop", "Complaint filing", "Excessive force"],
  },
  {
    id: "family",
    code: "05",
    label: "Family & Personal",
    blurb: "Custody guidance, domestic disputes, protective orders.",
    icon: Users,
    examples: ["Custody advice", "Protection order", "Separation"],
  },
  {
    id: "other",
    code: "06",
    label: "Other Legal Issue",
    blurb: "Describe your situation and the assistant will categorize it.",
    icon: FileWarning,
    examples: ["Contract dispute", "Debt claim", "Public services"],
  },
];

export function findCategory(id: string) {
  return CATEGORIES.find((c) => c.id === id) ?? CATEGORIES[CATEGORIES.length - 1];
}