// Workshop services shown on /services. Edit this list to match what the
// workshop actually offers; the page renders whatever is here. Prices are
// deliberately left out: every job is quoted after the bike is inspected.

export const SERVICES = [
  {
    title: "Routine service",
    body: "Oil and filter change, chain clean and adjustment, and a check of brakes, tyres, lights and cables.",
    items: ["Engine oil & filter", "Chain clean & adjust", "Safety check"],
  },
  {
    title: "Brakes",
    body: "Pads, shoes and fluid replaced, and discs and lines checked, so the bike stops when you need it to.",
    items: ["Pads & shoes", "Brake fluid", "Disc & line check"],
  },
  {
    title: "Chain & sprockets",
    body: "Worn chains and sprockets replaced as a set, fitted and tensioned correctly.",
    items: ["Chain replacement", "Front & rear sprockets", "Tension & alignment"],
  },
  {
    title: "Tyres & wheels",
    body: "Puncture repairs, tyre changes and pressure checks to keep the bike planted on Nairobi roads.",
    items: ["Puncture repair", "Tyre fitting", "Pressure & wear check"],
  },
  {
    title: "Electrical",
    body: "Starting problems, flat batteries, dead lights and charging faults traced and fixed.",
    items: ["Battery", "Lights & indicators", "Starting & charging"],
  },
  {
    title: "Diagnosis & repairs",
    body: "Strange noise, warning light or something that just feels wrong? We find the cause before anything gets replaced.",
    items: ["Fault finding", "Mechanical repairs", "Quote before work"],
  },
];

export const SERVICE_STEPS = [
  { title: "Call ahead", body: "Tell us the bike and what it needs so we can plan the job." },
  { title: "Bring it in", body: "Ride or bring the bike to the workshop at Anwar Center, Karen." },
  { title: "Get a quote", body: "We inspect it and tell you what needs doing and what it costs before we start." },
  { title: "Ride out", body: "Pick the bike up, and sort your gear in the shop while you're here." },
];
