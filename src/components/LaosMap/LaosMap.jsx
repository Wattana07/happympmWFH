/**
 * CountryMap - แผนที่ประเทศ (จังหวัด) ด้วย amCharts 5
 * รองรับ: ไทย (TH), ลาว (LA), กัมพูชา (KH)
 * ใช้ amCharts 5 ที่โหลดอยู่แล้วใน index.html
 */
import React, { useEffect, useRef, useState } from "react";
import "./LaosMap.css";

// amCharts geodata URLs
const GEODATA_CONFIG = {
  TH: {
    url: "https://cdn.amcharts.com/lib/5/geodata/thailandLow.js",
    varName: "am5geodata_thailandLow",
    name: "ไทย",
    color: 0x3b82f6, // blue
  },
  LA: {
    url: "https://cdn.amcharts.com/lib/5/geodata/laosLow.js",
    varName: "am5geodata_laosLow",
    name: "ลาว",
    color: 0x10b981, // green
  },
  KH: {
    url: "https://cdn.amcharts.com/lib/5/geodata/cambodiaLow.js",
    varName: "am5geodata_cambodiaLow",
    name: "กัมพูชา",
    color: 0xf59e0b, // amber
  },
};

const CountryMap = ({ country = "LA", onProvinceClick, className = "" }) => {
  const containerRef = useRef(null);
  const rootRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const config = GEODATA_CONFIG[country] || GEODATA_CONFIG.LA;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let timeoutId;
    let scriptEl = null;

    setLoading(true);
    setError(null);

    // รอ amCharts 5 โหลด
    const waitForAm5 = () => {
      if (cancelled) return;
      const ready = window.am5 && window.am5map;
      if (ready) {
        loadGeoDataAndInit();
        return;
      }
      timeoutId = setTimeout(waitForAm5, 50);
    };

    // โหลด geodata แล้ว init แผนที่
    const loadGeoDataAndInit = () => {
      if (cancelled) return;

      // ถ้าโหลดไว้แล้ว
      if (window[config.varName]) {
        initChart();
        return;
      }

      // โหลด geodata
      scriptEl = document.createElement("script");
      scriptEl.src = config.url;
      scriptEl.async = true;
      scriptEl.onload = () => {
        if (!cancelled) initChart();
      };
      scriptEl.onerror = () => {
        if (!cancelled) {
          setError(`ไม่สามารถโหลดข้อมูลแผนที่${config.name}ได้`);
          setLoading(false);
        }
      };
      document.head.appendChild(scriptEl);
    };

    const initChart = () => {
      if (cancelled || !window.am5 || !window.am5map || !window[config.varName]) {
        setError("ไม่สามารถโหลดแผนที่ได้");
        setLoading(false);
        return;
      }

      const am5 = window.am5;
      const am5map = window.am5map;
      const geoData = window[config.varName];

      // สร้าง root
      const root = am5.Root.new(container);
      rootRef.current = root;

      // ปิด animation ให้เร็วขึ้น
      root.setThemes([]);

      // สร้าง MapChart แบบ 2D (เร็วกว่า 3D มาก)
      const chart = root.container.children.push(
        am5map.MapChart.new(root, {
          panX: "translateX",
          panY: "translateY",
          projection: am5map.geoMercator(),
          paddingBottom: 10,
          paddingTop: 10,
          paddingLeft: 10,
          paddingRight: 10,
        })
      );

      // สร้าง polygon series สำหรับจังหวัด
      const polygonSeries = chart.series.push(
        am5map.MapPolygonSeries.new(root, {
          geoJSON: geoData,
          valueField: "value",
        })
      );

      // สไตล์จังหวัด
      polygonSeries.mapPolygons.template.setAll({
        tooltipText: "{name}",
        toggleKey: "active",
        interactive: true,
        fill: am5.color(config.color),
        strokeWidth: 1,
        stroke: am5.color(0xffffff),
      });

      // hover state
      polygonSeries.mapPolygons.template.states.create("hover", {
        fill: am5.color(0x1e40af),
      });

      // active state
      polygonSeries.mapPolygons.template.states.create("active", {
        fill: am5.color(0x0ea5e9),
      });

      // click handler
      let previousPolygon;
      polygonSeries.mapPolygons.template.on("active", function (active, target) {
        if (previousPolygon && previousPolygon !== target) {
          previousPolygon.set("active", false);
        }
        if (target.get("active")) {
          const id = target.dataItem?.dataContext?.id;
          const name = target.dataItem?.dataContext?.name;
          if (onProvinceClick) onProvinceClick({ id, name, country });
        }
        previousPolygon = target;
      });

      // Zoom control
      chart.set("zoomControl", am5map.ZoomControl.new(root, {}));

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
  }, [country, config, onProvinceClick]);

  return (
    <div className={`laos-map-container ${className}`.trim()}>
      {loading && !error && (
        <div className="laos-map-loading">
          <div className="laos-map-spinner" />
          <span>กำลังโหลดแผนที่{config.name}...</span>
        </div>
      )}
      {error && (
        <div className="laos-map-error">
          <span>{error}</span>
        </div>
      )}
      <div
        ref={containerRef}
        className="laos-map"
        style={{ visibility: loading ? "hidden" : "visible" }}
      />
    </div>
  );
};

// Export ชื่อเดิมด้วยเพื่อ backward compatible
export { CountryMap as LaosMap };
export default CountryMap;
