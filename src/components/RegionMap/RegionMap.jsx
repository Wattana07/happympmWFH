/**
 * RegionMap - แผนที่ภูมิภาค (ไทย, ลาว, กัมพูชา) ระดับจังหวัด
 * โหลด geodata จังหวัดของทั้ง 3 ประเทศ แล้วแสดงรวมกัน
 * ไฮไลท์เฉพาะจังหวัดที่มีสาขา
 */
import React, { useEffect, useRef, useState } from "react";
import { supabase } from "../../lib/supabase";
import "./RegionMap.css";

// แมป province_id จาก DB -> id ใน geodata (amCharts ใช้ ISO 3166-2)
// กัมพูชา: DB ใช้ KH-PP (พนมเปญ), geodata ใช้ KH-12
const PROVINCE_ID_TO_GEODATA = {
  "KH-PP": "KH-12", // พนมเปญ (Phnom Penh)
};

// คำนวณ centroid จริงจาก GeoJSON feature — ให้มุดอยู่กลางจังหวัด
function getCentroidFromFeature(feature) {
  const geom = feature?.geometry;
  if (!geom) return null;
  let ring = [];
  if (geom.type === "Polygon" && geom.coordinates?.[0]) ring = geom.coordinates[0];
  else if (geom.type === "MultiPolygon" && geom.coordinates?.[0]?.[0]) ring = geom.coordinates[0][0];
  if (ring.length === 0) return null;
  let sumLng = 0, sumLat = 0, n = 0;
  ring.forEach((p) => { sumLng += p[0]; sumLat += p[1]; n += 1; });
  return { longitude: sumLng / n, latitude: sumLat / n };
}

// Geodata URLs — สีโทนน้ำเงินเดียวกัน: ไทยเข้ม ลาวอ่อนลง กัมพูชาอ่อนสุด
const GEODATA_CONFIG = {
  TH: {
    url: "https://cdn.amcharts.com/lib/5/geodata/thailandLow.js",
    varName: "am5geodata_thailandLow",
    name: "ไทย",
    color: 0x1e40af, // น้ำเงินเข้ม
  },
  LA: {
    url: "https://cdn.amcharts.com/lib/5/geodata/laosLow.js",
    varName: "am5geodata_laosLow",
    name: "ลาว",
    color: 0x3b82f6, // น้ำเงินอ่อนลง
  },
  KH: {
    url: "https://cdn.amcharts.com/lib/5/geodata/cambodiaLow.js",
    varName: "am5geodata_cambodiaLow",
    name: "กัมพูชา",
    color: 0x60a5fa, // น้ำเงินอ่อนสุด
  },
};

const LANG_SUFFIX = { th: "", en: "_en", id: "_id", ms: "_ms", ar: "_ar" };
const getLocalized = (row, field, lang) => {
  const suf = LANG_SUFFIX[lang];
  const val = suf ? row[`${field}${suf}`] : row[field];
  return val || row[field] || "";
};

const RegionMap = ({ onProvinceClick, onProvincesWithBranches, useExternalPins = false, className = "", language = "th", provinceNames = {} }) => {
  const containerRef = useRef(null);
  const rootRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [loadingText, setLoadingText] = useState("กำลังโหลดแผนที่...");
  const [error, setError] = useState(null);
  const [branchProvinces, setBranchProvinces] = useState(new Set());
  const [branchesByProvince, setBranchesByProvince] = useState({});

  // โหลดข้อมูลสาขา (province_id + ชื่อสาขา/เมือง สำหรับลูกศร+ป้าย)
  useEffect(() => {
    const fetchBranches = async () => {
      try {
        const { data, error } = await supabase
          .from("branches")
          .select("*")
          .eq("is_active", true)
          .eq("is_open", true)
          .order("city");

        if (error) throw error;

        const provinceIds = new Set();
        const byProvince = {};
        (data || []).forEach((b) => {
          provinceIds.add(b.province_id);
          const geodataId = PROVINCE_ID_TO_GEODATA[b.province_id];
          if (geodataId) provinceIds.add(geodataId);
          const key = b.province_id;
          if (!byProvince[key]) byProvince[key] = [];
          byProvince[key].push({
            name: getLocalized(b, "name", language),
            city: getLocalized(b, "city", language),
            phone: b.phone || "",
          });
        });
        Object.keys(PROVINCE_ID_TO_GEODATA).forEach((dbId) => {
          const geoId = PROVINCE_ID_TO_GEODATA[dbId];
          if (byProvince[dbId]) byProvince[geoId] = byProvince[dbId];
        });
        setBranchProvinces(provinceIds);
        setBranchesByProvince(byProvince);
      } catch (err) {
        console.error("Error loading branches:", err);
      }
    };

    fetchBranches();
  }, [language]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let timeoutId;
    const loadedScripts = [];

    // รอ amCharts 5 โหลด
    const waitForAm5 = () => {
      if (cancelled) return;
      const ready = window.am5 && window.am5map;
      if (ready) {
        loadAllGeoData();
        return;
      }
      timeoutId = setTimeout(waitForAm5, 50);
    };

    // โหลด geodata ทั้ง 3 ประเทศ
    const loadAllGeoData = async () => {
      if (cancelled) return;

      const countries = Object.keys(GEODATA_CONFIG);
      let loaded = 0;

      for (const code of countries) {
        if (cancelled) return;
        const config = GEODATA_CONFIG[code];

        // ถ้าโหลดไว้แล้ว ข้าม
        if (window[config.varName]) {
          loaded++;
          continue;
        }

        setLoadingText(`กำลังโหลดแผนที่${config.name}...`);

        await new Promise((resolve, reject) => {
          const script = document.createElement("script");
          script.src = config.url;
          script.async = true;
          script.onload = () => {
            loaded++;
            loadedScripts.push(script);
            resolve();
          };
          script.onerror = () => reject(new Error(`โหลด ${config.name} ไม่สำเร็จ`));
          document.head.appendChild(script);
        }).catch((err) => {
          if (!cancelled) setError(err.message);
        });
      }

      if (!cancelled && loaded === countries.length) {
        initChart();
      }
    };

    const initChart = () => {
      if (cancelled || !window.am5 || !window.am5map) {
        setError("ไม่สามารถโหลดแผนที่ได้");
        setLoading(false);
        return;
      }

      const am5 = window.am5;
      const am5map = window.am5map;

      // สร้าง root
      const root = am5.Root.new(container);
      rootRef.current = root;
      root.setThemes([]);

      // สร้าง MapChart — ปิดซูมด้วยลูกกลิ้งเมาส์ (wheelY/wheelX: "none")
      const chart = root.container.children.push(
        am5map.MapChart.new(root, {
          panX: "translateX",
          panY: "translateY",
          wheelX: "none",
          wheelY: "none",
          projection: am5map.geoMercator(),
          paddingBottom: 10,
          paddingTop: 10,
          paddingLeft: 10,
          paddingRight: 10,
          minZoomLevel: 0.25,
          maxZoomLevel: 32,
          homeZoomLevel: 0.9,
          homeGeoPoint: { longitude: 103, latitude: 14.5 },
        })
      );

      let previousPolygon = null;
      const allSeries = [];

      // สร้าง series สำหรับแต่ละประเทศ
      Object.entries(GEODATA_CONFIG).forEach(([code, config]) => {
        const geoData = window[config.varName];
        if (!geoData) return;

        const series = chart.series.push(
          am5map.MapPolygonSeries.new(root, {
            geoJSON: geoData,
            valueField: "value",
          })
        );
        allSeries.push(series);

        // จังหวัดที่มีสาขา: พื้นสีตามประเทศ (ไทย น้ำเงิน / ลาว เขียว / กัมพูชา ส้ม), เส้นอ่อน
        // จังหวัดที่ไม่มีสาขา: พื้น #f8fafc, เส้นสีตามประเทศ
        const countryColor = config.color;
        series.mapPolygons.template.adapters.add("fill", function (fill, target) {
          const id = target.dataItem?.dataContext?.id;
          const hasBranch = branchProvinces.has(id);
          return hasBranch ? am5.color(countryColor) : am5.color(0xf8fafc);
        });

        series.mapPolygons.template.adapters.add("stroke", function (stroke, target) {
          const id = target.dataItem?.dataContext?.id;
          const hasBranch = branchProvinces.has(id);
          return hasBranch ? am5.color(0xe2e8f0) : am5.color(countryColor);
        });

        series.mapPolygons.template.adapters.add("strokeWidth", function (strokeWidth, target) {
          return 0.5;
        });

        series.mapPolygons.template.setAll({
          tooltipText: "",
          toggleKey: "active",
          interactive: true,
        });

        // ปิด hover state
        // (ไม่สร้าง hover state)

        // active state - เฉพาะจังหวัดที่มีสาขา (สีเข้มขึ้นตามประเทศ)
        series.mapPolygons.template.states.create("active", {
          fill: am5.color(countryColor),
          stroke: am5.color(countryColor),
          strokeWidth: 1.5,
        });

        // click handler - เฉพาะจังหวัดที่มีสาขา
        series.mapPolygons.template.on("active", function (active, target) {
          const id = target.dataItem?.dataContext?.id;
          const hasBranch = branchProvinces.has(id);
          
          // ถ้าไม่มีสาขา ไม่ให้คลิกได้
          if (!hasBranch) {
            target.set("active", false);
            return;
          }

          if (previousPolygon && previousPolygon !== target) {
            previousPolygon.set("active", false);
          }
          if (target.get("active")) {
            const name = target.dataItem?.dataContext?.name;
            if (onProvinceClick) {
              onProvinceClick({
                id,
                name,
                country: code,
                countryName: config.name,
              });
            }
          }
          previousPolygon = target;
        });
      });

      // Zoom control
      chart.set("zoomControl", am5map.ZoomControl.new(root, {}));

      // ปิดซูมด้วยเลื่อนเมาส์
      chart.chartContainer.events.on("wheel", function (ev) {
        if (ev.originalEvent) {
          ev.originalEvent.preventDefault();
          ev.originalEvent.stopPropagation();
        }
      });

      // สร้าง map centroid จาก geodata (fallback ถ้า dataContext ไม่มี geometry)
      const centroidMap = {};
      Object.entries(GEODATA_CONFIG).forEach(([, config]) => {
        const geo = window[config.varName];
        if (!geo?.features) return;
        geo.features.forEach((f) => {
          const c = getCentroidFromFeature(f);
          const id = f.properties?.id ?? f.id;
          if (c && id) centroidMap[id] = c;
        });
      });

      // หลังโหลดข้อมูลแล้ว — ส่ง cardList ให้ onProvincesWithBranches (ไม่มีมุดสามเหลี่ยมแล้ว)
      if (allSeries.length > 0 && onProvincesWithBranches) {
        const lastSeries = allSeries[allSeries.length - 1];
        const countryCodes = Object.keys(GEODATA_CONFIG);
        lastSeries.events.on("datavalidated", function () {
          const cardList = [];
          allSeries.forEach((polygonSeries, countryIndex) => {
            if (!polygonSeries.mapPolygons || !polygonSeries.mapPolygons.each) return;
            polygonSeries.mapPolygons.each(function (polygon) {
              const id = polygon.dataItem.get("id");
              const geoName = polygon.dataItem.get("name") || "";
              const provinceName = (provinceNames[id] && provinceNames[id][language]) || geoName;
              if (!id || !branchProvinces.has(id)) return;
              const ctx = polygon.dataItem.dataContext || {};
              const centroid = getCentroidFromFeature(ctx) || centroidMap[id];
              if (!centroid) return;
              const branches = branchesByProvince[id] || [];
              cardList.push({
                provinceId: id,
                provinceName,
                countryCode: countryCodes[countryIndex],
                branches,
                centroid: { latitude: centroid.latitude, longitude: centroid.longitude },
              });
            });
          });
          if (cardList.length) onProvincesWithBranches(cardList);
          chart.goHome();
        });
      }

      // เสร็จแล้ว
      setLoading(false);
      chart.appear(300, 0);
    };

    waitForAm5();

    return () => {
      cancelled = true;
      if (timeoutId) clearTimeout(timeoutId);
      if (rootRef.current) {
        rootRef.current.dispose();
        rootRef.current = null;
      }
    };
  }, [onProvinceClick, onProvincesWithBranches, branchProvinces, branchesByProvince, useExternalPins, language, provinceNames]);

  return (
    <div className={`region-map-container ${className}`.trim()}>
      {loading && !error && (
        <div className="region-map-loading">
          <div className="region-map-spinner" />
          <span>{loadingText}</span>
        </div>
      )}
      {error && (
        <div className="region-map-error">
          <span>{error}</span>
        </div>
      )}
      <div
        ref={containerRef}
        className="region-map"
        style={{ visibility: loading ? "hidden" : "visible" }}
      />
      
      {/* Legend */}
      {!loading && !error && (
        <div className="region-map-legend">
          <div className="region-map-legend-item">
            <span className="region-map-legend-color" style={{ background: "#1e40af" }} />
            <span>ไทย มีสาขา</span>
          </div>
          <div className="region-map-legend-item">
            <span className="region-map-legend-color" style={{ background: "#3b82f6" }} />
            <span>ลาว มีสาขา</span>
          </div>
          <div className="region-map-legend-item">
            <span className="region-map-legend-color" style={{ background: "#60a5fa" }} />
            <span>กัมพูชา มีสาขา</span>
          </div>
          <div className="region-map-legend-item">
            <span className="region-map-legend-color region-map-legend-no-branch" />
            <span>ไม่มีสาขา (พื้นเทา เส้นสีตามประเทศ)</span>
          </div>
        </div>
      )}
    </div>
  );
};

export default RegionMap;
