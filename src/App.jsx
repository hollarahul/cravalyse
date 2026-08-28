import React, { useState, useEffect } from "react";
import {

  Loader2,
  AlertTriangle,
  CheckCircle2,
  Users,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  X,
  Sparkles,
  User,
  History,
  ArrowLeft,
  Lightbulb,
  Repeat,
  Activity,
  Ruler,
  Weight,
  Target,
  Flame,
  Droplet,
  Wheat,
  Cookie,
  TrendingUp,
  Sun,
  Factory,
  Footprints,
  Trash2,
  Info,
  Lock,
} from "lucide-react";

/* ---------------------------------------------------------
   CRAVLYSE — advanced AI-styled personalized food analyzer
   dark aurora background · glass cards · rainbow icon badges
--------------------------------------------------------- */

const NUTRIENT_ICON = { Sodium: Droplet, "Saturated Fat": Flame, Sugar: Cookie, Fiber: Wheat, Calories: Flame };

const FREQ_OPTIONS = [
  { id: "rarely", label: "Rarely / first time", weight: 0.2 },
  { id: "weekly", label: "About once a week", weight: 1 },
  { id: "few", label: "2–3 times a week", weight: 2.5 },
  { id: "often", label: "4–6 times a week", weight: 5 },
  { id: "daily", label: "Daily", weight: 7 },
];

const GOAL_OPTIONS = ["Better nutrition overall", "Weight management", "Heart-health habits", "Reduce sodium", "Reduce added sugar", "No specific goal"];
const WEIGHT_DIRECTION_OPTIONS = ["Lose weight", "Maintain weight", "Gain weight"];
const ACTIVITY_OPTIONS = ["Low (little exercise)", "Moderate (2-4x/week)", "High (daily / athlete)"];
const ACTIVITY_MULTIPLIER = { "Low (little exercise)": 1.2, "Moderate (2-4x/week)": 1.45, "High (daily / athlete)": 1.7 };
const GENDER_OPTIONS = ["Female", "Male", "Other / prefer not to say"];

/* ---------------------------------------------------------
   LOCAL PRODUCT DATABASE — curated top-selling Indian packaged
   chips/snacks. Matched locally BEFORE calling the AI, so common
   lookups cost zero API tokens. Values are reference estimates
   per typical ~28g serving, not scanned from real packaging.
   [brand, flavor, calories, sodiumMg, satFatG, sugarG, fiberG]
--------------------------------------------------------- */
const CHIPS_DB_RAW = [
  ["Lay's", "Classic Salted", 150, 170, 2.5, 0.6, 1.2],
  ["Lay's", "India's Magic Masala", 155, 260, 2.6, 1.4, 1.2],
  ["Lay's", "American Style Cream & Onion", 154, 210, 2.6, 1.6, 1.1],
  ["Lay's", "Spanish Tomato Tango", 153, 230, 2.5, 2.0, 1.1],
  ["Lay's", "Chile Limon", 152, 240, 2.5, 1.2, 1.1],
  ["Lay's", "Sizzlin' Hot", 154, 270, 2.6, 1.0, 1.1],
  ["Lay's", "Yogurt & Herb", 153, 200, 2.4, 1.8, 1.1],
  ["Lay's", "Peri Peri", 155, 265, 2.6, 1.1, 1.1],
  ["Lay's", "Southern Barbecue Sauce", 154, 250, 2.6, 2.4, 1.1],
  ["Lay's", "Tangy Tomato", 153, 235, 2.5, 2.1, 1.1],
  ["Lay's", "Salt & Vinegar", 151, 220, 2.5, 0.7, 1.1],
  ["Lay's", "Wafer Style Chaat Masala", 156, 255, 2.7, 1.3, 1.2],
  ["Lay's", "West Indies Hot n Sweet Chilli", 154, 245, 2.6, 3.0, 1.1],
  ["Lay's", "Baked (Less Fat)", 120, 190, 0.8, 1.5, 1.6],
  ["Lay's", "Wow Chinese Manchurian", 156, 260, 2.6, 2.2, 1.1],
  ["Bingo!", "Mad Angles Achaari Masti", 148, 280, 3.0, 1.0, 1.0],
  ["Bingo!", "Mad Angles Tomato Ketchup", 147, 250, 3.0, 2.6, 1.0],
  ["Bingo!", "Tedhe Medhe Masala Madness", 150, 290, 3.2, 1.1, 0.9],
  ["Bingo!", "Tedhe Medhe Tomato Twist", 149, 255, 3.1, 2.5, 0.9],
  ["Bingo!", "Original Style Salted", 152, 180, 2.6, 0.6, 1.1],
  ["Bingo!", "Yumitos Chatpata", 151, 275, 2.7, 1.2, 1.0],
  ["Bingo!", "Treat Golden Corn", 145, 200, 2.0, 1.8, 1.0],
  ["Balaji", "Wafers Chatkazza", 150, 270, 2.6, 1.2, 1.0],
  ["Balaji", "Wafers Simply Salted", 151, 175, 2.5, 0.6, 1.1],
  ["Balaji", "Chana Dal Masala Munch", 140, 240, 1.8, 1.0, 2.2],
  ["Balaji", "Wafers Tomato", 150, 230, 2.5, 2.0, 1.0],
  ["Balaji", "Wafers Cream & Onion", 152, 205, 2.6, 1.5, 1.0],
  ["Balaji", "Crunchex Salted", 150, 180, 2.5, 0.6, 1.1],
  ["Balaji", "Crunchex Masala Tadka", 154, 250, 2.6, 1.3, 1.1],
  ["Doritos", "Nacho Cheese", 160, 260, 3.2, 1.4, 1.4],
  ["Doritos", "Cool Ranch", 158, 250, 3.0, 1.9, 1.3],
  ["Doritos", "Tangy Tomato", 157, 245, 3.0, 2.1, 1.3],
  ["Doritos", "Blazin' Chilli Pepper", 159, 270, 3.1, 1.5, 1.3],
  ["Kurkure", "Masala Munch", 155, 300, 2.9, 1.2, 0.9],
  ["Kurkure", "Green Chutney Rajasthani Style", 154, 285, 2.8, 1.1, 0.9],
  ["Kurkure", "Solid Masti", 156, 295, 3.0, 1.3, 0.9],
  ["Kurkure", "Chilli Chatka", 155, 310, 2.9, 1.2, 0.9],
  ["Kurkure", "Puffcorn Cheese", 148, 260, 2.5, 1.6, 0.8],
  ["Kurkure", "Namkeen Twisteez", 150, 270, 2.6, 1.0, 0.9],
  ["Kurkure", "Cheese Options", 152, 280, 2.7, 1.3, 0.9],
  ["Kurkure", "Bikaneri Bhujia Twisteez", 158, 310, 3.0, 0.9, 1.0],
  ["Kurkure", "Toofani", 155, 300, 2.9, 1.1, 0.9],
  ["Uncle Chipps", "Spicy Treat", 153, 265, 2.6, 1.1, 1.1],
  ["Uncle Chipps", "Chatpata Masti", 152, 255, 2.6, 1.2, 1.1],
  ["Haldiram's", "Potato Chips Salted", 149, 170, 2.4, 0.6, 1.2],
  ["Haldiram's", "Potato Chips Masala", 151, 245, 2.5, 1.3, 1.2],
  ["Haldiram's", "Aloo Bhujia", 160, 320, 3.4, 0.8, 1.4],
  ["Pringles", "Original", 170, 180, 4.2, 0.6, 1.3],
  ["Pringles", "Sour Cream & Onion", 168, 210, 4.0, 1.4, 1.2],
  ["Pringles", "Hot & Spicy", 169, 230, 4.1, 1.1, 1.2],
  ["Too Yumm", "Multigrain Chips Tomato", 130, 190, 1.4, 1.8, 2.6],
  ["Too Yumm", "Multigrain Chips Peri Peri", 131, 200, 1.4, 1.5, 2.6],
  ["Too Yumm", "Foxnuts (Makhana) Peri Peri", 110, 140, 0.6, 0.9, 3.0],
  ["Act II", "Butter Popcorn", 140, 250, 2.0, 1.2, 2.4],
];

const CHIPS_DB = CHIPS_DB_RAW.map(([brand, flavor, cal, sod, sat, sug, fib], i) => ({
  id: `chips-${i}`,
  category: "chips",
  brand,
  flavor,
  name: `${brand} ${flavor}`,
  calories: cal,
  sodium: sod,
  satFat: sat,
  sugar: sug,
  fiber: fib,
}));

/* [brand, name, calories, sodiumMg, satFatG, sugarG, fiberG] per typical pack/serving (~4-5 biscuits) */
const BISCUIT_DB_RAW = [
  ["Parle", "Parle-G Original", 150, 90, 2.6, 8.0, 0.6],
  ["Britannia", "Good Day Cashew", 160, 100, 4.0, 9.0, 0.5],
  ["Britannia", "Good Day Butter", 158, 105, 4.2, 8.5, 0.5],
  ["Britannia", "Marie Gold", 130, 110, 1.8, 6.0, 0.5],
  ["Britannia", "NutriChoice Digestive", 140, 140, 2.0, 4.5, 2.4],
  ["Britannia", "Milk Bikis", 145, 95, 2.2, 7.5, 0.5],
  ["Britannia", "Bourbon", 165, 85, 4.5, 11.0, 0.6],
  ["Britannia", "Tiger Krackjack", 155, 150, 3.0, 8.0, 0.5],
  ["Sunfeast", "Dark Fantasy Choco Fills", 175, 90, 5.5, 12.0, 0.6],
  ["Sunfeast", "Marie Light", 128, 105, 1.7, 5.5, 0.5],
  ["Sunfeast", "Bounce Choco Creme", 172, 88, 5.2, 11.5, 0.5],
  ["Oreo", "Original", 160, 95, 3.5, 12.5, 0.7],
  ["Oreo", "Chocolate Creme", 165, 100, 4.0, 13.0, 0.7],
  ["Hide & Seek", "Chocolate Chip", 162, 90, 4.5, 10.0, 0.6],
  ["Hide & Seek", "Fab", 158, 92, 3.8, 9.5, 0.6],
  ["Parle", "Monaco", 148, 220, 2.8, 1.5, 0.6],
  ["Parle", "Krack Jack", 152, 200, 3.0, 5.0, 0.6],
  ["McVitie's", "Digestive", 142, 135, 2.2, 4.0, 2.6],
  ["McVitie's", "Marie", 129, 108, 1.7, 5.8, 0.5],
  ["Unibic", "Cashew Cookies", 168, 95, 4.8, 8.5, 0.6],
  ["Britannia", "50-50 Maska Chaska", 150, 230, 2.6, 1.8, 0.6],
  ["Priyagold", "Butter Bite", 156, 100, 3.6, 8.0, 0.5],
  ["Anmol", "Coconut Cookies", 160, 90, 3.4, 7.0, 0.6],
  ["Britannia", "Treat Jim Jam", 158, 85, 3.5, 12.0, 0.5],
  ["Parle", "Magix", 154, 88, 3.6, 10.0, 0.5],
  ["Sunfeast", "Snacky Classic Salted", 150, 240, 2.8, 1.4, 0.6],
  ["Sunfeast", "Farmlite Digestive", 138, 140, 1.9, 4.2, 2.5],
  ["Britannia", "Nice Time", 145, 95, 2.4, 7.0, 0.5],
  ["Parle", "20-20 Cashew", 162, 92, 4.4, 8.2, 0.5],
  ["Britannia", "Little Hearts", 140, 100, 2.0, 6.5, 0.5],
];

const BISCUIT_DB = BISCUIT_DB_RAW.map(([brand, flavor, cal, sod, sat, sug, fib], i) => ({
  id: `biscuit-${i}`,
  category: "biscuit",
  brand,
  flavor,
  name: `${brand} ${flavor}`,
  calories: cal,
  sodium: sod,
  satFat: sat,
  sugar: sug,
  fiber: fib,
}));

/* [brand, name, calories, sodiumMg, satFatG, sugarG, fiberG] per typical 250-300ml serving/can */
const DRINK_DB_RAW = [
  ["Red Bull", "Energy Drink (250ml)", 115, 105, 0, 27, 0],
  ["Red Bull", "Sugar Free (250ml)", 12, 105, 0, 0, 0],
  ["Coca-Cola", "Original (300ml)", 126, 25, 0, 33, 0],
  ["Coca-Cola", "Diet Coke (300ml)", 1, 30, 0, 0, 0],
  ["Coca-Cola", "Coke Zero (300ml)", 1, 25, 0, 0, 0],
  ["Pepsi", "Original (300ml)", 130, 20, 0, 34, 0],
  ["Pepsi", "Black (Sugar Free, 300ml)", 2, 22, 0, 0, 0],
  ["Sprite", "Original (300ml)", 120, 20, 0, 31, 0],
  ["Thums Up", "Original (300ml)", 129, 22, 0, 33, 0],
  ["Limca", "Original (300ml)", 118, 18, 0, 30, 0],
  ["Fanta", "Orange (300ml)", 132, 15, 0, 34, 0],
  ["Mountain Dew", "Original (300ml)", 135, 20, 0, 35, 0],
  ["7Up", "Original (300ml)", 115, 18, 0, 29, 0],
  ["Sting", "Energy Drink (250ml)", 105, 60, 0, 26, 0],
  ["Monster", "Energy (250ml)", 110, 100, 0, 27, 0],
  ["Gatorade", "Sports Drink (250ml)", 65, 110, 0, 15, 0],
  ["Powerade", "Sports Drink (250ml)", 60, 100, 0, 14, 0],
  ["Frooti", "Mango Drink (250ml)", 145, 15, 0, 28, 0.5],
  ["Real", "Fruit Power Mixed Fruit (250ml)", 120, 10, 0, 24, 0.8],
  ["Tropicana", "100% Orange Juice (250ml)", 110, 8, 0, 22, 0.5],
  ["Appy Fizz", "Apple Drink (250ml)", 130, 20, 0, 26, 0.3],
  ["Bovonto", "Grape Fizz (250ml)", 125, 18, 0, 27, 0],
  ["Maaza", "Mango Drink (250ml)", 150, 12, 0, 30, 0.4],
  ["Minute Maid", "Pulpy Orange (250ml)", 115, 10, 0, 23, 1.0],
  ["Paper Boat", "Aamras (250ml)", 140, 15, 0, 26, 0.6],
];

const DRINK_DB = DRINK_DB_RAW.map(([brand, flavor, cal, sod, sat, sug, fib], i) => ({
  id: `drink-${i}`,
  category: "drink",
  brand,
  flavor,
  name: `${brand} ${flavor}`,
  calories: cal,
  sodium: sod,
  satFat: sat,
  sugar: sug,
  fiber: fib,
}));

const PRODUCT_DB = [...CHIPS_DB, ...BISCUIT_DB, ...DRINK_DB];

const PORTION_TIERS = {
  chips: [
    { key: "10", label: "₹10 pack (small, ~15g)", mult: 0.5 },
    { key: "20", label: "₹20 pack (medium, ~29g)", mult: 1 },
    { key: "50", label: "₹50 pack (large/family, ~72g)", mult: 2.5 },
  ],
  biscuit: [
    { key: "10", label: "₹10 pack (~4-5 pcs)", mult: 0.6 },
    { key: "20", label: "₹20 pack (~8-10 pcs)", mult: 1 },
    { key: "50", label: "₹50 family pack (~20+ pcs)", mult: 2.8 },
  ],
  drink: [
    { key: "20", label: "₹20 (~200ml)", mult: 0.8 },
    { key: "40", label: "₹40 (~300ml)", mult: 1.2 },
    { key: "60", label: "₹60+ (~500ml)", mult: 2 },
  ],
};
const DEFAULT_TIER = { chips: "20", biscuit: "20", drink: "40" };

function scaleItem(item, mult) {
  const r1 = (n) => Math.round(n * 10) / 10;
  return {
    ...item,
    calories: Math.round(item.calories * mult),
    sodium: Math.round(item.sodium * mult),
    satFat: r1(item.satFat * mult),
    sugar: r1(item.sugar * mult),
    fiber: r1(item.fiber * mult),
  };
}

function levelFor(value, good, watch, inverse) {
  if (inverse) return value >= good ? "good" : value >= watch ? "moderate" : "watch";
  return value <= good ? "good" : value <= watch ? "moderate" : "watch";
}

function localAnalyze(item, tierLabel) {
  const sodiumLvl = levelFor(item.sodium, 140, 350);
  const satFatLvl = levelFor(item.satFat, 1.2, 3.2);
  const sugarLvl = levelFor(item.sugar, 5, 15);
  const fiberLvl = levelFor(item.fiber, 3, 1, true);
  const calLvl = levelFor(item.calories, 120, 165);

  const penalty = { watch: 1, moderate: 0.45, good: 0 };
  let score = 100;
  score -= penalty[sodiumLvl] * 30;
  score -= penalty[satFatLvl] * 26;
  score -= penalty[sugarLvl] * 22;
  score -= penalty[fiberLvl] * 10;
  score -= penalty[calLvl] * 10;
  if (fiberLvl === "good") score += 5;
  score = Math.max(4, Math.min(96, Math.round(score)));

  const nutrients = [
    { label: "Sodium", value: `${item.sodium} mg / serving`, level: sodiumLvl, note: sodiumLvl === "watch" ? "High — adds up fast across a day." : sodiumLvl === "moderate" ? "Moderate sodium." : "Comparatively low sodium." },
    { label: "Saturated Fat", value: `${item.satFat} g / serving`, level: satFatLvl, note: satFatLvl === "watch" ? "High for a small portion." : satFatLvl === "moderate" ? "Moderate, typical of fried/creamy snacks." : "Low saturated fat." },
    { label: "Sugar", value: `${item.sugar} g / serving`, level: sugarLvl, note: sugarLvl === "watch" ? "High sugar — a meaningful chunk of a daily added-sugar limit." : sugarLvl === "moderate" ? "Some added sugar." : "Minimal or no added sugar." },
    { label: "Fiber", value: `${item.fiber} g / serving`, level: fiberLvl, note: fiberLvl === "good" ? "Better fiber content than most processed snacks." : fiberLvl === "moderate" ? "Some fiber, but not significant." : "Little to no fiber, as expected for this product type." },
    { label: "Calories", value: `${item.calories} kcal / serving`, level: calLvl, note: calLvl === "watch" ? "Calorie-dense for a single serving." : calLvl === "moderate" ? "Moderate calories for a serving." : "Comparatively lighter option." },
  ];

  const warnings = [];
  if (sodiumLvl === "watch") warnings.push("High sodium — frequent servings can add up against your daily limit fast.");
  if (satFatLvl === "watch") warnings.push("Saturated fat is on the higher side for a small portion.");
  if (sugarLvl === "watch") warnings.push("High sugar content — a bigger contributor to your daily added-sugar intake than it looks.");
  if (item.category === "drink" && item.calories > 5) warnings.push("Liquid calories don't fill you up the way food does — easy to underestimate how much you're consuming.");
  const isCaffeinated = /red bull|monster|sting|coffee/i.test(item.name);
  const isDiet = /diet|zero|sugar free/i.test(item.name);
  if (isCaffeinated) warnings.push("Contains caffeine — be mindful of total caffeine if combined with tea, coffee, or other energy drinks.");
  if (isDiet) warnings.push("Very low in calories and sugar, but contains artificial sweeteners — fine occasionally, not a reason to drink unlimited amounts.");
  if (!warnings.length) warnings.push("No major red flags, but it's still a processed product — moderation still applies.");

  const positives = [];
  if (sodiumLvl === "good") positives.push("Lower sodium than most similar products.");
  if (satFatLvl === "good") positives.push("Low saturated fat.");
  if (sugarLvl === "good") positives.push("Low or no added sugar.");
  if (fiberLvl === "good") positives.push("Noticeably more fiber than typical processed snacks.");
  if (!positives.length) positives.push("Comes in a controlled, labelled serving size, making portion tracking easy.");

  const cautionFor = [];
  if (sodiumLvl === "watch") cautionFor.push("People managing blood pressure or on a low-sodium diet.");
  if (satFatLvl === "watch") cautionFor.push("Anyone watching saturated fat for heart health.");
  if (sugarLvl === "watch") cautionFor.push("People monitoring blood sugar or added sugar intake.");
  if (isCaffeinated) cautionFor.push("Anyone sensitive to caffeine, pregnant individuals, and minors.");
  if (isDiet) cautionFor.push("Anyone sensitive to artificial sweeteners.");

  const alternatives = item.category === "drink"
    ? [
        { name: "Plain or sparkling water with lemon", reason: "Zero calories, zero sugar, still refreshing." },
        { name: "Buttermilk (chaas) or coconut water", reason: "Natural electrolytes without added sugar." },
        { name: "Unsweetened iced tea", reason: "Flavourful with far less sugar than soda." },
      ]
    : item.category === "biscuit"
    ? [
        { name: "Roasted makhana or nuts", reason: "More filling, far less added sugar." },
        { name: "Whole-wheat digestive with less sugar coating", reason: "A closer swap with better fiber." },
        { name: "Homemade oats cookies", reason: "You control the sugar and fat." },
      ]
    : [
        { name: "Roasted chana (chickpeas)", reason: "Similar crunch, far more fiber and protein, much lower sodium." },
        { name: "Unsalted roasted makhana", reason: "Light, crunchy, naturally low in fat and sodium." },
        { name: "Homemade air-popped popcorn", reason: "You control the salt, and it's higher in fiber." },
      ];

  return {
    productGuess: tierLabel ? `${item.name} (${tierLabel})` : item.name,
    productImageUrl: null,
    score,
    verdict: score >= 70 ? "Good choice, still enjoy in moderation" : score >= 40 ? "Moderate — fine occasionally" : "Better as a rare treat",
    nutrients,
    warnings,
    positives,
    cautionFor,
    whyCrave: item.category === "drink"
      ? "Sugary, cold, carbonated drinks are engineered to be highly palatable — the combination of sweetness and fizz can make it easy to finish a serving quickly without registering how many calories it added."
      : "This snack combines salt/sugar, fat, and texture — a mix nutrition science links to high palatability, which can make it easy to eat more than one serving without noticing.",
    alternatives,
    isEstimate: true,
    source: "database",
    category: item.category,
    processing: "Ultra-processed",
  };
}

function matchLocalProduct(query) {
  const q = query.trim().toLowerCase();
  if (q.length < 2) return [];
  return PRODUCT_DB.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.flavor.toLowerCase().includes(q)).slice(0, 6);
}

const DEMO_RESULT = {
  productGuess: "Classic Salted Potato Chips (150g pack)",
  productImageUrl: null,
  score: 42,
  verdict: "Moderate — eat occasionally, not daily",
  nutrients: [
    { label: "Sodium", value: "420 mg / serving", level: "watch", note: "About 18% of a day's safe limit in one serving." },
    { label: "Saturated Fat", value: "5.2 g / serving", level: "watch", note: "High for a snack-sized portion." },
    { label: "Sugar", value: "1.1 g / serving", level: "good", note: "Low — not a major concern here." },
    { label: "Fiber", value: "1.4 g / serving", level: "moderate", note: "Minimal, as expected for a fried snack." },
    { label: "Calories", value: "160 kcal / serving", level: "moderate", note: "Moderate for a 30g serving size." },
  ],
  warnings: ["High sodium — frequent snacking could add up fast against daily limits.", "Saturated fat is on the higher side for a small serving."],
  positives: ["Low added sugar compared to most packaged snacks.", "No trans fat listed on the label."],
  cautionFor: ["People managing blood pressure or on a low-sodium diet.", "Anyone watching saturated fat for heart health."],
  whyCrave: "This snack combines salt, fat, and a light crunch texture — a combination linked to high palatability, which can make it easy to eat more than one serving without noticing.",
  alternatives: [
    { name: "Roasted chana (chickpeas)", reason: "Similar crunch, far more fiber and protein, much lower sodium." },
    { name: "Unsalted roasted makhana", reason: "Light, crunchy, naturally low in fat and sodium." },
    { name: "Homemade air-popped popcorn", reason: "You control the salt, and it's higher in fiber." },
  ],
  isEstimate: true,
  processing: "Ultra-processed",
};

const LEVEL_COLOR = { good: "#34D399", moderate: "#FBBF24", watch: "#F87171" };
function scoreColor(score) { return score >= 70 ? "#34D399" : score >= 40 ? "#FBBF24" : "#F87171"; }
function scoreBand(score) { return score >= 70 ? "Good choice" : score >= 40 ? "Moderate — okay occasionally" : "Poor — better as a rare treat"; }

function computeBMI(heightCm, weightKg) {
  const h = parseFloat(heightCm), w = parseFloat(weightKg);
  if (!h || !w) return null;
  const m = h / 100;
  const bmi = w / (m * m);
  let category;
  if (bmi < 18.5) category = "Underweight";
  else if (bmi < 25) category = "Normal range";
  else if (bmi < 30) category = "Overweight";
  else category = "Obese range";
  return { value: Math.round(bmi * 10) / 10, category };
}

/* Mifflin-St Jeor BMR, scaled by activity, adjusted by stated weight-goal direction.
   Rule-based estimate, clearly labeled as such — not a medical prescription. */
function computeTargets(profile) {
  const h = parseFloat(profile?.height), w = parseFloat(profile?.weight), a = parseFloat(profile?.age) || 22;
  if (!h || !w) return null;
  let bmr;
  if (profile.gender === "Male") bmr = 10 * w + 6.25 * h - 5 * a + 5;
  else if (profile.gender === "Female") bmr = 10 * w + 6.25 * h - 5 * a - 161;
  else bmr = 10 * w + 6.25 * h - 5 * a - 78; // average of male/female offsets
  const mult = ACTIVITY_MULTIPLIER[profile.activity] || 1.375;
  const tdee = bmr * mult;
  let target = tdee;
  if (profile.goal === "Weight management") {
    if (profile.weightGoal === "Lose weight") target = tdee - 450;
    else if (profile.weightGoal === "Gain weight") target = tdee + 350;
  }
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), calorieTarget: Math.round(target) };
}

function parseFirstNumber(str) {
  if (!str) return null;
  const m = String(str).match(/[\d.]+/);
  return m ? parseFloat(m[0]) : null;
}

/* Extra calories from this item at this frequency, projected forward using the
   standard ~7700 kcal ≈ 1 kg body-fat rule of thumb. Assumes the item is eaten
   ON TOP OF an otherwise balanced diet — a simplifying, clearly-labeled estimate,
   not a medical prediction. Activity level is shown for context since it already
   shapes the person's TDEE used elsewhere in the app. */
function projectWeightChange(calories, freqId, profile) {
  if (!calories) return null;
  const freq = FREQ_OPTIONS.find((f) => f.id === freqId) || FREQ_OPTIONS[0];
  const weeklyExtra = calories * freq.weight;
  const monthlyExtra = weeklyExtra * 4.345;
  const kgPerMonth = monthlyExtra / 7700;
  const round2 = (n) => Math.round(n * 100) / 100;
  return {
    timesPerWeek: freq.weight,
    weeklyExtra: Math.round(weeklyExtra),
    monthlyExtra: Math.round(monthlyExtra),
    kg1mo: round2(kgPerMonth),
    kg3mo: round2(kgPerMonth * 3),
    kg6mo: round2(kgPerMonth * 6),
    kg1yr: round2(kgPerMonth * 12),
    activity: profile?.activity,
  };
}

/* Movement-equivalent estimate using standard MET formulas and the person's
   own weight — informational context, not a prescription to "earn" food.
   Low-activity profiles get a brisk-walk equivalent; people who already
   report a workout routine get "extra minutes on top of what you already do". */
function movementEquivalent(calories, profile) {
  if (!calories || !profile?.weight) return null;
  const weight = parseFloat(profile.weight);
  const kcalPerMin = (met) => (met * 3.5 * weight) / 200;
  const isLowActivity = profile.activity === ACTIVITY_OPTIONS[0];
  if (isLowActivity) {
    const minutes = Math.round(calories / kcalPerMin(3.5));
    return { minutes, mode: "walk", label: "brisk walking" };
  }
  const minutes = Math.round(calories / kcalPerMin(7));
  return { minutes, mode: "routine", label: "your usual workout intensity (e.g. jogging/cycling)" };
}

/* Rule-based, auditable — NOT generated by the AI model */
function personalize(score, freqId, profile, nutrients) {
  const freq = FREQ_OPTIONS.find((f) => f.id === freqId) || FREQ_OPTIONS[0];
  const concernBase = score < 40 ? 2 : score < 70 ? 1 : 0;
  let multiplier = 1;
  const bmi = profile?.height && profile?.weight ? computeBMI(profile.height, profile.weight) : null;
  const targets = profile ? computeTargets(profile) : null;

  const calorieEntry = nutrients?.find((n) => n.label === "Calories");
  const calories = parseFirstNumber(calorieEntry?.value);
  const caloriePct = calories && targets ? Math.round((calories / targets.calorieTarget) * 100) : null;

  if (bmi && (bmi.category === "Overweight" || bmi.category === "Obese range") && profile?.goal === "Weight management") multiplier *= 1.4;
  if (bmi && bmi.category === "Underweight" && profile?.goal === "Weight management") multiplier *= 0.7;
  if (caloriePct && caloriePct >= 20) multiplier *= 1.3;

  const riskScore = concernBase * freq.weight * multiplier;
  let label, message, color;
  if (riskScore === 0) { label = "Fits fine"; color = "#34D399"; message = "At this frequency, this food isn't a meaningful concern right now."; }
  else if (riskScore <= 3) { label = "Keep an eye on it"; color = "#FBBF24"; message = "Manageable at your current frequency — just don't increase it further."; }
  else { label = "Worth cutting back"; color = "#F87171"; message = "Given how often you're having this and its nutrition profile, consider reducing frequency or swapping in an alternative."; }
  if (bmi) message += ` Your BMI (${bmi.value}, ${bmi.category.toLowerCase()}) was factored in.`;
  if (caloriePct) message += ` One serving is about ${caloriePct}% of your personal daily calorie target.`;
  if (profile?.goal && profile.goal !== "No specific goal") message += ` Tuned to your goal: "${profile.goal}"${profile.weightGoal ? ` (${profile.weightGoal.toLowerCase()})` : ""}.`;
  const projection = calories ? projectWeightChange(calories, freqId, profile) : null;
  const movement = calories ? movementEquivalent(calories, profile) : null;
  return { label, message, color, bmi, targets, caloriePct, calories, projection, movement };
}

/* Rotating VIBGYOR ring wrapper — used on icons and functional buttons.
   Rainbow angle is animated via a CSS custom property (@property, declared
   in the global <style> block below) so only the ring rotates, never the
   content sitting on top of it. */
function RainbowFrame({ children, radius = 999, padding = 2, className = "", style = {}, fullWidth = false }) {
  return (
    <div
      className={`rainbow-ring ${className}`}
      style={{ padding, borderRadius: radius, display: fullWidth ? "block" : "inline-flex", width: fullWidth ? "100%" : undefined, ...style }}
    >
      <div
        className="flex items-center justify-center w-full h-full"
        style={{ borderRadius: Math.max(radius - padding, 0), background: "#000" }}
      >
        {children}
      </div>
    </div>
  );
}

function IconBadge({ Icon, size = 15 }) {
  return (
    <RainbowFrame radius={999} padding={2}>
      <span
        className="inline-flex items-center justify-center rounded-full flex-shrink-0"
        style={{ width: size + 12, height: size + 12 }}
      >
        <Icon size={size} color="#fff" strokeWidth={2.4} />
      </span>
    </RainbowFrame>
  );
}

function ScoreGauge({ score }) {
  const clamped = Math.max(0, Math.min(100, score));
  const angle = -90 + (clamped / 100) * 180;
  const rad = (angle * Math.PI) / 180;
  const cx = 110, cy = 110, r = 88;
  const needleX = cx + r * 0.72 * Math.sin(rad);
  const needleY = cy - r * 0.72 * Math.cos(rad);
  const arc = (startDeg, endDeg, color) => {
    const toXY = (deg) => { const rr = (deg * Math.PI) / 180; return [cx + r * Math.sin(rr), cy - r * Math.cos(rr)]; };
    const [x1, y1] = toXY(startDeg); const [x2, y2] = toXY(endDeg);
    const large = endDeg - startDeg > 180 ? 1 : 0;
    return <path d={`M ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2}`} stroke={color} strokeWidth="14" fill="none" strokeLinecap="round" />;
  };
  return (
    <svg width="220" height="140" viewBox="0 0 220 140">
      <defs>
        <filter id="glow"><feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge></filter>
      </defs>
      <g filter="url(#glow)">
        {arc(-90, -18, "#F87171")}
        {arc(-18, 54, "#FBBF24")}
        {arc(54, 90, "#34D399")}
      </g>
      <line x1={cx} y1={cy} x2={needleX} y2={needleY} stroke="#F5F5F7" strokeWidth="3" />
      <circle cx={cx} cy={cy} r="6" fill="#F5F5F7" />
      <text x={cx} y={cy - 24} textAnchor="middle" fontFamily="'Arial Narrow', Arial, sans-serif" fontWeight="800" fontSize="34" fill="#F5F5F7">{clamped}</text>
      <text x={cx} y={cy - 6} textAnchor="middle" fontFamily="Arial, sans-serif" fontSize="10" letterSpacing="1" fill="#9B9BA8">/ 100</text>
    </svg>
  );
}

function NutrientRow({ n }) {
  const Icon = NUTRIENT_ICON[n.label] || Droplet;
  const color = LEVEL_COLOR[n.level] || LEVEL_COLOR.moderate;
  return (
    <div className="flex items-start justify-between gap-3 py-2.5 border-b border-white/10">
      <div className="flex items-start gap-2.5 min-w-0">
        <IconBadge Icon={Icon} />
        <div className="min-w-0 pt-0.5">
          <div className="text-[13px] font-bold text-white tracking-tight">{n.label}</div>
          <div className="text-[12px] text-white/70 leading-snug">{n.note}</div>
        </div>
      </div>
      <div className="text-right flex-shrink-0 pt-0.5">
        <div className="text-[13px] font-mono tabular-nums font-semibold" style={{ color }}>{n.value}</div>
        <div className="text-[10px] uppercase tracking-wider text-white/70">{n.level}</div>
      </div>
    </div>
  );
}

function SectionHeader({ Icon, children }) {
  return (
    <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide mb-2 text-white">
      <IconBadge Icon={Icon} size={12} /> {children}
    </div>
  );
}

function GlassCard({ children, className = "" }) {
  return (
    <div className={`rounded-2xl border border-white/10 relative overflow-hidden ${className}`} style={{ background: "rgba(255,255,255,0.035)", backdropFilter: "blur(14px)" }}>
      {children}
    </div>
  );
}

export default function Cravlyse() {
  const [view, setView] = useState("scan");
  const [mode, setMode] = useState("demo");
  const [showLiveLocked, setShowLiveLocked] = useState(false);
  const [productName, setProductName] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [selectedLocal, setSelectedLocal] = useState(null);
  const [portionTier, setPortionTier] = useState(null);
  const [frequency, setFrequency] = useState("weekly");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [showResponsible, setShowResponsible] = useState(false);
  const [profile, setProfile] = useState(null);
  const [profileDraft, setProfileDraft] = useState({ age: "", gender: GENDER_OPTIONS[0], height: "", weight: "", activity: ACTIVITY_OPTIONS[0], goal: GOAL_OPTIONS[0], weightGoal: WEIGHT_DIRECTION_OPTIONS[1] });
  const [history, setHistory] = useState([]);
  const [confirmClear, setConfirmClear] = useState(false);
  const [showAbout, setShowAbout] = useState(false);

  useEffect(() => {
    try {
      const p = localStorage.getItem("cravlyse:profile");
      if (p) { setProfile(JSON.parse(p)); setProfileDraft(JSON.parse(p)); }
    } catch (e) {}
    try {
      const h = localStorage.getItem("cravlyse:history");
      if (h) setHistory(JSON.parse(h));
    } catch (e) {}
    try {
      const seen = localStorage.getItem("cravlyse:seenIntro");
      if (!seen) setShowAbout(true);
    } catch (e) { setShowAbout(true); }
  }, []);

  const dismissAbout = () => {
    setShowAbout(false);
    try { localStorage.setItem("cravlyse:seenIntro", "true"); } catch (e) {}
  };

  const draftBMI = computeBMI(profileDraft.height, profileDraft.weight);
  const draftTargets = computeTargets(profileDraft);

  const saveProfile = () => {
    const p = { ...profileDraft };
    setProfile(p);
    try { localStorage.setItem("cravlyse:profile", JSON.stringify(p)); } catch (e) {}
    setView("scan");
  };

  const pushHistory = (entry) => {
    const next = [entry, ...history].slice(0, 40);
    setHistory(next);
    try { localStorage.setItem("cravlyse:history", JSON.stringify(next)); } catch (e) {}
  };

  const clearHistory = () => {
    setHistory([]);
    setConfirmClear(false);
    try { localStorage.setItem("cravlyse:history", JSON.stringify([])); } catch (e) {}
  };

  const canAnalyze = productName.trim().length > 2;
  const reset = () => { setResult(null); setError(null); };
  const finalize = (r) => {
    setResult(r);
    const cal = parseFirstNumber(r.nutrients?.find((n) => n.label === "Calories")?.value);
    const sod = parseFirstNumber(r.nutrients?.find((n) => n.label === "Sodium")?.value);
    const sug = parseFirstNumber(r.nutrients?.find((n) => n.label === "Sugar")?.value);
    pushHistory({
      name: r.productGuess,
      score: r.score,
      date: new Date().toLocaleDateString(),
      dateKey: new Date().toDateString(),
      calories: cal || 0,
      sodium: sod || 0,
      sugar: sug || 0,
    });
  };

  const runLocal = (item, tierKey) => {
    reset();
    setLoading(true);
    const tiers = PORTION_TIERS[item.category] || [];
    const tier = tiers.find((t) => t.key === tierKey) || tiers.find((t) => t.key === DEFAULT_TIER[item.category]) || tiers[0];
    const scaled = tier ? scaleItem(item, tier.mult) : item;
    setTimeout(() => { finalize(localAnalyze(scaled, tier?.label)); setLoading(false); }, 350);
  };

  const runDemo = () => {
    reset(); setLoading(true);
    setTimeout(() => { finalize({ ...DEMO_RESULT, productGuess: productName || DEMO_RESULT.productGuess }); setLoading(false); }, 1100);
  };

  const profileComplete = profile && profile.height && profile.weight && profile.gender;

  const handleAnalyze = () => {
    if (!profileComplete) {
      setProfileDraft(profile || profileDraft);
      setView("profile");
      return;
    }
    setView("scan");
    const local = selectedLocal || matchLocalProduct(productName)[0];
    if (local) { runLocal(local, portionTier); return; }
    runDemo();
  };
  const suitability = result ? personalize(result.score, frequency, profile, result.nutrients) : null;
  const todayKey = new Date().toDateString();
  const todayEntries = history.filter((h) => h.dateKey === todayKey);
  const todayTotals = todayEntries.reduce((acc, h) => ({ calories: acc.calories + (h.calories || 0), sodium: acc.sodium + (h.sodium || 0), sugar: acc.sugar + (h.sugar || 0) }), { calories: 0, sodium: 0, sugar: 0 });
  const savedTargets = computeTargets(profile);
  const sugarTargetG = savedTargets ? Math.round((savedTargets.calorieTarget * 0.10) / 4) : 50;

  return (
    <div className="min-h-screen w-full flex justify-center px-4 py-8 relative overflow-hidden" style={{ background: "#121317", fontFamily: "Arial, sans-serif" }}>
      <style>{`
        @property --rainbow-angle {
          syntax: '<angle>';
          initial-value: 0deg;
          inherits: false;
        }
        @keyframes rainbow-rotate { to { --rainbow-angle: 360deg; } }
        @keyframes rainbow-text-move { to { background-position: 200% center; } }
        .rainbow-ring {
          background: conic-gradient(from var(--rainbow-angle), #FF0000, #FF7F00, #FFFF00, #00E000, #0072FF, #4B0082, #9400D3, #FF0000);
          animation: rainbow-rotate 4s linear infinite;
        }
        .rainbow-text {
          background: linear-gradient(90deg, #FF0000, #FF7F00, #FFFF00, #00E000, #0072FF, #4B0082, #9400D3, #FF0000);
          background-size: 250% auto;
          -webkit-background-clip: text;
          background-clip: text;
          color: transparent;
          animation: rainbow-text-move 6s linear infinite;
        }
      `}</style>
      <div className="absolute inset-0" style={{ background: "radial-gradient(ellipse at 50% -10%, #1B1D22 0%, #121317 60%)" }} />

      <div className="w-full max-w-md relative z-10">
        <div className="flex items-center justify-between mb-5">
          <div>
            <div className="rainbow-text text-[26px] font-black tracking-tight leading-none" style={{ fontFamily: "'Arial Narrow', Arial, sans-serif" }}>CRAVLYSE</div>
            <div className="text-[11px] text-white/90 mt-0.5 leading-snug max-w-[220px]">Type any packaged snack or drink — get a health score scored to your own body, habits, and goals.</div>
          </div>
          <div className="flex items-center gap-2">
            <RainbowFrame radius={999} padding={2}>
              <button onClick={() => setShowAbout(true)} className="p-2 rounded-full text-white flex items-center justify-center"><Info size={14} /></button>
            </RainbowFrame>
            <RainbowFrame radius={999} padding={2}>
              <button onClick={() => setView("history")} className="p-2 rounded-full text-white flex items-center justify-center"><History size={14} /></button>
            </RainbowFrame>
            <RainbowFrame radius={999} padding={2}>
              <button onClick={() => setView("profile")} className="p-2 rounded-full text-white flex items-center justify-center"><User size={14} /></button>
            </RainbowFrame>
          </div>
        </div>

        {showAbout && (
          <div className="fixed inset-0 z-50 flex items-center justify-center px-5" style={{ background: "rgba(0,0,0,0.75)" }}>
            <div className="w-full max-w-sm rounded-2xl border border-white/15 p-5" style={{ background: "#1A1B21", fontFamily: "'Segoe UI', Arial, sans-serif" }}>
              <div className="flex items-center gap-2 mb-3">
                <IconBadge Icon={Sparkles} size={14} />
                <span className="rainbow-text text-[18px] font-black">CRAVLYSE</span>
              </div>
              <p className="text-[13.5px] text-white leading-relaxed mb-3">
                Type any packaged chip, biscuit, or drink. Cravlyse turns its nutrition into a <span className="font-bold">personalized health score</span> — using your BMI, activity level, and eating frequency, not generic averages.
              </p>
              <p className="text-[13.5px] text-white/80 leading-relaxed mb-3">
                You'll also see your daily calorie impact, a weight-change projection if the habit continues, and a movement-equivalent — all calculated with transparent, rule-based math. AI is only called for products outside our 100+ item local database.
              </p>
              <p className="text-[11px] text-white/70 leading-snug mb-4">
                Tip: clear your scan history occasionally (clock icon) so "Today So Far" stays accurate.
              </p>
              <RainbowFrame radius={10} padding={2} fullWidth>
                <button onClick={dismissAbout} className="w-full py-2.5 rounded-[8px] font-bold text-[13px] uppercase tracking-wide text-white">
                  Got it, let's start
                </button>
              </RainbowFrame>
            </div>
          </div>
        )}

        {view === "profile" && (
          <GlassCard className="p-4 mb-5">
            <div className="text-[13px] font-bold text-white mb-1 flex items-center gap-2"><IconBadge Icon={User} hue="violet" /> Your health profile</div>
            <p className="text-[11px] text-white/70 mb-3 pl-1">Gender, height &amp; weight are required — they're used to calculate your BMI, which personalizes every result.</p>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide flex items-center gap-1"><Users size={11} /> Age</label>
                <input type="number" value={profileDraft.age} onChange={(e) => setProfileDraft({ ...profileDraft, age: e.target.value })} className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2 text-[14px] bg-transparent text-white" placeholder="21" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide">Gender *</label>
                <select value={profileDraft.gender} onChange={(e) => setProfileDraft({ ...profileDraft, gender: e.target.value })} className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2 text-[13px] bg-transparent text-white">
                  {GENDER_OPTIONS.map((g) => <option key={g} value={g} style={{ color: "#000" }}>{g}</option>)}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div>
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide flex items-center gap-1"><Ruler size={11} /> Height (cm) *</label>
                <input type="number" value={profileDraft.height} onChange={(e) => setProfileDraft({ ...profileDraft, height: e.target.value })} className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2 text-[14px] bg-transparent text-white" placeholder="175" />
              </div>
              <div>
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide flex items-center gap-1"><Weight size={11} /> Weight (kg) *</label>
                <input type="number" value={profileDraft.weight} onChange={(e) => setProfileDraft({ ...profileDraft, weight: e.target.value })} className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2 text-[14px] bg-transparent text-white" placeholder="70" />
              </div>
            </div>

            {draftBMI && (
              <div className="mb-3 rounded-lg px-3 py-2 flex items-center justify-between" style={{ background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.35)" }}>
                <span className="text-[11px] text-[#C4B5FD]">Your BMI</span>
                <span className="text-[13px] font-bold text-white">{draftBMI.value} · {draftBMI.category}</span>
              </div>
            )}

            <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide flex items-center gap-1"><Activity size={11} /> Activity level</label>
            <select value={profileDraft.activity} onChange={(e) => setProfileDraft({ ...profileDraft, activity: e.target.value })} className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2 text-[13px] bg-transparent text-white mb-3">
              {ACTIVITY_OPTIONS.map((a) => <option key={a} value={a} style={{ color: "#000" }}>{a}</option>)}
            </select>

            <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide flex items-center gap-1"><Target size={11} /> Your goal</label>
            <select value={profileDraft.goal} onChange={(e) => setProfileDraft({ ...profileDraft, goal: e.target.value })} className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2 text-[13px] bg-transparent text-white mb-3">
              {GOAL_OPTIONS.map((g) => <option key={g} value={g} style={{ color: "#000" }}>{g}</option>)}
            </select>

            {profileDraft.goal === "Weight management" && (
              <>
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide">Direction</label>
                <select value={profileDraft.weightGoal || "Maintain weight"} onChange={(e) => setProfileDraft({ ...profileDraft, weightGoal: e.target.value })} className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2 text-[13px] bg-transparent text-white mb-3">
                  {WEIGHT_DIRECTION_OPTIONS.map((g) => <option key={g} value={g} style={{ color: "#000" }}>{g}</option>)}
                </select>
              </>
            )}

            {draftTargets && (
              <div className="mb-4 rounded-lg px-3 py-2.5" style={{ background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.3)" }}>
                <div className="text-[10px] uppercase tracking-wide text-[#67E8F9] mb-1">Your personalized daily targets</div>
                <div className="flex justify-between text-[12px] text-white"><span>Estimated BMR</span><span className="font-mono font-bold">{draftTargets.bmr} kcal</span></div>
                <div className="flex justify-between text-[12px] text-white"><span>Maintenance (TDEE)</span><span className="font-mono font-bold">{draftTargets.tdee} kcal</span></div>
                <div className="flex justify-between text-[12px] text-white"><span>Your daily calorie target</span><span className="font-mono font-bold text-[#67E8F9]">{draftTargets.calorieTarget} kcal</span></div>
              </div>
            )}

            <RainbowFrame radius={12} padding={2} fullWidth style={{ opacity: (!profileDraft.height || !profileDraft.weight || !profileDraft.gender) ? 0.4 : 1 }}>
              <button
                onClick={saveProfile}
                disabled={!profileDraft.height || !profileDraft.weight || !profileDraft.gender}
                className="w-full py-2.5 rounded-[10px] font-bold text-[13px] uppercase tracking-wide text-white"
              >
                Calculate BMI &amp; continue
              </button>
            </RainbowFrame>
            {profile && (
              <button onClick={() => setView("scan")} className="w-full py-2 text-[12px] text-white/70 mt-2">Back to scan</button>
            )}
          </GlassCard>
        )}

        {view === "history" && (
          <GlassCard className="mb-5">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/10">
              <button onClick={() => { setView("scan"); setConfirmClear(false); }} className="text-white"><ArrowLeft size={16} /></button>
              <span className="text-[13px] font-bold text-white">Your scan history</span>
            </div>
            {history.length === 0 ? (
              <div className="px-4 py-8 text-center text-[12px] text-white/70">No scans yet — analyze something first.</div>
            ) : (
              <>
                <div className="divide-y divide-white/10">
                  {history.map((h, i) => (
                    <div key={i} className="flex items-center justify-between px-4 py-3">
                      <div><div className="text-[12px] font-bold text-white">{h.name}</div><div className="text-[10px] text-white/70">{h.date}</div></div>
                      <div className="text-[13px] font-mono font-bold" style={{ color: scoreColor(h.score) }}>{h.score}/100</div>
                    </div>
                  ))}
                </div>
                <div className="px-4 py-4 border-t border-white/10">
                  <RainbowFrame radius={10} padding={2} fullWidth>
                    <button
                      onClick={() => (confirmClear ? clearHistory() : setConfirmClear(true))}
                      className="w-full py-2 rounded-[8px] text-[12px] font-bold uppercase tracking-wide text-white flex items-center justify-center gap-1.5"
                    >
                      <Trash2 size={12} /> {confirmClear ? "Tap again to confirm" : "Clear history"}
                    </button>
                  </RainbowFrame>
                  <p className="text-[10px] text-white/70 mt-2 leading-snug">
                    Clear this out every so often — "Today So Far" and the weight-projection math both add up everything still sitting in your history, so stale entries will throw off those numbers. A quick clear each day (or after testing) keeps the calculations accurate.
                  </p>
                </div>
              </>
            )}
          </GlassCard>
        )}

        {view === "scan" && (
          <>
            <div className="flex justify-end gap-2 mb-3">
              <RainbowFrame radius={999} padding={2} style={{ opacity: 0.5 }}>
                <button
                  onClick={() => { setShowLiveLocked(true); setTimeout(() => setShowLiveLocked(false), 4000); }}
                  className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider rounded-full px-3 py-1.5 text-white"
                >
                  <Lock size={11} /> Live AI
                </button>
              </RainbowFrame>
              <RainbowFrame radius={999} padding={2}>
                <button className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider rounded-full px-3 py-1.5 text-white">
                  <Sparkles size={11} /> Demo Mode
                </button>
              </RainbowFrame>
            </div>

            {showLiveLocked && (
              <div className="mb-4 text-[11px] leading-snug text-[#FDE68A] rounded-md px-3 py-2 flex items-start gap-2" style={{ background: "rgba(251,191,36,0.1)", border: "1px solid rgba(251,191,36,0.3)" }}>
                <Lock size={13} className="mt-0.5 flex-shrink-0" />
                <span>Live AI is locked for now — the local database already covers 100+ popular chips, biscuits, and drinks with instant, free results. It'll open back up later once there's more to add.</span>
              </div>
            )}

            {todayEntries.length > 0 && savedTargets && (
              <GlassCard className="mb-5 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <IconBadge Icon={Sun} size={13} />
                  <span className="text-[11px] font-bold uppercase tracking-wide text-white">Today so far</span>
                  <span className="text-[10px] text-white/70 ml-auto">{todayEntries.length} item{todayEntries.length > 1 ? "s" : ""} logged</span>
                </div>
                {[
                  { label: "Calories", used: todayTotals.calories, target: savedTargets.calorieTarget, unit: "kcal", color: "#22D3EE" },
                  { label: "Sodium", used: todayTotals.sodium, target: 2300, unit: "mg", color: "#F87171" },
                  { label: "Added sugar", used: todayTotals.sugar, target: sugarTargetG, unit: "g", color: "#FBBF24" },
                ].map((row) => {
                  const pct = Math.min(100, Math.round((row.used / row.target) * 100));
                  return (
                    <div key={row.label} className="mb-2.5 last:mb-0">
                      <div className="flex justify-between text-[11px] text-white/85 mb-1">
                        <span>{row.label}</span>
                        <span className="font-mono">{Math.round(row.used)}/{row.target} {row.unit}</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div className="h-full rounded-full" style={{ width: `${pct}%`, background: row.color }} />
                      </div>
                    </div>
                  );
                })}
                <p className="text-[10px] text-white/70 mt-2">Running total from everything you've scanned today. Clear your history regularly (see the clock icon) to keep this accurate.</p>
              </GlassCard>
            )}

            <GlassCard className="mb-5">
              <div className="p-4">
                <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide mb-1.5 block">What did you eat or drink?</label>
                <div className="relative">
                  <input
                    type="text"
                    value={productName}
                    onChange={(e) => { setProductName(e.target.value); setSelectedLocal(null); setPortionTier(null); setSuggestions(matchLocalProduct(e.target.value)); }}
                    placeholder="e.g. Lay's Magic Masala, Red Bull, Parle-G…"
                    className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2.5 text-[15px] bg-transparent text-white"
                  />
                  {suggestions.length > 0 && !selectedLocal && (
                    <div className="absolute left-0 right-0 mt-1 rounded-lg overflow-hidden z-20" style={{ background: "#1B1C22", border: "1px solid rgba(255,255,255,0.15)" }}>
                      {suggestions.map((s) => (
                        <button
                          key={s.id}
                          onClick={() => { setProductName(s.name); setSelectedLocal(s); setSuggestions([]); setPortionTier(DEFAULT_TIER[s.category]); }}
                          className="w-full text-left px-3 py-2 text-[12px] text-white hover:bg-white/10 flex items-center justify-between"
                        >
                          <span>{s.name}</span>
                          <span className="text-[9px] text-[#34D399] uppercase tracking-wide">No AI needed</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {selectedLocal && (
                    <div className="mt-1.5 text-[10px] text-[#34D399] flex items-center gap-1"><Sparkles size={10} /> Matched in local database — instant, free result.</div>
                  )}
                </div>

                {selectedLocal && PORTION_TIERS[selectedLocal.category] && (
                  <div className="mt-3">
                    <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide mb-1.5 block">What size did you buy? (no need to know grams — just the price)</label>
                    <div className="grid grid-cols-3 gap-1.5">
                      {PORTION_TIERS[selectedLocal.category].map((t) => (
                        <RainbowFrame key={t.key} radius={10} padding={2} style={{ opacity: portionTier === t.key ? 1 : 0.4 }}>
                          <button
                            onClick={() => setPortionTier(t.key)}
                            className="w-full rounded-[8px] py-2 px-1 text-center"
                          >
                            <div className="text-[13px] font-black text-white">₹{t.key}</div>
                            <div className="text-[9px] text-white/70 leading-tight">{t.label.split("(")[1]?.replace(")", "")}</div>
                          </button>
                        </RainbowFrame>
                      ))}
                    </div>
                  </div>
                )}

                <label className="text-[10px] font-bold text-white/70 uppercase tracking-wide mt-4 block">How often do you eat this?</label>
                <select value={frequency} onChange={(e) => setFrequency(e.target.value)} className="w-full border-b-2 border-white/20 focus:border-[#8B5CF6] outline-none py-2 text-[14px] bg-transparent text-white mb-1">
                  {FREQ_OPTIONS.map((f) => <option key={f.id} value={f.id} style={{ color: "#000" }}>{f.label}</option>)}
                </select>

                <RainbowFrame radius={12} padding={2} fullWidth className="mt-4" style={{ opacity: (!canAnalyze || loading) ? 0.4 : 1 }}>
                  <button onClick={handleAnalyze} disabled={!canAnalyze || loading} className="w-full py-2.5 rounded-[10px] font-bold text-[13px] uppercase tracking-wide flex items-center justify-center gap-2 text-white">
                    {loading ? (<><Loader2 size={15} className="animate-spin" /> Analyzing…</>) : "Analyze"}
                  </button>
                </RainbowFrame>
              </div>
            </GlassCard>

            {error && <div className="mb-5 text-[12px] text-[#F87171] rounded-md px-3 py-2" style={{ background: "rgba(248,113,113,0.1)", border: "1px solid rgba(248,113,113,0.3)" }}>{error}</div>}

            {result && (
              <GlassCard className="mb-5">
                <div className="px-4 py-2 text-[11px] font-black uppercase tracking-widest text-black" style={{ background: "linear-gradient(90deg, #FF0000, #FF7F00, #FFFF00, #00E000, #0072FF, #4B0082, #9400D3)" }}>Health Facts</div>

                {result.productImageUrl && (
                  <div className="w-full h-40 bg-white/5 flex items-center justify-center overflow-hidden">
                    <img src={result.productImageUrl} alt={result.productGuess} className="w-full h-full object-cover" onError={(e) => { e.target.style.display = "none"; }} />
                  </div>
                )}

                <div className="px-4 pt-3 pb-1 text-[13px] font-bold text-white">
                  {result.productGuess}
                  {result.source === "database" ? (
                    <span className="ml-2 text-[10px] font-normal uppercase tracking-wide text-[#34D399] align-middle">Local DB · No AI used</span>
                  ) : result.isEstimate ? (
                    <span className="ml-2 text-[10px] font-normal uppercase tracking-wide text-[#FBBF24] align-middle">Estimated</span>
                  ) : null}
                </div>

                {result.processing && (
                  <div className="px-4 pb-2 flex items-center gap-1.5">
                    <Factory size={11} className="text-white/70" />
                    <span className="text-[10px] uppercase tracking-wide text-white/70">NOVA-style: <span className="text-white font-bold">{result.processing}</span></span>
                  </div>
                )}

                {suitability?.bmi && (
                  <div className="mx-4 mt-2 rounded-lg px-3 py-2.5 flex items-center justify-between" style={{ background: "rgba(139,92,246,0.12)", border: "1px solid rgba(139,92,246,0.35)" }}>
                    <div className="flex items-center gap-2">
                      <IconBadge Icon={Weight} hue="violet" size={13} />
                      <div>
                        <div className="text-[10px] uppercase tracking-wide text-[#C4B5FD]">Your BMI ({profile?.gender})</div>
                        <div className="text-[13px] font-bold text-white">{suitability.bmi.value} — {suitability.bmi.category}</div>
                      </div>
                    </div>
                  </div>
                )}

                {suitability?.caloriePct != null && (
                  <div className="mx-4 mt-2 rounded-lg px-3 py-2.5" style={{ background: "rgba(34,211,238,0.1)", border: "1px solid rgba(34,211,238,0.3)" }}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] uppercase tracking-wide text-[#67E8F9]">Your daily calorie budget used</span>
                      <span className="text-[12px] font-bold text-white">{suitability.caloriePct}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div className="h-full rounded-full" style={{ width: `${Math.min(100, suitability.caloriePct)}%`, background: suitability.caloriePct >= 20 ? "linear-gradient(90deg,#F59E0B,#F87171)" : "linear-gradient(90deg,#22D3EE,#34D399)" }} />
                    </div>
                    <div className="text-[10px] text-white/70 mt-1">{suitability.calories} kcal of your {suitability.targets?.calorieTarget} kcal personalized target</div>
                  </div>
                )}

                {suitability?.projection && (
                  <div className="mx-4 mt-2 rounded-lg px-3 py-3" style={{ background: "rgba(236,72,153,0.1)", border: "1px solid rgba(236,72,153,0.3)" }}>
                    <div className="flex items-center gap-2 mb-2">
                      <IconBadge Icon={TrendingUp} hue="pink" size={13} />
                      <span className="text-[10px] uppercase tracking-wide text-[#F9A8D4] font-bold">If you keep this up ({FREQ_OPTIONS.find(f => f.id === frequency)?.label.toLowerCase()})</span>
                    </div>
                    <div className="grid grid-cols-4 gap-1.5 mb-2">
                      {[["1 mo", suitability.projection.kg1mo], ["3 mo", suitability.projection.kg3mo], ["6 mo", suitability.projection.kg6mo], ["1 yr", suitability.projection.kg1yr]].map(([label, kg]) => (
                        <div key={label} className="text-center rounded-md py-1.5" style={{ background: "rgba(255,255,255,0.06)" }}>
                          <div className="text-[13px] font-bold text-white">+{kg}kg</div>
                          <div className="text-[9px] text-white/70 uppercase">{label}</div>
                        </div>
                      ))}
                    </div>
                    <p className="text-[11px] text-white/75 leading-snug">
                      Based on ~{suitability.calories} kcal/serving × your stated frequency, added on top of an otherwise balanced diet (~{suitability.projection.weeklyExtra} kcal/week extra). Your activity level ({suitability.projection.activity?.split(" ")[0] || "—"}) is already factored into your daily target above — staying active or reducing frequency both shrink this projection. This is a rough estimate, not a guarantee — individual metabolism varies.
                    </p>
                  </div>
                )}

                {suitability?.movement && (
                  <div className="mx-4 mt-2 rounded-lg px-3 py-3" style={{ background: "rgba(34,197,94,0.1)", border: "1px solid rgba(34,197,94,0.3)" }}>
                    <div className="flex items-center gap-2 mb-1.5">
                      <IconBadge Icon={Footprints} size={13} />
                      <span className="text-[10px] uppercase tracking-wide text-[#86EFAC] font-bold">Movement equivalent — just for context</span>
                    </div>
                    {suitability.movement.mode === "walk" ? (
                      <p className="text-[13px] text-white leading-snug">
                        You've said you don't currently work out — this serving is roughly <span className="font-bold text-[#86EFAC]">{suitability.movement.minutes} minutes</span> of brisk walking, based on your own weight.
                      </p>
                    ) : (
                      <p className="text-[13px] text-white leading-snug">
                        Since you already work out ({profile?.activity?.split(" ")[0]?.toLowerCase()} activity), this serving works out to about <span className="font-bold text-[#86EFAC]">{suitability.movement.minutes} extra minutes</span> at {suitability.movement.label} to offset it.
                      </p>
                    )}
                    <p className="text-[10px] text-white/70 mt-1.5">Purely informational — food isn't something to "earn" through exercise. Movement is good for you regardless of what you eat.</p>
                  </div>
                )}

                <div className="flex flex-col items-center pt-1 pb-2">
                  <ScoreGauge score={result.score} />
                  <div className="text-[13px] font-bold -mt-1" style={{ color: scoreColor(result.score) }}>{result.verdict || scoreBand(result.score)}</div>
                </div>

                {suitability && (
                  <div className="mx-4 mb-3 rounded-lg px-3 py-2.5" style={{ border: `1px solid ${suitability.color}55`, background: `${suitability.color}14` }}>
                    <div className="text-[11px] font-black uppercase tracking-wide" style={{ color: suitability.color }}>For you: {suitability.label}</div>
                    <div className="text-[12px] text-white mt-0.5 leading-snug">{suitability.message}</div>
                  </div>
                )}

                <div className="border-t border-white/15 mx-4" />
                <div className="px-4">{result.nutrients?.map((n, i) => <NutrientRow key={i} n={n} />)}</div>

                {result.whyCrave && (
                  <div className="px-4 pt-3">
                    <SectionHeader Icon={Repeat}>Why might I crave this?</SectionHeader>
                    <p className="text-[12px] text-white/85 leading-snug pl-1">{result.whyCrave}</p>
                  </div>
                )}

                {result.warnings?.length > 0 && (
                  <div className="px-4 pt-3">
                    <SectionHeader Icon={AlertTriangle}>Watch out</SectionHeader>
                    <ul className="space-y-1">{result.warnings.map((w, i) => <li key={i} className="text-[12px] text-white/85 pl-1">• {w}</li>)}</ul>
                  </div>
                )}

                {result.positives?.length > 0 && (
                  <div className="px-4 pt-3">
                    <SectionHeader Icon={CheckCircle2}>Positives</SectionHeader>
                    <ul className="space-y-1">{result.positives.map((p, i) => <li key={i} className="text-[12px] text-white/85 pl-1">• {p}</li>)}</ul>
                  </div>
                )}

                {result.alternatives?.length > 0 && (
                  <div className="px-4 pt-3">
                    <SectionHeader Icon={Lightbulb}>Better alternatives</SectionHeader>
                    <div className="space-y-2">
                      {result.alternatives.map((a, i) => (
                        <div key={i} className="text-[12px] leading-snug pl-1"><span className="font-bold text-white">{a.name}</span> <span className="text-white/70">— {a.reason}</span></div>
                      ))}
                    </div>
                  </div>
                )}

                {result.cautionFor?.length > 0 && (
                  <div className="px-4 pt-3 pb-4">
                    <SectionHeader Icon={Users}>Be extra cautious if you're</SectionHeader>
                    <ul className="space-y-1">{result.cautionFor.map((c, i) => <li key={i} className="text-[12px] text-white/85 pl-1">• {c}</li>)}</ul>
                  </div>
                )}
              </GlassCard>
            )}

            <GlassCard>
              <button onClick={() => setShowResponsible(!showResponsible)} className="w-full flex items-center justify-between px-4 py-3 text-[12px] font-bold text-white">
                <span className="flex items-center gap-2"><IconBadge Icon={ShieldCheck} hue="emerald" size={13} /> Responsible AI considerations</span>
                {showResponsible ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
              </button>
              {showResponsible && (
                <div className="px-4 pb-4 space-y-2.5 text-[12px] text-white/70 leading-snug">
                  <p><span className="font-bold text-white">Fairness — </span>Scoring thresholds are general nutrition guidance, not tuned to any one cuisine or diet.</p>
                  <p><span className="font-bold text-white">Transparency — </span>Every score shows its reasoning. Personal suitability (BMI, calorie budget, and weight-change projection) uses a fixed, clearly-labeled formula, not left to the AI to invent.</p>
                  <p><span className="font-bold text-white">Ethics — </span>Decision-support only, not medical advice. Never claims a food "causes disease" or is "addictive" without evidence.</p>
                  <p><span className="font-bold text-white">Privacy — </span>Profile and history are stored only for your use, never shared, and can be cleared anytime.</p>
                </div>
              )}
            </GlassCard>
            <p className="text-center text-[10px] text-white/70 mt-5">Not a medical device. For informational awareness only.</p>
          </>
        )}
      </div>
    </div>
  );
}
