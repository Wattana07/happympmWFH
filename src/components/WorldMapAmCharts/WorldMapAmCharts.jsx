/**
 * WorldMapAmCharts - แผนที่โลกด้วย amCharts 5
 * ปรับขนาดพื้นที่ของแต่ละประเทศ (scale พื้นที่) + โฟกัสประเทศ
 *
 * includeCountries: array ของรหัสประเทศ ISO 2 ตัว
 */

import React, { useEffect, useRef, useState } from "react";
import "./WorldMapAmCharts.css";

const FOCUS_OPTIONS = [
  { value: "", label: "แสดงทั้งหมด" },
  { value: "TH", label: "ไทย" },
  { value: "LA", label: "ลาว" },
  { value: "KH", label: "กัมพูชา" },
];

/** ดึงจุดทั้งหมดจาก coordinates (Polygon หรือ MultiPolygon) */
function getAllPoints(coords) {
  if (!Array.isArray(coords) || coords.length < 2) return [];
  if (typeof coords[0] === "number") return [coords];
  return coords.flatMap(getAllPoints);
}

/** คำนวณ centroid จาก geometry coordinates */
function getCentroid(coords) {
  const points = getAllPoints(coords);
  if (!points.length) return { lng: 0, lat: 0 };
  const lngSum = points.reduce((s, p) => s + p[0], 0);
  const latSum = points.reduce((s, p) => s + p[1], 0);
  return { lng: lngSum / points.length, lat: latSum / points.length };
}

/** scale coordinates รอบ centroid (รองรับ Polygon / MultiPolygon) */
function scaleCoords(coords, cx, cy, scale) {
  if (!Array.isArray(coords)) return coords;
  if (typeof coords[0] === "number") {
    return [
      cx + (coords[0] - cx) * scale,
      cy + (coords[1] - cy) * scale,
      ...(coords.slice(2) || []),
    ];
  }
  return coords.map((item) => scaleCoords(item, cx, cy, scale));
}

/** ดึง longitude จาก object ที่ amCharts invert() คืนค่า */
function geoLng(geo) {
  return geo?.longitude ?? geo?.lng ?? 0;
}
/** ดึง latitude */
function geoLat(geo) {
  return geo?.latitude ?? geo?.lat ?? 0;
}

/** translate coordinates (+dx ลองจิจูด, +dy ละติจูด) */
function translateCoords(coords, dx, dy) {
  if (!Array.isArray(coords)) return coords;
  if (typeof coords[0] === "number") {
    return [coords[0] + dx, coords[1] + dy, ...(coords.slice(2) || [])];
  }
  return coords.map((item) => translateCoords(item, dx, dy));
}

/** สร้าง GeoJSON ที่ scale + ตำแหน่ง (x,y หน่วยเป็นองศา) ตาม countrySettings */
function transformGeoJSON(geoJSON, countrySettings) {
  if (!geoJSON || !geoJSON.features || !countrySettings) return geoJSON;
  const out = {
    type: geoJSON.type,
    features: geoJSON.features.map((f) => {
      const settings = countrySettings[f.id];
      if (!settings) return f;
      const { scale = 1, x = 0, y = 0 } = settings;
      const geom = f.geometry;
      if (!geom || !geom.coordinates) return f;
      let coords = geom.coordinates;
      const { lng: cx, lat: cy } = getCentroid(coords);
      if (scale !== 1) coords = scaleCoords(coords, cx, cy, scale);
      if (x !== 0 || y !== 0) coords = translateCoords(coords, x, y);
      return { ...f, geometry: { ...geom, coordinates: coords } };
    }),
  };
  return out;
}

const STORAGE_KEY = "branches-new-map-settings";

function getDefaultSettings(includeCountries) {
  const ids = includeCountries && includeCountries.length ? includeCountries : ["TH"];
  return ids.reduce((acc, id) => ({ ...acc, [id]: { scale: 1, x: 0, y: 0 } }), {});
}

function loadSettings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === "object") return parsed;
    }
  } catch (_) {}
  return null;
}

const WorldMapAmCharts = ({
  className = "",
  style = {},
  includeCountries = ["TH"],
  onCountryPositions,
  hideControls = false,
}) => {
  const containerRef = useRef(null);
  const rootRef = useRef(null);
  const chartRef = useRef(null);
  const seriesRef = useRef(null);
  const [focusCountry, setFocusCountry] = useState("TH");
  const [isEditMode, setIsEditMode] = useState(false);
  const onCountryMoveRef = useRef(null);
  const onCountryResizeRef = useRef(null);
  const selectCountryRef = useRef(null);
  const onCountryPositionsRef = useRef(onCountryPositions);
  onCountryPositionsRef.current = onCountryPositions;

  // Country Scale/Pos Settings
  const defaultSettings = getDefaultSettings(includeCountries);
  const [countrySettings, setCountrySettings] = useState(() => {
    const saved = loadSettings();
    if (saved) {
      const merged = { ...defaultSettings };
      Object.keys(defaultSettings || {}).forEach((id) => {
        if (id !== "_home" && saved[id] && typeof saved[id] === "object") {
          merged[id] = {
            scale: saved[id].scale ?? 1,
            x: saved[id].x ?? 0,
            y: saved[id].y ?? 0,
          };
        }
      });
      return merged;
    }
    return defaultSettings;
  });

  onCountryMoveRef.current = (countryId, newX, newY) => {
    setCountrySettings((prev) => ({
      ...prev,
      [countryId]: { ...(prev[countryId] || { scale: 1, x: 0, y: 0 }), x: newX, y: newY },
    }));
  };
  onCountryResizeRef.current = (countryId, newScale) => {
    setCountrySettings((prev) => ({
      ...prev,
      [countryId]: { ...(prev[countryId] || { scale: 1, x: 0, y: 0 }), scale: newScale },
    }));
  };

  const handleFocusChange = (e) => {
    const value = e.target.value;
    setFocusCountry(value);
    selectCountryRef.current?.(value);
  };

  const handleSettingChange = (countryId, field, value) => {
    const v = field === "scale" ? parseFloat(value) : parseFloat(value) || 0;
    setCountrySettings((prev) => ({
      ...prev,
      [countryId]: { ...(prev[countryId] || { scale: 1, x: 0, y: 0 }), [field]: v },
    }));
  };

  const handleSave = () => {
    try {
      const chart = chartRef.current;
      let toSave = { ...countrySettings };
      if (chart && typeof chart.get === "function") {
        toSave._home = {
          zoomLevel: chart.get("zoomLevel"),
          rotationX: chart.get("rotationX"),
          rotationY: chart.get("rotationY"),
        };
      }
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
      alert("บันทึกการแก้ไขแผนที่แล้ว");
    } catch (e) {
      alert("บันทึกไม่สำเร็จ");
    }
  };

  const handleReset = () => {
    if (!window.confirm("รีเซ็ตขนาด/ตำแหน่งประเทศทั้งหมด?")) return;
    setCountrySettings(getDefaultSettings(includeCountries));
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch (_) {}
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === "E") {
        e.preventDefault();
        setIsEditMode((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let cancelled = false;
    let timeoutId;

    const countriesToInclude =
      includeCountries && includeCountries.length > 0
        ? includeCountries
        : null;

    const waitForAm5 = () => {
      if (cancelled) return;
      const ok =
        typeof window !== "undefined" &&
        window.am5 &&
        window.am5map &&
        window.am5geodata_worldLow;
      if (ok) {
        initChart(container, countriesToInclude, countrySettings, isEditMode, hideControls);
        return;
      }
      timeoutId = setTimeout(waitForAm5, 100);
    };

    const initChart = (containerEl, includeList, settings, editMode, hideMapControls) => {
      if (cancelled || !window.am5) return;

      const am5 = window.am5;
      const am5map = window.am5map;
      const am5geodata_worldLow = window.am5geodata_worldLow;

      if (!am5 || !am5map || !am5geodata_worldLow) return;

      const root = am5.Root.new(containerEl);
      rootRef.current = root;
      root.setThemes([]);

      const chart = root.container.children.push(
        am5map.MapChart.new(root, {
          panX: "rotateX",
          panY: "rotateY",
          projection: am5map.geoOrthographic(),
          paddingBottom: 20,
          paddingTop: 20,
          paddingLeft: 20,
          paddingRight: 20,
          wheelY: "none",
        })
      );
      chartRef.current = chart;

      function zoomToCenter(direction) {
        const rotX = chart.get("rotationX") ?? 0;
        const rotY = chart.get("rotationY") ?? 0;
        const centerGeo = { longitude: -rotX, latitude: -rotY };
        const zoomStep = chart.get("zoomStep") ?? 2;
        const minZoom = chart.get("minZoomLevel") ?? 1;
        const maxZoom = chart.get("maxZoomLevel") ?? 32;
        let level = chart.get("zoomLevel");
        if (level == null || level === undefined) level = 1;
        const newLevel = direction === "in"
          ? Math.min(maxZoom, level * zoomStep)
          : Math.max(minZoom, level / zoomStep);
        if (typeof chart.zoomToGeoPoint === "function") {
          chart.zoomToGeoPoint(centerGeo, newLevel);
        } else if (direction === "in") {
          chart.zoomIn();
        } else {
          chart.zoomOut();
        }
      }

      const branchCountryIds = includeList && includeList.length > 0 ? includeList : ["TH"];
      const baseGeo = am5geodata_worldLow;
      const transformedGeo = settings && Object.keys(settings).length
        ? transformGeoJSON(baseGeo, settings)
        : baseGeo;
      const seriesConfig = {
        geoJSON: transformedGeo,
        exclude: ["AQ"],
      };

      const polygonSeries = chart.series.push(
        am5map.MapPolygonSeries.new(root, seriesConfig)
      );
      seriesRef.current = polygonSeries;

      const highlightColor = am5.color(0x0ea5e9);
      const defaultColor = am5.color(0xe2e8f0);
      polygonSeries.mapPolygons.template.adapters.add("fill", function (fill, target) {
        const id = target.dataItem?.dataContext?.id;
        return branchCountryIds.includes(id) ? highlightColor : defaultColor;
      });

      polygonSeries.mapPolygons.template.adapters.add("tooltipText", function (text, target) {
        const id = target.dataItem?.dataContext?.id;
        const name = target.dataItem?.dataContext?.name || id;
        return branchCountryIds.includes(id) ? `${name} • มีสาขา` : name;
      });

      polygonSeries.mapPolygons.template.setAll({
        toggleKey: editMode ? undefined : "active",
        interactive: true,
        cursorStyle: editMode ? "move" : "pointer",
      });

      polygonSeries.mapPolygons.template.states.create("hover", {
        fill: root.interfaceColors.get("primaryButtonHover"),
      });

      polygonSeries.mapPolygons.template.states.create("active", {
        fill: root.interfaceColors.get("primaryButtonHover"),
      });

      const ZOOM_LEVEL_COUNTRY = 6;
      const ZOOM_LEVEL_HOME = 2.5;
      const HOME_COUNTRY_ID = "TH";
      const savedRaw = loadSettings();
      const savedHome = savedRaw && savedRaw._home && typeof savedRaw._home === "object" ? savedRaw._home : null;

      function selectCountry(id) {
        const useHomePosition = !id || id === "";
        const targetId = useHomePosition ? HOME_COUNTRY_ID : id;
        if (useHomePosition && savedHome && savedHome.zoomLevel != null) {
          chart.animate({ key: "rotationX", to: savedHome.rotationX ?? 0, duration: 1000, easing: am5.ease.inOut(am5.ease.cubic) });
          chart.animate({ key: "rotationY", to: savedHome.rotationY ?? 0, duration: 1000, easing: am5.ease.inOut(am5.ease.cubic) });
          chart.animate({ key: "zoomLevel", to: savedHome.zoomLevel, duration: 1000, easing: am5.ease.inOut(am5.ease.cubic) });
          setTimeout(updateCountryPositions, 1100);
          return;
        }
        const dataItem = polygonSeries.getDataItemById(targetId);
        if (!dataItem) {
          if (useHomePosition) {
            chart.animate({ key: "rotationX", to: 0, duration: 1000, easing: am5.ease.inOut(am5.ease.cubic) });
            chart.animate({ key: "rotationY", to: 0, duration: 1000, easing: am5.ease.inOut(am5.ease.cubic) });
            chart.animate({ key: "zoomLevel", to: ZOOM_LEVEL_HOME, duration: 1000, easing: am5.ease.inOut(am5.ease.cubic) });
          }
          return;
        }
        const target = dataItem.get("mapPolygon");
        if (target && typeof target.geoCentroid === "function") {
          const centroid = target.geoCentroid();
          if (centroid) {
            chart.animate({ key: "rotationX", to: -centroid.longitude, duration: useHomePosition ? 1000 : 1500, easing: am5.ease.inOut(am5.ease.cubic) });
            chart.animate({ key: "rotationY", to: -centroid.latitude, duration: useHomePosition ? 1000 : 1500, easing: am5.ease.inOut(am5.ease.cubic) });
            chart.animate({ key: "zoomLevel", to: useHomePosition ? ZOOM_LEVEL_HOME : ZOOM_LEVEL_COUNTRY, duration: useHomePosition ? 1000 : 1500, easing: am5.ease.inOut(am5.ease.cubic) });
            setTimeout(updateCountryPositions, (useHomePosition ? 1000 : 1500) + 100);
          }
        }
      }

      function updateCountryPositions() {
        if (!onCountryPositionsRef.current || !branchCountryIds.length) return;
        const positions = {};
        polygonSeries.mapPolygons.each(function (polygon) {
          const id = polygon.dataItem?.dataContext?.id;
          if (!id || !branchCountryIds.includes(id)) return;
          
          if (typeof polygon.geoCentroid !== "function") return;
          const c = polygon.geoCentroid();
          if (!c) return;

          const pos = chart.convert({ longitude: c.longitude, latitude: c.latitude });
          if (pos) positions[id] = { x: pos.x, y: pos.y };
        });
        const containerEl = containerRef.current;
        const containerRect = containerEl ? containerEl.getBoundingClientRect() : null;
        onCountryPositionsRef.current(positions, containerRect);
      }

      let initialRotationSet = false;
      polygonSeries.events.on("datavalidated", function () {
        if (!initialRotationSet) {
          initialRotationSet = true;
          if (savedHome && savedHome.zoomLevel != null) {
            chart.set("rotationX", savedHome.rotationX ?? 0);
            chart.set("rotationY", savedHome.rotationY ?? 0);
            chart.set("zoomLevel", savedHome.zoomLevel);
          } else {
            const thItem = polygonSeries.getDataItemById("TH");
            if (thItem) {
              const thPolygon = thItem.get("mapPolygon");
              if (thPolygon && typeof thPolygon.geoCentroid === "function") {
                const c = thPolygon.geoCentroid();
                if (c) {
                  chart.set("rotationX", -c.longitude);
                  chart.set("rotationY", -c.latitude);
                  chart.set("zoomLevel", ZOOM_LEVEL_HOME);
                }
              }
            }
          }
        }
        setTimeout(updateCountryPositions, 100);
      });

      let previousPolygon;
      if (!editMode) {
        polygonSeries.mapPolygons.template.on("active", function (active, target) {
          if (previousPolygon && previousPolygon !== target) {
            previousPolygon.set("active", false);
          }
          if (target.get("active")) {
            const id = target.dataItem?.dataContext?.id;
            if (id) selectCountry(id);
          } else {
            selectCountry("");
          }
          previousPolygon = target;
        });
      }

      const backgroundSeries = chart.series.push(am5map.MapPolygonSeries.new(root, {}));
      backgroundSeries.mapPolygons.template.setAll({
        fill: root.interfaceColors.get("alternativeBackground"),
        fillOpacity: 0.1,
        strokeOpacity: 0,
      });
      if (typeof am5map.getGeoRectangle === "function") {
        backgroundSeries.data.push({
          geometry: am5map.getGeoRectangle(90, 180, -90, -180),
        });
      }

      const graticuleSeries = chart.series.unshift(
        am5map.GraticuleSeries.new(root, { step: 30 })
      );
      graticuleSeries.mapLines.template.set("strokeOpacity", 0.08);

      if (editMode) {
        const baseCentroids = {};
        (baseGeo.features || []).forEach((f) => {
          if (f.id && branchCountryIds.includes(f.id) && f.geometry?.coordinates) {
            baseCentroids[f.id] = getCentroid(f.geometry.coordinates);
          }
        });

        let draggingId = null;
        let resizeHandleDrag = null;

        polygonSeries.mapPolygons.template.events.on("pointerdown", function (ev) {
          const target = ev.target;
          const dataItem = target.dataItem;
          if (!dataItem || !dataItem.dataContext) return;
          const countryId = dataItem.dataContext.id;
          if (!countryId || !baseCentroids[countryId]) return;
          ev.event?.preventDefault?.();
          const point = ev.point;
          if (!point) return;
          const geo = chart.invert(point);
          if (!geo) return;
          const cx = baseCentroids[countryId].lng;
          const cy = baseCentroids[countryId].lat;
          const newX = geoLng(geo) - cx;
          const newY = geoLat(geo) - cy;
          draggingId = { id: countryId, baseCx: cx, baseCy: cy };
          if (onCountryMoveRef.current) onCountryMoveRef.current(countryId, newX, newY);
        });

        const onPointerMove = function (ev) {
          if (draggingId && ev.point) {
            const geo = chart.invert(ev.point);
            if (geo) {
              const { id, baseCx, baseCy } = draggingId;
              draggingId._pending = {
                x: geoLng(geo) - baseCx,
                y: geoLat(geo) - baseCy,
              };
            }
          }
          if (resizeHandleDrag && ev.point) {
            const geo = chart.invert(ev.point);
            if (geo) {
              const { id, baseCx, baseCy, baseScale, startGeo } = resizeHandleDrag;
              const cur = settings[id] || { scale: 1, x: 0, y: 0 };
              const startDist = Math.hypot(geoLng(startGeo) - baseCx - cur.x, geoLat(startGeo) - baseCy - cur.y) || 1;
              const nowDist = Math.hypot(geoLng(geo) - baseCx - cur.x, geoLat(geo) - baseCy - cur.y) || 1;
              const ratio = nowDist / startDist;
              resizeHandleDrag._pendingScale = Math.max(0.5, Math.min(2, baseScale * ratio));
            }
          }
        };

        const onPointerUp = function () {
          if (draggingId?._pending && onCountryMoveRef.current) {
            onCountryMoveRef.current(draggingId.id, draggingId._pending.x, draggingId._pending.y);
          }
          if (resizeHandleDrag?._pendingScale != null && onCountryResizeRef.current) {
            onCountryResizeRef.current(resizeHandleDrag.id, resizeHandleDrag._pendingScale);
          }
          draggingId = null;
          resizeHandleDrag = null;
        };

        root.container.events.on("pointermove", onPointerMove);
        root.container.events.on("pointerup", onPointerUp);
        root.container.events.on("pointerupoutside", onPointerUp);

        polygonSeries.events.on("datavalidated", function () {
          const plotContainer = chart.seriesContainer ?? chart.chartContainer;
          polygonSeries.mapPolygons.each(function (polygon) {
            const dataItem = polygon.dataItem;
            if (!dataItem?.dataContext?.id) return;
            const countryId = dataItem.dataContext.id;
            if (!branchCountryIds.includes(countryId)) return;
            const cur = settings[countryId] || { scale: 1, x: 0, y: 0 };
            const cx = baseCentroids[countryId]?.lng ?? 0;
            const cy = baseCentroids[countryId]?.lat ?? 0;
            const scale = cur.scale ?? 1;
            const handleLng = cx + cur.x + 3 * scale;
            const handleLat = cy + cur.y;
            let handle = polygon.get("resizeHandle");
            if (!handle) {
              handle = am5.Circle.new(root, {
                radius: 10,
                fill: am5.color(0x0ea5e9),
                stroke: am5.color(0xffffff),
                strokeWidth: 2,
                cursorStyle: "nwse-resize",
                tooltipText: "ลากเพื่อขยาย/ย่อ",
              });
              polygon.set("resizeHandle", handle);
              plotContainer.children.push(handle);
              handle.events.on("pointerdown", function (hev) {
                hev.event?.preventDefault?.();
                const pt = hev.point || (hev.event && { x: hev.event.originalEvent?.clientX, y: hev.event.originalEvent?.clientY });
                const startGeo = pt ? chart.invert(pt) : null;
                if (startGeo) {
                  resizeHandleDrag = {
                    id: countryId,
                    baseCx: cx,
                    baseCy: cy,
                    baseScale: scale,
                    startPoint: pt,
                    startGeo,
                  };
                }
              });
            }
            const pos = chart.convert({ longitude: handleLng, latitude: handleLat });
            if (pos) {
              handle.set("x", pos.x);
              handle.set("y", pos.y);
            }
          });
        });
      }

      if (!hideMapControls) {
        const zoomControl = chart.set(
          "zoomControl",
          am5map.ZoomControl.new(root, {})
        );
        zoomControl.homeButton.set("visible", true);
        zoomControl.homeButton.events.on("click", function () {
          selectCountry("TH");
        });
      }

      chart.zoomIn = function () { zoomToCenter("in"); };
      chart.zoomOut = function () { zoomToCenter("out"); };

      // ปิดซูมด้วยเลื่อนเมาส์ (wheel) — ไม่ให้ทำงาน
      chart.events.on("wheel", function (ev) {
        if (ev.originalEvent) ev.originalEvent.preventDefault();
      });

      if (!editMode) {
        chart.chartContainer.get("background").events.on("click", function () {
          selectCountry("");
        });
      }

      selectCountryRef.current = selectCountry;
      chart.appear(0, 0);
    };

    waitForAm5();

    return () => {
      cancelled = true;
      chartRef.current = null;
      seriesRef.current = null;
      selectCountryRef.current = null;
      if (timeoutId) clearTimeout(timeoutId);
      if (rootRef.current) {
        rootRef.current.dispose();
        rootRef.current = null;
      }
    };
  }, [isEditMode, hideControls, JSON.stringify(includeCountries || []), JSON.stringify(countrySettings)]);

  const countryLabels = { TH: "ไทย", LA: "ลาว", KH: "กัมพูชา" };

  return (
    <div
      className={`world-map-amcharts-wrap ${className}`.trim()}
      style={style}
    >
      {!hideControls && (
        <div className="world-map-controls">
          <button
            type="button"
            className={`world-map-edit-btn ${isEditMode ? "active" : ""}`}
            onClick={() => setIsEditMode((prev) => !prev)}
            title="กด Ctrl+Shift+E ก็ได้"
          >
            {isEditMode ? "🔒 ปิดโหมดแก้ไข" : "✏️ เปิดโหมดแก้ไข"}
          </button>
          <label className="world-map-control-label">
            โฟกัสประเทศ:
            <select
              value={focusCountry}
              onChange={handleFocusChange}
              className="world-map-select"
            >
              {FOCUS_OPTIONS.filter(
                (o) => !o.value || (includeCountries && includeCountries.includes(o.value))
              ).map((o) => (
                <option key={o.value || "all"} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
          {!isEditMode && (
            <span className="world-map-hint">กด Ctrl+Shift+E เพื่อแก้ไขขนาด/ตำแหน่งประเทศ</span>
          )}
        </div>
      )}

      {!hideControls && isEditMode && (
        <div className="world-map-edit-panel">
          <div className="world-map-edit-header">
            <span>ลากประเทศเพื่อแก้ไขตำแหน่ง • ลากจุดสีน้ำเงินเพื่อขยาย/ย่อ</span>
            <div className="world-map-edit-actions">
              <button type="button" className="world-map-save-btn" onClick={handleSave}>
                บันทึก
              </button>
              <button type="button" className="world-map-reset-btn" onClick={handleReset}>
                รีเซ็ต
              </button>
            </div>
          </div>
          <div className="world-map-edit-grid">
            {(includeCountries || []).map((id) => {
              const s = countrySettings[id] || { scale: 1, x: 0, y: 0 };
              return (
                <div key={id} className="world-map-edit-country">
                  <div className="world-map-edit-country-name">{countryLabels[id] || id}</div>
                  <label className="world-map-edit-row">
                    <span>ขนาด:</span>
                    <input
                      type="range"
                      min="0.5"
                      max="2"
                      step="0.1"
                      value={s.scale ?? 1}
                      onChange={(e) => handleSettingChange(id, "scale", e.target.value)}
                    />
                    <span>{(s.scale ?? 1) * 100}%</span>
                  </label>
                  <label className="world-map-edit-row">
                    <span>X (ลองจิจูด):</span>
                    <input
                      type="number"
                      step="1"
                      value={s.x ?? 0}
                      onChange={(e) => handleSettingChange(id, "x", e.target.value)}
                      className="world-map-edit-input"
                    />
                  </label>
                  <label className="world-map-edit-row">
                    <span>Y (ละติจูด):</span>
                    <input
                      type="number"
                      step="1"
                      value={s.y ?? 0}
                      onChange={(e) => handleSettingChange(id, "y", e.target.value)}
                      className="world-map-edit-input"
                    />
                  </label>
                </div>
              );
            })}
          </div>
        </div>
      )}
      <div
        ref={containerRef}
        className="world-map-amcharts"
      />
    </div>
  );
};

export default WorldMapAmCharts;
