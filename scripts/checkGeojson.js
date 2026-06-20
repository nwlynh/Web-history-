const fs = require("fs");
const path = require("path");

const geojsonPath = path.join(__dirname, "../map/final_1.geojson");

const g = JSON.parse(fs.readFileSync(geojsonPath, "utf8"));

console.log("File:", geojsonPath);
console.log("type =", g.type);
console.log("features =", g.features?.length);

const rows = {};

for (const f of g.features || []) {
  const p = f.properties || {};

  const key =
    "layer=" + (p.layer || "NO_LAYER") +
    " | loai=" + (p.loai || "NO_LOAI") +
    " | fill=" + (p.fill || "NO_FILL") +
    " | fill-opacity=" + (p["fill-opacity"] ?? "NO_FILL_OPACITY") +
    " | stroke=" + (p.stroke || "NO_STROKE") +
    " | stroke-width=" + (p["stroke-width"] ?? "NO_STROKE_WIDTH");

  rows[key] = (rows[key] || 0) + 1;
}

console.table(
  Object.entries(rows).map(([style, count]) => ({
    count,
    style
  }))
);

const demo = g.features?.find(f => {
  const p = f.properties || {};
  return String(p.layer || "").includes("demo_3") ||
         String(p.loai || "").includes("khung") ||
         String(p.fill || "").toLowerCase() === "#ffffff";
});

console.log("Sample feature 0:");
console.log(g.features?.[0]?.properties);

console.log("Sample demo_3 / khung trắng:");
console.log(demo ? demo.properties : "Không tìm thấy demo_3 / khung trắng");