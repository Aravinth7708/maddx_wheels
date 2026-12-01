export type Car = {
  id: string;
  name: string;
  series: string;
  type: "Die-cast" | "RC";
  scale: string;
  year: string;
  price: string;
  stock: "In stock" | "Few left" | "Pre-order";
  blurb: string;
  specs: [string, string][];
  model: string;
};

export const CARS: Car[] = [
  {
    id: "inferno",
    name: "Inferno Hauler",
    series: "Hot Wheels Monster Trucks",
    type: "Die-cast",
    scale: "1:64",
    year: "2024",
    price: "₹1,499",
    stock: "In stock",
    blurb: "Flame-red hauler with chrome rims and a real-rider tyre set. A collector favourite from the 2024 drop.",
    specs: [["Body", "Die-cast metal"], ["Wheels", "Real Riders"], ["Packaging", "Carded, mint"]],
    model: "/models/truck-red.glb",
  },
  {
    id: "goldrush",
    name: "Gold Rush 4x4",
    series: "Premium Car Culture",
    type: "Die-cast",
    scale: "1:64",
    year: "2023",
    price: "₹2,199",
    stock: "Few left",
    blurb: "Premium Car Culture release in sunflower yellow, metal-on-metal build with detailed interior.",
    specs: [["Body", "Metal / metal"], ["Wheels", "Rubber tyres"], ["Packaging", "Premium card"]],
    model: "/models/truck-yellow.glb",
  },
  {
    id: "venom",
    name: "Venom Crawler RC",
    series: "Off-Road RC",
    type: "RC",
    scale: "1:16",
    year: "2025",
    price: "₹4,999",
    stock: "In stock",
    blurb: "2.4GHz rock crawler with 4WD, oil-filled shocks and a rechargeable battery for 25-minute runs.",
    specs: [["Drive", "4WD"], ["Range", "50 m"], ["Battery", "25 min runtime"]],
    model: "/models/truck-green.glb",
  },
  {
    id: "phantom",
    name: "Phantom Treasure Hunt",
    series: "Super Treasure Hunt",
    type: "Die-cast",
    scale: "1:64",
    year: "2024",
    price: "₹6,500",
    stock: "Few left",
    blurb: "Spectraflame purple Super Treasure Hunt with the hidden TH logo. A rare chase piece.",
    specs: [["Paint", "Spectraflame"], ["Wheels", "Real Riders"], ["Rarity", "Chase piece"]],
    model: "/models/truck-purple.glb",
  },
  {
    id: "rocket",
    name: "Street Rocket RC Bike",
    series: "Stunt RC",
    type: "RC",
    scale: "1:12",
    year: "2025",
    price: "₹3,299",
    stock: "Pre-order",
    blurb: "Gyro-stabilised RC stunt bike that wheelies, drifts and spins 360° on a single charge.",
    specs: [["Control", "2.4GHz"], ["Speed", "15 km/h"], ["Battery", "20 min runtime"]],
    model: "/models/moto.glb",
  },
];
