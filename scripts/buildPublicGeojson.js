const fs = require("fs");
const path = require("path");

const inputFile = path.join(__dirname, "../map/final_1.geojson");
const outputDir = path.join(__dirname, "../public/data");
const outputFile = path.join(outputDir, "final_1_styled.geojson");

if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

const geojson = JSON.parse(fs.readFileSync(inputFile, "utf8"));

geojson.features = geojson.features.map(feature => {
  const p = feature.properties || {};
  const layer = String(p.layer || "");

  const isDemo = layer.includes("demo_3");
  const isDaiViet = layer.includes("dai_viet_1159");

  feature.properties = {
    ...p,

    // màu nền polygon
    fill: isDemo ? "#ffffff" : (p.fill || "#ffff66"),

    // độ đậm màu nền
    "fill-opacity": isDemo ? 1 : isDaiViet ? 0.3 : Number(p["fill-opacity"] ?? 1),

    // màu viền
    stroke: isDemo ? "#ffffff" : "#000000",

    // độ dày viền
    "stroke-width": isDemo ? 0 : 1,

    // độ đậm viền
    "stroke-opacity": 1,

    // thứ tự vẽ: demo_3 vẽ trước, dai_viet_1159 vẽ sau
    z_index: isDemo ? 1 : isDaiViet ? 2 : 0
  };

  return feature;
});

// Sắp xếp lại để khung trắng vẽ trước, vùng vàng vẽ sau
geojson.features.sort((a, b) => {
  return (a.properties.z_index || 0) - (b.properties.z_index || 0);
});

fs.writeFileSync(outputFile, JSON.stringify(geojson, null, 2), "utf8");

console.log("Đã tạo file:");
console.log(outputFile);
console.log("Tổng features:", geojson.features.length);