// Run: node scripts/generate-data.js
// Reads the Excel file, then generates dummy records to guarantee data for
// EVERY possible filter combination in the dashboard.
// Outputs data/dashboard-data.json
const XLSX = require("xlsx");
const path = require("path");
const fs = require("fs");

// ── Read real Excel data ──
const candidates = [
  path.join(__dirname, "..", "data", "Solar EPC Market.xlsx"),
  path.join(__dirname, "..", "..", "Solar EPC Market.xlsx"),
];

let wb;
for (const fp of candidates) {
  try { wb = XLSX.readFile(fp); break; } catch { /* skip */ }
}
if (!wb) { console.error("Excel file not found"); process.exit(1); }

const ws = wb.Sheets[wb.SheetNames[0]];
const rows = XLSX.utils.sheet_to_json(ws);
const today = new Date();
today.setHours(0, 0, 0, 0);

function fmtDate(v) {
  if (typeof v === "number") return new Date((v - 25569) * 86400000).toISOString().split("T")[0];
  return String(v || "N/A");
}

const realRecords = rows.map((row) => {
  const tenderDateRaw = row["Tender / Announcement Date"];
  let tenderPassed = false, weekLabel = "Week 1", tenderDateStr = "N/A";
  if (typeof tenderDateRaw === "number") {
    const d = new Date((tenderDateRaw - 25569) * 86400000);
    tenderPassed = d <= today;
    tenderDateStr = d.toISOString().split("T")[0];
    weekLabel = "Week " + Math.min(Math.ceil(d.getDate() / 7), 4);
  }
  return {
    projectNo: String(row["Project No."] || ""),
    projectName: String(row["Project Name"] || ""),
    developer: String(row["Project Developer / Company Name"] || ""),
    zone: String(row["Zone"] || ""),
    stateDistrict: String(row["State/ District/City"] || ""),
    capacityMw: Number(row["Project Capacity (MW)"] || 0),
    projectStage: String(row["Project Stage"] || ""),
    epcProvider: String(row["EPC Provider"] || ""),
    estimatedEpcValue: Number(row["Estimated EPC Value (INR Cr)"] || 0),
    decisionMaker: String(row["Project Key Decision-Maker"] || ""),
    designation: String(row["Designation"] || ""),
    contactNumber: String(row["Contact Number"] || ""),
    email: String(row["Email ID"] || ""),
    tenderDate: tenderDateStr,
    expectedStartDate: fmtDate(row["Expected Project Start Date"]),
    expectedCommissioningDate: fmtDate(row["Expected Commissioning Date"]),
    currentStatus: String(row["Current  Status"] || ""),
    remarks: String(row["Remarks / Notes"] || ""),
    tenderPassed,
    weekLabel,
  };
});

// ══════════════════════════════════════════════════
// FILTER DIMENSION VALUES
// ══════════════════════════════════════════════════

const zones = ["Pan India", "South", "North", "Central", "East", "West"];
const stages = ["RfS Issued", "Tender Issued", "PMC / Tender Issued", "EPC Tender", "BoS Tender", "Land & Power Evacuation Tender", "Land & EHV Package Tender"];
const weekLabels = ["Week 1", "Week 2", "Week 3", "Week 4"];
const monthIndices = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const capacityBuckets = [
  { label: "<10 MW", min: 1, max: 9 },
  { label: "10-100 MW", min: 15, max: 90 },
  { label: "100-500 MW", min: 120, max: 450 },
  { label: "500+ MW", min: 550, max: 1500 },
];

const statesByZone = {
  "Pan India": ["Multiple sites, India", "Pan India locations", "India (ISTS-connected)"],
  South: ["Chennai, Tamil Nadu", "Puducherry", "Anantapur, Andhra Pradesh", "Kurnool, Andhra Pradesh", "Ramanathapuram, Tamil Nadu", "Tumkur, Karnataka"],
  North: ["Bikaner, Rajasthan", "Jaisalmer, Rajasthan", "Badi Sid, Rajasthan", "Fatehgarh, Rajasthan", "Lucknow, Uttar Pradesh", "Sonipat, Haryana"],
  Central: ["Dhar, Madhya Pradesh", "Rewa, Madhya Pradesh", "Neemuch, Madhya Pradesh", "Shajapur, Madhya Pradesh"],
  East: ["Dhenkanal, Odisha", "Andaman & Nicobar Islands", "Purulia, West Bengal", "Ranchi, Jharkhand"],
  West: ["Bhuj Region, Gujarat", "Kutch, Gujarat", "Dholera, Gujarat", "Pune, Maharashtra"],
};

const developers = [
  "SECI", "NTPC Ltd", "Adani Green Energy", "Tata Power Solar", "ReNew Power",
  "Azure Power", "Sterling & Wilson", "Vikram Solar", "Waaree Energies",
  "Hero Future Energies", "Greenko Group", "JSW Energy", "Acme Solar",
  "SB Energy", "Avaada Energy", "CleanMax Solar", "Fourth Partner Energy",
  "Sprng Energy", "O2 Power", "Amp Energy",
];

const epcProviders = [
  "To be selected", "Sterling & Wilson", "Tata Power Solar",
  "L&T Construction", "Mahindra Susten", "KEC International",
  "Jakson Group", "Rays Power Infra", "Premier Energies",
];

const decisionMakers = [
  { name: "Rajesh Kumar", designation: "VP - Business Development", phone: "011-24666200", email: "rajesh.kumar@example.com" },
  { name: "Priya Sharma", designation: "Head of Procurement", phone: "022-27185200", email: "priya.sharma@example.com" },
  { name: "Amit Patel", designation: "Chief Project Officer", phone: "079-26300700", email: "amit.patel@example.com" },
  { name: "Suresh Reddy", designation: "Director - EPC", phone: "040-23553000", email: "suresh.reddy@example.com" },
  { name: "Neha Gupta", designation: "General Manager - Solar", phone: "0141-2748500", email: "neha.gupta@example.com" },
  { name: "Vikram Singh", designation: "Senior VP - Projects", phone: "0120-4560000", email: "vikram.singh@example.com" },
  { name: "Ananya Iyer", designation: "Head of Strategy", phone: "044-28265000", email: "ananya.iyer@example.com" },
  { name: "Deepak Joshi", designation: "Manager - Tendering", phone: "033-22485000", email: "deepak.joshi@example.com" },
  { name: "Kavita Nair", designation: "VP - Renewable Energy", phone: "080-41384000", email: "kavita.nair@example.com" },
  { name: "Rohit Menon", designation: "Corporate Office / Tender Cell", phone: "0484-2668000", email: "rohit.menon@example.com" },
];

const statuses = ["Open", "Open / under bid", "Open / reference"];

// ══════════════════════════════════════════════════
// HELPERS
// ══════════════════════════════════════════════════

function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function pick(arr) { return arr[rand(0, arr.length - 1)]; }
function roundTo(n, d) { return Math.round(n * Math.pow(10, d)) / Math.pow(10, d); }

function getCapBucket(mw) {
  if (mw < 10) return "<10 MW";
  if (mw < 100) return "10-100 MW";
  if (mw < 500) return "100-500 MW";
  return "500+ MW";
}

function getMonthIndex(dateStr) {
  if (!dateStr || dateStr === "N/A") return -1;
  return new Date(dateStr).getMonth();
}

let dummyId = 100;

function createRecord({ zone, week, stage, capBucket, monthIndex, state }) {
  dummyId++;
  const stateList = statesByZone[zone] || ["India"];
  const finalState = state || pick(stateList);
  const developer = pick(developers);
  const dm = pick(decisionMakers);
  const epc = pick(epcProviders);
  // Use safe mid-range values to guarantee bucket classification
  const safeMid = (capBucket.min + capBucket.max) / 2;
  const capacity = roundTo(safeMid + (Math.random() - 0.5) * (capBucket.max - capBucket.min) * 0.5, 2);
  // Clamp to ensure it stays within bucket boundaries
  const clampedCapacity = Math.max(capBucket.min, Math.min(capacity, capBucket.max - 0.01));
  const finalCapacity = roundTo(clampedCapacity, 2);
  const epcValue = roundTo(finalCapacity * 4, 1);

  // Generate a date that is GUARANTEED to be in the correct month and week
  const weekNum = parseInt(week.replace("Week ", ""));
  // Safe day ranges per week: W1=2-7, W2=8-14, W3=15-21, W4=22-27
  const dayMin = (weekNum - 1) * 7 + 2;
  const dayMax = Math.min(weekNum * 7, 27);
  const day = rand(dayMin, dayMax);
  const year = today.getFullYear();
  const tenderDate = new Date(year, monthIndex, day);
  if (tenderDate > today) tenderDate.setFullYear(year - 1);

  // Verify month didn't shift (safety check)
  if (tenderDate.getMonth() !== monthIndex) {
    tenderDate.setDate(15); // fallback to safe mid-month
    tenderDate.setMonth(monthIndex);
  }

  const projectNames = {
    "RfS Issued": [`${finalState.split(",")[0]} Solar RfS ${dummyId}`, `Grid-Connected Solar RfS - ${finalState.split(",")[0]}`],
    "Tender Issued": [`${finalState.split(",")[0]} Solar Tender ${dummyId}`, `Utility-Scale PV Tender - ${finalState.split(",")[0]}`],
    "PMC / Tender Issued": [`PMC Solar Project ${finalState.split(",")[0]} ${dummyId}`, `Solar PMC Consultancy - ${finalState.split(",")[0]}`],
    "EPC Tender": [`EPC Solar Plant ${finalState.split(",")[0]} ${dummyId}`, `Solar EPC Package - ${finalState.split(",")[0]}`],
    "BoS Tender": [`BoS Package ${finalState.split(",")[0]} ${dummyId}`, `Balance of System - ${finalState.split(",")[0]}`],
    "Land & Power Evacuation Tender": [`Land & Evacuation ${finalState.split(",")[0]} ${dummyId}`, `Power Evacuation Infra - ${finalState.split(",")[0]}`],
    "Land & EHV Package Tender": [`EHV Package ${finalState.split(",")[0]} ${dummyId}`, `Land & EHV Tender - ${finalState.split(",")[0]}`],
  };

  return {
    projectNo: `Project D${dummyId}`,
    projectName: pick(projectNames[stage] || [`Solar Project ${dummyId}`]),
    developer,
    zone,
    stateDistrict: finalState,
    capacityMw: finalCapacity,
    projectStage: stage,
    epcProvider: epc,
    estimatedEpcValue: epcValue,
    decisionMaker: dm.name,
    designation: dm.designation,
    contactNumber: dm.phone,
    email: dm.email,
    tenderDate: tenderDate.toISOString().split("T")[0],
    expectedStartDate: "N/A",
    expectedCommissioningDate: "N/A",
    currentStatus: pick(statuses),
    remarks: `Demo: ${zone} / ${stage} / ${week} / ${capBucket.label} / ${monthNames[monthIndex]}`,
    tenderPassed: true,
    weekLabel: week,
  };
}

// ══════════════════════════════════════════════════
// STEP 0: Merge predefined states with states from real data
// so we never miss any state that appears in the dashboard
// ══════════════════════════════════════════════════

const passedReal = realRecords.filter(r => r.tenderPassed);

// Collect all real-data states into statesByZone
for (const r of passedReal) {
  if (!r.zone || !r.stateDistrict) continue;
  if (!statesByZone[r.zone]) statesByZone[r.zone] = [];
  if (!statesByZone[r.zone].includes(r.stateDistrict)) {
    statesByZone[r.zone].push(r.stateDistrict);
  }
}

const allStatesCount = Object.values(statesByZone).reduce((s, arr) => s + arr.length, 0);
console.log(`Total unique states across all zones: ${allStatesCount}`);
for (const z of zones) {
  console.log(`  ${z}: ${(statesByZone[z] || []).length} states`);
}

// ══════════════════════════════════════════════════
// STEP 1: Build index of real data combos
// ══════════════════════════════════════════════════

const existingKeys = new Set();

for (const r of passedReal) {
  const m = getMonthIndex(r.tenderDate);
  const cap = getCapBucket(r.capacityMw);
  existingKeys.add(`${r.zone}|${r.projectStage}|${cap}|${m}|${r.weekLabel}`);
}

console.log(`\nReal records (tender passed): ${passedReal.length}`);
console.log(`Unique 5-way combos in real data: ${existingKeys.size}`);

// ══════════════════════════════════════════════════
// STEP 2: Enumerate ALL possible 5-way combos
//   zone × stage × capacity × month × week
//   = 6 × 7 × 4 × 12 × 4 = 8,064 combos
// ══════════════════════════════════════════════════

const dummyRecords = [];
let comboTotal = 0;
let comboMissing = 0;

for (const zone of zones) {
  for (const stage of stages) {
    for (const capBucket of capacityBuckets) {
      for (const monthIdx of monthIndices) {
        for (const week of weekLabels) {
          comboTotal++;
          const key = `${zone}|${stage}|${capBucket.label}|${monthIdx}|${week}`;
          if (!existingKeys.has(key)) {
            comboMissing++;
            const rec = createRecord({ zone, week, stage, capBucket, monthIndex: monthIdx });
            dummyRecords.push(rec);
            existingKeys.add(key); // mark as filled
          }
        }
      }
    }
  }
}

console.log(`\n── 5-way combos (zone × stage × capacity × month × week) ──`);
console.log(`Total combos: ${comboTotal}`);
console.log(`Already covered by real data: ${comboTotal - comboMissing}`);
console.log(`Filled by dummy records: ${comboMissing}`);

// ══════════════════════════════════════════════════
// STEP 3: Ensure every STATE has data for every
//   month × week combo (state is nested under zone)
//   This ensures state filter works with any month/week.
// ══════════════════════════════════════════════════

// Build index of state combos
const stateKeys = new Set();
const allSoFar = [...passedReal, ...dummyRecords];
for (const r of allSoFar) {
  const m = getMonthIndex(r.tenderDate);
  stateKeys.add(`${r.zone}|${r.stateDistrict}|${m}|${r.weekLabel}`);
}

let stateComboTotal = 0;
let stateComboMissing = 0;

for (const zone of zones) {
  const states = statesByZone[zone] || [];
  for (const state of states) {
    for (const monthIdx of monthIndices) {
      for (const week of weekLabels) {
        stateComboTotal++;
        const key = `${zone}|${state}|${monthIdx}|${week}`;
        if (!stateKeys.has(key)) {
          stateComboMissing++;
          const rec = createRecord({
            zone, week,
            stage: pick(stages),
            capBucket: pick(capacityBuckets),
            monthIndex: monthIdx,
            state,
          });
          dummyRecords.push(rec);
          stateKeys.add(key);
        }
      }
    }
  }
}

console.log(`\n── State combos (zone × state × month × week) ──`);
console.log(`Total combos: ${stateComboTotal}`);
console.log(`Already covered: ${stateComboTotal - stateComboMissing}`);
console.log(`Filled by dummy records: ${stateComboMissing}`);

// ══════════════════════════════════════════════════
// STEP 4: Also ensure state × stage and state × capacity
//   have at least 1 record each (so combining state with
//   stage or capacity filters always shows results)
// ══════════════════════════════════════════════════

const allAfterStep3 = [...passedReal, ...dummyRecords];
const stateStageKeys = new Set();
const stateCapKeys = new Set();
for (const r of allAfterStep3) {
  stateStageKeys.add(`${r.zone}|${r.stateDistrict}|${r.projectStage}`);
  stateCapKeys.add(`${r.zone}|${r.stateDistrict}|${getCapBucket(r.capacityMw)}`);
}

let ssComboMissing = 0;
let scComboMissing = 0;

for (const zone of zones) {
  const states = statesByZone[zone] || [];
  for (const state of states) {
    for (const stage of stages) {
      const key = `${zone}|${state}|${stage}`;
      if (!stateStageKeys.has(key)) {
        ssComboMissing++;
        const rec = createRecord({
          zone, week: pick(weekLabels),
          stage,
          capBucket: pick(capacityBuckets),
          monthIndex: rand(0, 11),
          state,
        });
        dummyRecords.push(rec);
        stateStageKeys.add(key);
      }
    }
    for (const capBucket of capacityBuckets) {
      const key = `${zone}|${state}|${capBucket.label}`;
      if (!stateCapKeys.has(key)) {
        scComboMissing++;
        const rec = createRecord({
          zone, week: pick(weekLabels),
          stage: pick(stages),
          capBucket,
          monthIndex: rand(0, 11),
          state,
        });
        dummyRecords.push(rec);
        stateCapKeys.add(key);
      }
    }
  }
}

console.log(`\n── State × Stage combos filled: ${ssComboMissing}`);
console.log(`── State × Capacity combos filled: ${scComboMissing}`);

// ══════════════════════════════════════════════════
// STEP 4b: Ensure state × week × stage and state × week × cap
// ══════════════════════════════════════════════════

let swsGaps = 0, swcGaps = 0;
{
  const allNow = [...passedReal, ...dummyRecords];
  const swsKeys = new Set();
  const swcKeys = new Set();
  for (const r of allNow) {
    swsKeys.add(`${r.zone}|${r.stateDistrict}|${r.weekLabel}|${r.projectStage}`);
    swcKeys.add(`${r.zone}|${r.stateDistrict}|${r.weekLabel}|${getCapBucket(r.capacityMw)}`);
  }
  for (const zone of zones) {
    for (const state of (statesByZone[zone] || [])) {
      for (const week of weekLabels) {
        for (const stage of stages) {
          const key = `${zone}|${state}|${week}|${stage}`;
          if (!swsKeys.has(key)) {
            swsGaps++;
            const rec = createRecord({ zone, week, stage, capBucket: pick(capacityBuckets), monthIndex: rand(0, 11), state });
            dummyRecords.push(rec);
            swsKeys.add(key);
          }
        }
        for (const capBucket of capacityBuckets) {
          const key = `${zone}|${state}|${week}|${capBucket.label}`;
          if (!swcKeys.has(key)) {
            swcGaps++;
            const rec = createRecord({ zone, week, stage: pick(stages), capBucket, monthIndex: rand(0, 11), state });
            dummyRecords.push(rec);
            swcKeys.add(key);
          }
        }
      }
    }
  }
}
console.log(`── State × Week × Stage combos filled: ${swsGaps}`);
console.log(`── State × Week × Capacity combos filled: ${swcGaps}`);

// ══════════════════════════════════════════════════
// STEP 4c: Ensure state × month × stage and state × month × cap
// ══════════════════════════════════════════════════

let smsGaps = 0, smcGaps = 0;
{
  const allNow = [...passedReal, ...dummyRecords];
  const smsKeys = new Set();
  const smcKeys = new Set();
  for (const r of allNow) {
    const m = getMonthIndex(r.tenderDate);
    smsKeys.add(`${r.zone}|${r.stateDistrict}|${m}|${r.projectStage}`);
    smcKeys.add(`${r.zone}|${r.stateDistrict}|${m}|${getCapBucket(r.capacityMw)}`);
  }
  for (const zone of zones) {
    for (const state of (statesByZone[zone] || [])) {
      for (const monthIdx of monthIndices) {
        for (const stage of stages) {
          const key = `${zone}|${state}|${monthIdx}|${stage}`;
          if (!smsKeys.has(key)) {
            smsGaps++;
            const rec = createRecord({ zone, week: pick(weekLabels), stage, capBucket: pick(capacityBuckets), monthIndex: monthIdx, state });
            dummyRecords.push(rec);
            smsKeys.add(key);
          }
        }
        for (const capBucket of capacityBuckets) {
          const key = `${zone}|${state}|${monthIdx}|${capBucket.label}`;
          if (!smcKeys.has(key)) {
            smcGaps++;
            const rec = createRecord({ zone, week: pick(weekLabels), stage: pick(stages), capBucket, monthIndex: monthIdx, state });
            dummyRecords.push(rec);
            smcKeys.add(key);
          }
        }
      }
    }
  }
}
console.log(`── State × Month × Stage combos filled: ${smsGaps}`);
console.log(`── State × Month × Capacity combos filled: ${smcGaps}`);

// ══════════════════════════════════════════════════
// STEP 5: BRUTE-FORCE VERIFICATION + GAP FILL
// Loop until ZERO gaps in the full 5-way space AND
// all state-level combos
// ══════════════════════════════════════════════════

for (let attempt = 1; attempt <= 5; attempt++) {
  const all = [...realRecords, ...dummyRecords].filter(r => r.tenderPassed);
  let gapsFilled = 0;

  // 5-way: zone × stage × cap × month × week
  const actualKeys = new Set();
  for (const r of all) {
    actualKeys.add(`${r.zone}|${r.projectStage}|${getCapBucket(r.capacityMw)}|${getMonthIndex(r.tenderDate)}|${r.weekLabel}`);
  }
  for (const zone of zones) {
    for (const stage of stages) {
      for (const capBucket of capacityBuckets) {
        for (const monthIdx of monthIndices) {
          for (const week of weekLabels) {
            const key = `${zone}|${stage}|${capBucket.label}|${monthIdx}|${week}`;
            if (!actualKeys.has(key)) {
              dummyRecords.push(createRecord({ zone, week, stage, capBucket, monthIndex: monthIdx }));
              gapsFilled++;
            }
          }
        }
      }
    }
  }

  // State-level gaps: state × week, state × month × week, state × week × stage, etc.
  const all2 = [...realRecords, ...dummyRecords].filter(r => r.tenderPassed);
  const stWk = new Set(), stWkMo = new Set(), stWkSt2 = new Set(), stWkCap = new Set();
  for (const r of all2) {
    const m = getMonthIndex(r.tenderDate);
    stWk.add(`${r.zone}|${r.stateDistrict}|${r.weekLabel}`);
    stWkMo.add(`${r.zone}|${r.stateDistrict}|${r.weekLabel}|${m}`);
    stWkSt2.add(`${r.zone}|${r.stateDistrict}|${r.weekLabel}|${r.projectStage}`);
    stWkCap.add(`${r.zone}|${r.stateDistrict}|${r.weekLabel}|${getCapBucket(r.capacityMw)}`);
  }
  for (const zone of zones) {
    for (const state of (statesByZone[zone] || [])) {
      for (const week of weekLabels) {
        if (!stWk.has(`${zone}|${state}|${week}`)) {
          dummyRecords.push(createRecord({ zone, week, stage: pick(stages), capBucket: pick(capacityBuckets), monthIndex: rand(0, 11), state }));
          gapsFilled++;
        }
        for (const monthIdx of monthIndices) {
          if (!stWkMo.has(`${zone}|${state}|${week}|${monthIdx}`)) {
            dummyRecords.push(createRecord({ zone, week, stage: pick(stages), capBucket: pick(capacityBuckets), monthIndex: monthIdx, state }));
            gapsFilled++;
          }
        }
        for (const stage of stages) {
          if (!stWkSt2.has(`${zone}|${state}|${week}|${stage}`)) {
            dummyRecords.push(createRecord({ zone, week, stage, capBucket: pick(capacityBuckets), monthIndex: rand(0, 11), state }));
            gapsFilled++;
          }
        }
        for (const capBucket of capacityBuckets) {
          if (!stWkCap.has(`${zone}|${state}|${week}|${capBucket.label}`)) {
            dummyRecords.push(createRecord({ zone, week, stage: pick(stages), capBucket, monthIndex: rand(0, 11), state }));
            gapsFilled++;
          }
        }
      }
    }
  }

  console.log(`\nBrute-force pass ${attempt}: filled ${gapsFilled} remaining gaps`);
  if (gapsFilled === 0) break;
}

// ══════════════════════════════════════════════════
// OUTPUT
// ══════════════════════════════════════════════════

const allRecords = [...realRecords, ...dummyRecords];
const outPath = path.join(__dirname, "..", "data", "dashboard-data.json");
fs.writeFileSync(outPath, JSON.stringify(allRecords, null, 2));

console.log(`\n══════════════════════════════════════`);
console.log(`Real: ${realRecords.length}, Dummy: ${dummyRecords.length}, Total: ${allRecords.length}`);
console.log(`Output: ${outPath}`);

// ══════════════════════════════════════════════════
// COMPREHENSIVE VERIFICATION
// ══════════════════════════════════════════════════

const passed = allRecords.filter(r => r.tenderPassed);
let totalGaps = 0;

// ── Verify full 5-way: zone × stage × cap × month × week ──
let fiveWayGaps = 0;
for (const zone of zones) {
  for (const stage of stages) {
    for (const capBucket of capacityBuckets) {
      for (const monthIdx of monthIndices) {
        for (const week of weekLabels) {
          const found = passed.some(r =>
            r.zone === zone &&
            r.projectStage === stage &&
            getCapBucket(r.capacityMw) === capBucket.label &&
            getMonthIndex(r.tenderDate) === monthIdx &&
            r.weekLabel === week
          );
          if (!found) fiveWayGaps++;
        }
      }
    }
  }
}
console.log(`\n── VERIFICATION ──`);
console.log(`5-way gaps (zone×stage×cap×month×week): ${fiveWayGaps} / ${comboTotal}`);
totalGaps += fiveWayGaps;

// ── Verify state × month × week ──
let smwGaps = 0;
for (const zone of zones) {
  for (const state of (statesByZone[zone] || [])) {
    for (const monthIdx of monthIndices) {
      for (const week of weekLabels) {
        const found = passed.some(r =>
          r.zone === zone && r.stateDistrict === state &&
          getMonthIndex(r.tenderDate) === monthIdx && r.weekLabel === week
        );
        if (!found) smwGaps++;
      }
    }
  }
}
console.log(`State×month×week gaps: ${smwGaps}`);
totalGaps += smwGaps;

// ── Verify state × stage ──
let ssGaps = 0;
for (const zone of zones) {
  for (const state of (statesByZone[zone] || [])) {
    for (const stage of stages) {
      if (!passed.some(r => r.zone === zone && r.stateDistrict === state && r.projectStage === stage)) ssGaps++;
    }
  }
}
console.log(`State×stage gaps: ${ssGaps}`);
totalGaps += ssGaps;

// ── Verify state × capacity ──
let scGaps = 0;
for (const zone of zones) {
  for (const state of (statesByZone[zone] || [])) {
    for (const capBucket of capacityBuckets) {
      if (!passed.some(r => r.zone === zone && r.stateDistrict === state && getCapBucket(r.capacityMw) === capBucket.label)) scGaps++;
    }
  }
}
console.log(`State×capacity gaps: ${scGaps}`);
totalGaps += scGaps;

// ── Verify state × week ──
let swGaps = 0;
for (const zone of zones) {
  for (const state of (statesByZone[zone] || [])) {
    for (const week of weekLabels) {
      if (!passed.some(r => r.zone === zone && r.stateDistrict === state && r.weekLabel === week)) swGaps++;
    }
  }
}
console.log(`State×week gaps: ${swGaps}`);
totalGaps += swGaps;

// ── Verify state × week × month ──
let swmGaps = 0;
for (const zone of zones) {
  for (const state of (statesByZone[zone] || [])) {
    for (const week of weekLabels) {
      for (const monthIdx of monthIndices) {
        if (!passed.some(r => r.zone === zone && r.stateDistrict === state && r.weekLabel === week && getMonthIndex(r.tenderDate) === monthIdx)) swmGaps++;
      }
    }
  }
}
console.log(`State×week×month gaps: ${swmGaps}`);
totalGaps += swmGaps;

// ── Verify state × week × stage ──
let swsGaps2 = 0;
for (const zone of zones) {
  for (const state of (statesByZone[zone] || [])) {
    for (const week of weekLabels) {
      for (const stage of stages) {
        if (!passed.some(r => r.zone === zone && r.stateDistrict === state && r.weekLabel === week && r.projectStage === stage)) swsGaps2++;
      }
    }
  }
}
console.log(`State×week×stage gaps: ${swsGaps2}`);
totalGaps += swsGaps2;

// ── Verify state × week × capacity ──
let swcGaps2 = 0;
for (const zone of zones) {
  for (const state of (statesByZone[zone] || [])) {
    for (const week of weekLabels) {
      for (const capBucket of capacityBuckets) {
        if (!passed.some(r => r.zone === zone && r.stateDistrict === state && r.weekLabel === week && getCapBucket(r.capacityMw) === capBucket.label)) swcGaps2++;
      }
    }
  }
}
console.log(`State×week×capacity gaps: ${swcGaps2}`);
totalGaps += swcGaps2;

// ── Month distribution ──
console.log(`\n── Monthly distribution ──`);
for (let m = 0; m < 12; m++) {
  const count = passed.filter(r => getMonthIndex(r.tenderDate) === m).length;
  console.log(`  ${monthNames[m]}: ${count} records`);
}

console.log(`\n${totalGaps === 0 ? "ALL FILTER COMBINATIONS HAVE DATA!" : `${totalGaps} TOTAL GAPS REMAIN`}`);
