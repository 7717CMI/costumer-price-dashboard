const fs = require("fs");
const path = require("path");

const statesByZone = {
  North: ["Rajasthan", "Uttar Pradesh", "Haryana", "Delhi"],
  South: ["Tamil Nadu", "Andhra Pradesh", "Karnataka", "Telangana"],
  East: ["Odisha", "West Bengal", "Jharkhand", "Bihar"],
  West: ["Gujarat", "Maharashtra", "Rajasthan", "Goa"],
  Central: ["Madhya Pradesh", "Chhattisgarh", "Uttar Pradesh", "Rajasthan"],
};

const projectTypes = ["Commercial", "Industrial", "Utility", "Government"];

const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
const monthIdx = {Jan:1,Feb:2,Mar:3,Apr:4,May:5,Jun:6,Jul:7,Aug:8,Sep:9,Oct:10,Nov:11,Dec:12};
const weeks = ["Week 1","Week 2","Week 3","Week 4"];

const developers = [
  "NTPC Ltd","Adani Green Energy","Tata Power Solar","Azure Power",
  "ReNew Power","Vikram Solar","Waaree Energies","NHPC Ltd",
  "SJVN Ltd","SECI","Hero Future Energies","Greenko Group",
  "Avaada Energy","O2 Power","JSW Energy","Amp Energy India",
  "Suzlon Energy","First Solar India","Canadian Solar India","Engie Solar India"
];

const epcProviders = [
  "Sterling & Wilson","Tata Power Solar","L&T Construction",
  "Vikram Solar","Waaree Energies","KEC International",
  "Mahindra Susten","BHEL","Thermax Ltd","Premier Energies"
];

const designations = ["Managing Director","CEO","VP - Projects","Head Solar Division","Director Operations","General Manager","Chief Engineer"];
const firstNames = ["Rajesh","Amit","Priya","Suresh","Anita","Vikram","Neha","Arun","Deepak","Kavita","Rohit","Sunita","Manoj","Meera","Sanjay","Pooja"];
const lastNames = ["Kumar","Sharma","Patel","Singh","Reddy","Gupta","Joshi","Mehta","Verma","Nair","Das","Rao","Mishra","Chauhan","Tiwari","Desai"];

// Capacity by project type (realistic ranges)
function randomCapacity(type, idx) {
  const r = Math.random();
  switch (type) {
    case "Commercial":  return 0.5 + r * 4.5;    // 0.5-5 MW (rooftop / small)
    case "Industrial":  return 2 + r * 13;        // 2-15 MW (factory / warehouse)
    case "Utility":     return 10 + r * 40;       // 10-50 MW (grid-scale)
    case "Government":  return 1 + r * 9;         // 1-10 MW (govt buildings / schemes)
    default: return 5;
  }
}

function addDays(dateStr, days) {
  const [y, m, d] = dateStr.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + days));
  return dt.toISOString().split("T")[0];
}

const records = [];
let counter = 0;
const zones = Object.keys(statesByZone);

for (const type of projectTypes) {
  for (const zone of zones) {
    for (const state of statesByZone[zone]) {
      for (const m of months) {
        for (const w of weeks) {
          counter++;
          const capacityMw = Math.round(randomCapacity(type, counter) * 10) / 10;
          const epcValue = Math.round(capacityMw * (3 + Math.random() * 2) * 10) / 10;

          const weekNum = parseInt(w.replace("Week ", ""));
          const day = Math.min(28, (weekNum - 1) * 7 + 1 + Math.floor(Math.random() * 7));
          const year = 2024 + (counter % 2);
          const mm = String(monthIdx[m]).padStart(2, "0");
          const dd = String(day).padStart(2, "0");
          const dateStr = `${year}-${mm}-${dd}`;

          const dev = developers[counter % developers.length];
          const fn = firstNames[counter % firstNames.length];
          const ln = lastNames[(counter + 3) % lastNames.length];

          records.push({
            projectNo: `PRJ-${String(counter).padStart(5, "0")}`,
            projectName: `${state} ${type} Solar Project ${counter}`,
            developer: dev,
            projectType: type,
            zone,
            stateDistrict: state,
            capacityMw,
            epcProvider: epcProviders[counter % epcProviders.length],
            estimatedEpcValue: epcValue,
            decisionMaker: `${fn} ${ln}`,
            designation: designations[counter % designations.length],
            contactNumber: `+91 ${String(9000000000 + Math.floor(Math.random() * 999999999))}`,
            email: `${fn.toLowerCase()}.${ln.toLowerCase()}@${dev.toLowerCase().replace(/[^a-z]/g, "").slice(0, 10)}.com`,
            tenderDate: dateStr,
            expectedStartDate: addDays(dateStr, 90),
            expectedCommissioningDate: addDays(dateStr, 365),
            currentStatus: "Awarded",
            remarks: `${type} solar project in ${state}`,
            tenderPassed: true,
            weekLabel: w,
          });
        }
      }
    }
  }
}

const outPath = path.join(__dirname, "..", "data", "dashboard-data.json");
fs.writeFileSync(outPath, JSON.stringify(records, null, 2));

const totalCap = records.reduce((s, r) => s + r.capacityMw, 0);
console.log(`Records: ${records.length}`);
console.log(`Project Types: ${projectTypes.length}`);
console.log(`Zones: ${zones.length}`);
console.log(`States: ${zones.reduce((s, z) => s + statesByZone[z].length, 0)}`);
console.log(`Total capacity: ${Math.round(totalCap).toLocaleString()} MW`);
console.log(`Avg capacity: ${(totalCap / records.length).toFixed(1)} MW`);
console.log(`File size: ${(fs.statSync(outPath).size / 1024 / 1024).toFixed(1)} MB`);

// Verify
function getMonth(r) {
  const m = parseInt(r.tenderDate.split("-")[1]);
  return months[m - 1];
}
let missing = 0;
for (const t of projectTypes) {
  for (const z of zones) {
    for (const st of statesByZone[z]) {
      for (const m of months) {
        for (const w of weeks) {
          if (!records.some(r => r.projectType === t && r.zone === z && r.stateDistrict === st && r.weekLabel === w && getMonth(r) === m))
            missing++;
        }
      }
    }
  }
}
console.log(`Missing combos: ${missing}`);
