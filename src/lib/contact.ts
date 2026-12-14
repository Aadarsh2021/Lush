export const SERVICES = [
  "Website Development",
  "E-commerce Development",
  "Custom Web Solutions",
  "Mobile App Development",
  "Not sure yet",
] as const;

export type ServiceValue = string;

export const PRESET_EVENT = "lush:preset-service";
export const PRESET_PLAN_EVENT = "lush:preset-plan";

export function requestService(service: ServiceValue) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent<ServiceValue>(PRESET_EVENT, { detail: service }));
}

export function requestPlan(payload: { planId: string; service: ServiceValue }) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(PRESET_PLAN_EVENT, { detail: payload }));
}

export const CONTACT = {
  legalName: "Lush Software Development Pvt. Ltd.",
  phoneDisplay: "+91 79999 99477",
  phoneHref: "tel:+917999999477",
  email: "info@lushsoftwaredevelopment.com",
  emailHref: "mailto:info@lushsoftwaredevelopment.com",
  whatsappHref: "https://wa.me/917999999477",
  mapsHref:
    "https://www.google.com/maps/search/?api=1&query=R-254%2C%20Greater%20Kailash-1%2C%20New%20Delhi%20110048",
  addressLine1: "R-254, Greater Kailash-1",
  addressLine2: "New Delhi — 110048, India",
  grievanceOfficer: {
    name: "Divyam Juneja",
    designation: "Grievance Officer",
    email: "info@lushsoftwaredevelopment.com",
    phone: "+91 79999 99477",
  },
} as const;
