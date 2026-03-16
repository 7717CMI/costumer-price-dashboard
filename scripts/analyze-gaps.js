// Run: node scripts/analyze-gaps.js
// Analyzes dashboard-data.json for filter combination gaps (zero-record combos)
const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "..", "data", "dashboard-data.json");
const allRecords = JSON.parse(fs.readFileSync(dataPath, "utf-8"));

// Only tenderPassed === true
const records = allRecords.filter((r) => r.tenderPassed === true);
console.log(`Total records: ${allRecords.length}`);
console.log(`Records with tenderPassed=true: ${records.length}\n`);

// ── Dimension definitions ──

// Zones: derive from data
const zones = [...new Set(records.map((r) => r.zone).filter(Boolean))].sort();

// States per zone
const statesByZone = {};
for (const z of zones) {
  statesByZone[z] = [
    ...new Set(records.filter((r) => r.zone === z).map((r) => r.stateDistrict).filter(Boolean)),
  ].sort();
}

// Project stages
const stages = [...new Set(records.map((r) => r.projectStage).filter(Boolean))].sort();

// Capacity buckets
function getCapBucket(mw) {
  if (mw < 10) return "<10 MW";
  if (mw < 100) return "10-100 MW";
  if (mw < 500) return "100-500 MW";
  return "500+ MW";
}
const capBuckets = ["<10 MW", "10-100 MW", "100-500 MW", "500+ MW"];

// Months
const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
function getMonth(r) {
  if (!r.tenderDate || r.tenderDate === "N/A") return null;
  const d = new Date(r.tenderDate);
  return monthNames[d.getMonth()];
}

// Weeks
const weekLabels = [...new Set(records.map((r) => r.weekLabel).filter(Boolean))].sort((a, b) => {
  return Number(a.replace("Week ", "")) - Number(b.replace("Week ", ""));
});

// Print dimensions
console.log("=== FILTER DIMENSIONS ===");
console.log(`Zones (${zones.length}):`, zones.join(", "));
for (const z of zones) {
  console.log(`  States in "${z}" (${statesByZone[z].length}):`, statesByZone[z].join(", "));
}
console.log(`Project Stages (${stages.length}):`, stages.join(", "));
console.log(`Capacity Buckets (${capBuckets.length}):`, capBuckets.join(", "));
console.log(`Months (${monthNames.length}):`, monthNames.join(", "));
console.log(`Week Labels (${weekLabels.length}):`, weekLabels.join(", "));
console.log("");

// ── Gap analysis ──
const gapCategories = {};

function checkGaps(categoryName, combos) {
  // combos: array of { label: string, count: number }
  const gaps = combos.filter((c) => c.count === 0);
  gapCategories[categoryName] = { total: combos.length, gaps: gaps.length };
  if (gaps.length > 0) {
    console.log(`\n--- ${categoryName} (${gaps.length} gaps out of ${combos.length} combos) ---`);
    for (const g of gaps) {
      console.log(`  [GAP] ${g.label}`);
    }
  } else {
    console.log(`\n--- ${categoryName}: NO GAPS (${combos.length} combos all have data) ---`);
  }
}

// Helper to count matching records
function count(filterFn) {
  return records.filter(filterFn).length;
}

// 1. Zone x Month
checkGaps(
  "Zone x Month",
  zones.flatMap((z) =>
    monthNames.map((m) => ({
      label: `${z} × ${m}`,
      count: count((r) => r.zone === z && getMonth(r) === m),
    }))
  )
);

// 2. Zone x Week
checkGaps(
  "Zone x Week",
  zones.flatMap((z) =>
    weekLabels.map((w) => ({
      label: `${z} × ${w}`,
      count: count((r) => r.zone === z && r.weekLabel === w),
    }))
  )
);

// 3. Zone x Stage
checkGaps(
  "Zone x Stage",
  zones.flatMap((z) =>
    stages.map((s) => ({
      label: `${z} × ${s}`,
      count: count((r) => r.zone === z && r.projectStage === s),
    }))
  )
);

// 4. Zone x Capacity Bucket
checkGaps(
  "Zone x Capacity Bucket",
  zones.flatMap((z) =>
    capBuckets.map((cb) => ({
      label: `${z} × ${cb}`,
      count: count((r) => r.zone === z && getCapBucket(r.capacityMw) === cb),
    }))
  )
);

// 5. Zone x State
checkGaps(
  "Zone x State",
  zones.flatMap((z) =>
    statesByZone[z].map((st) => ({
      label: `${z} × ${st}`,
      count: count((r) => r.zone === z && r.stateDistrict === st),
    }))
  )
);

// 6. Month x Capacity Bucket
checkGaps(
  "Month x Capacity Bucket",
  monthNames.flatMap((m) =>
    capBuckets.map((cb) => ({
      label: `${m} × ${cb}`,
      count: count((r) => getMonth(r) === m && getCapBucket(r.capacityMw) === cb),
    }))
  )
);

// 7. Month x Stage
checkGaps(
  "Month x Stage",
  monthNames.flatMap((m) =>
    stages.map((s) => ({
      label: `${m} × ${s}`,
      count: count((r) => getMonth(r) === m && r.projectStage === s),
    }))
  )
);

// 8. Month x Week
checkGaps(
  "Month x Week",
  monthNames.flatMap((m) =>
    weekLabels.map((w) => ({
      label: `${m} × ${w}`,
      count: count((r) => getMonth(r) === m && r.weekLabel === w),
    }))
  )
);

// 9. Zone x Month x Capacity Bucket
checkGaps(
  "Zone x Month x Capacity Bucket",
  zones.flatMap((z) =>
    monthNames.flatMap((m) =>
      capBuckets.map((cb) => ({
        label: `${z} × ${m} × ${cb}`,
        count: count((r) => r.zone === z && getMonth(r) === m && getCapBucket(r.capacityMw) === cb),
      }))
    )
  )
);

// 10. Zone x Month x Stage
checkGaps(
  "Zone x Month x Stage",
  zones.flatMap((z) =>
    monthNames.flatMap((m) =>
      stages.map((s) => ({
        label: `${z} × ${m} × ${s}`,
        count: count((r) => r.zone === z && getMonth(r) === m && r.projectStage === s),
      }))
    )
  )
);

// ── Summary ──
console.log("\n\n========================================");
console.log("          GAP SUMMARY");
console.log("========================================");
let totalGaps = 0;
let totalCombos = 0;
for (const [cat, info] of Object.entries(gapCategories)) {
  const pct = ((info.gaps / info.total) * 100).toFixed(1);
  console.log(`  ${cat}: ${info.gaps} gaps / ${info.total} combos (${pct}% empty)`);
  totalGaps += info.gaps;
  totalCombos += info.total;
}
console.log("----------------------------------------");
console.log(`  TOTAL: ${totalGaps} gaps / ${totalCombos} combos (${((totalGaps / totalCombos) * 100).toFixed(1)}% empty)`);
console.log("========================================");
