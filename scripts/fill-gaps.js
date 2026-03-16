const fs = require("fs");
const path = require("path");

const dataPath = path.join(__dirname, "..", "data", "dashboard-data.json");
const data = require(dataPath);

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const monthNum = { Jan:0, Feb:1, Mar:2, Apr:3, May:4, Jun:5, Jul:6, Aug:7, Sep:8, Oct:9, Nov:10, Dec:11 };
const weeks = ["Week 1","Week 2","Week 3","Week 4"];
const zones = [...new Set(data.map(r => r.zone))].sort();
const stages = [...new Set(data.map(r => r.projectStage))].sort();
const capRanges = [
  { label: "<10 MW", min: 1, max: 9 },
  { label: "10-100 MW", min: 15, max: 90 },
  { label: "100-500 MW", min: 120, max: 450 },
  { label: "500+ MW", min: 550, max: 1200 },
];

function getMonth(r) {
  if (!r.tenderDate || r.tenderDate === "N/A") return null;
  return new Date(r.tenderDate).toLocaleString("en", { month: "short" });
}

// Build set of existing combos
const existing = new Set();
data.forEach(r => {
  const m = getMonth(r);
  if (m) existing.add(`${r.zone}|${r.stateDistrict}|${r.projectStage}|${m}|${r.weekLabel}`);
});

// Sample records per zone×state for realistic field values
const sampleByZoneState = {};
data.forEach(r => {
  const key = `${r.zone}|${r.stateDistrict}`;
  if (!sampleByZoneState[key]) sampleByZoneState[key] = r;
});

const developers = [
  "NTPC Ltd", "Adani Green Energy", "Tata Power Solar", "Azure Power",
  "ReNew Power", "Vikram Solar", "Waaree Energies", "Sterling & Wilson",
  "NHPC Ltd", "SJVN Ltd", "SECI", "GUVNL", "MSEDCL", "KSEB",
  "Hero Future Energies", "Greenko Group", "Avaada Energy", "O2 Power",
  "JSW Energy", "Amp Energy India"
];

const epcProviders = [
  "Sterling & Wilson", "Tata Power Solar", "L&T Construction", "Vikram Solar",
  "Waaree Energies", "KEC International", "Mahindra Susten", "BHEL",
  "Thermax Ltd", "Premier Energies"
];

const statuses = ["Open", "Under Review", "Bid Submitted", "Awarded"];
const designations = ["MD", "CEO", "VP Operations", "Head - Solar", "Director", "GM Projects", "Chief Engineer"];

let counter = data.length;
const newRecords = [];
let capIdx = 0;

for (const z of zones) {
  const states = [...new Set(data.filter(r => r.zone === z).map(r => r.stateDistrict))];
  for (const st of states) {
    for (const s of stages) {
      for (const m of months) {
        for (const w of weeks) {
          const key = `${z}|${st}|${s}|${m}|${w}`;
          if (existing.has(key)) continue;

          counter++;
          const cap = capRanges[capIdx % 4];
          capIdx++;
          const capacityMw = cap.min + Math.floor(Math.random() * (cap.max - cap.min));
          const epcValue = Math.round(capacityMw * (3.5 + Math.random() * 2) * 10) / 10;

          // Generate a plausible date in the right month
          const year = 2024 + Math.floor(Math.random() * 2); // 2024 or 2025
          const weekNum = parseInt(w.replace("Week ", ""));
          const day = Math.min(28, (weekNum - 1) * 7 + 1 + Math.floor(Math.random() * 7));
          const dateStr = new Date(year, monthNum[m], day).toISOString().split("T")[0];

          const sample = sampleByZoneState[`${z}|${st}`] || data[0];
          const dev = developers[counter % developers.length];
          const epc = epcProviders[counter % epcProviders.length];

          newRecords.push({
            projectNo: `PRJ-${String(counter).padStart(5, "0")}`,
            projectName: `${st} ${s.split(" ")[0]} Solar Project ${counter}`,
            developer: dev,
            zone: z,
            stateDistrict: st,
            capacityMw,
            projectStage: s,
            epcProvider: epc,
            estimatedEpcValue: epcValue,
            decisionMaker: `${["Rajesh","Amit","Priya","Suresh","Anita","Vikram","Neha","Arun"][counter%8]} ${["Kumar","Sharma","Patel","Singh","Reddy","Gupta","Joshi","Mehta"][counter%8]}`,
            designation: designations[counter % designations.length],
            contactNumber: `+91 ${9000000000 + Math.floor(Math.random() * 999999999)}`,
            email: `contact${counter}@${dev.toLowerCase().replace(/[^a-z]/g, "")}.com`,
            tenderDate: dateStr,
            expectedStartDate: new Date(new Date(dateStr).getTime() + 90 * 86400000).toISOString().split("T")[0],
            expectedCommissioningDate: new Date(new Date(dateStr).getTime() + 365 * 86400000).toISOString().split("T")[0],
            currentStatus: statuses[counter % statuses.length],
            remarks: `${s} project in ${st}`,
            tenderPassed: true,
            weekLabel: w,
          });
        }
      }
    }
  }
}

console.log(`Existing records: ${data.length}`);
console.log(`New records to add: ${newRecords.length}`);
console.log(`Total: ${data.length + newRecords.length}`);

const allData = [...data, ...newRecords];
fs.writeFileSync(dataPath, JSON.stringify(allData, null, 2));
console.log("Data written successfully.");

// Verify
const verify = require(dataPath);
let stillMissing = 0;
for (const z of zones) {
  const states = [...new Set(verify.filter(r => r.zone === z).map(r => r.stateDistrict))];
  for (const st of states) {
    for (const s of stages) {
      for (const m of months) {
        for (const w of weeks) {
          const has = verify.some(r => r.zone === z && r.stateDistrict === st && r.projectStage === s && r.weekLabel === w && getMonth(r) === m);
          if (!has) stillMissing++;
        }
      }
    }
  }
}
console.log(`Verification - still missing: ${stillMissing}`);
