/**
 * BranchesNew - การ์ดต่อจังหวัด (ลากจากมุดจังหวัด) + เส้นจากมุดไปการ์ด
 * โหมดแก้ไข: ลากการ์ดไปที่ไหนก็ได้
 */
import React, { useCallback, useState, useEffect, useRef } from "react";
import RegionMap from "../../components/RegionMap/RegionMap";
import { supabase } from "../../lib/supabase";
import { BRANCH_QR_MAP } from "../Branches/branchQrMap";
import "./branchesNew.css";

const COUNTRY_FLAGS = { TH: "🇹🇭", LA: "🇱🇦", KH: "🇰🇭" };
const STORAGE_LAYOUT = "branches-new-card-layout";
const STORAGE_CARD_SIZE = "branches-new-card-size";
const STORAGE_TEXT_SCALE = "branches-new-card-text-scale";
const STORAGE_ANCHOR = "branches-new-card-anchor";
const STORAGE_LINKS = "branches-new-card-links";
const MAX_ROWS_PER_COLUMN = 4;
const DEFAULT_WIDTH = 220;
const DEFAULT_HEIGHT = 200;
const MIN_WIDTH = 110;
const MIN_HEIGHT = 60;
const MAP_BOUNDS = { minLat: 5, maxLat: 22, minLng: 97, maxLng: 108 };
const SNAP_TO_PIN_DISTANCE = 35;

function normalizeLink(link) {
  if (!link || typeof link !== "object") return null;
  if (link.end && typeof link.end.x === "number" && typeof link.end.y === "number") {
    return {
      end: { x: link.end.x, y: link.end.y },
      control: link.control && typeof link.control.x === "number" && typeof link.control.y === "number"
        ? { x: link.control.x, y: link.control.y }
        : undefined,
      connectedToPin: !!link.connectedToPin,
    };
  }
  if (typeof link.x === "number" && typeof link.y === "number") {
    return { end: { x: link.x, y: link.y }, connectedToPin: false };
  }
  return null;
}

const LANG_SUFFIX = { th: "", en: "_en", id: "_id", ms: "_ms", ar: "_ar" };
const getLocalizedBranch = (row, field, lang) => {
  const suf = LANG_SUFFIX[lang];
  const val = suf && row[`${field}${suf}`] ? row[`${field}${suf}`] : row[field];
  return val || row[field] || "";
};

const BranchesNew = ({ language = "th", t = {} }) => {
  const bp = t.branchesPage || {};
  const countryNames = { TH: bp.countryTh || "ไทย", LA: bp.countryLa || "ลาว", KH: bp.countryKh || "กัมพูชา" };
  const mainRef = useRef(null);
  const mapWrapRef = useRef(null);
  const [selectedProvince, setSelectedProvince] = useState(null);
  const [provincesWithBranches, setProvincesWithBranches] = useState([]);
  const provincesWithBranchesRef = useRef([]); // Ref for stable access in callbacks
  const [cardLayout, setCardLayout] = useState({});
  const [cardSize, setCardSize] = useState(null);
  const [textScale, setTextScale] = useState(1);
  const [mapWrapRect, setMapWrapRect] = useState(null);
  const [isEditMode, setIsEditMode] = useState(false);
  const [draggingId, setDraggingId] = useState(null);
  const dragRef = useRef({ offsetX: 0, offsetY: 0 });
  const [resizing, setResizing] = useState(false);
  const resizeRef = useRef({ startX: 0, startY: 0, startW: DEFAULT_WIDTH, startH: DEFAULT_HEIGHT });
  const [anchorPos, setAnchorPos] = useState({ x: 20, y: 140 });
  const [draggingAnchor, setDraggingAnchor] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [links, setLinks] = useState({});
  const [creatingLinkFor, setCreatingLinkFor] = useState(null);
  const [linkPreview, setLinkPreview] = useState(null);
  const [editingLinkFor, setEditingLinkFor] = useState(null);
  const [draggingLinkHandle, setDraggingLinkHandle] = useState(null);
  const linkHandleRef = useRef({ startX: 0, startY: 0, startRel: null });
  const [hoveredCardProvinceId, setHoveredCardProvinceId] = useState(null);
  const [detailProvinceItem, setDetailProvinceItem] = useState(null);
  const [detailBranches, setDetailBranches] = useState([]);
  const [hasEditAccess, setHasEditAccess] = useState(() => {
    const urlParams = new URLSearchParams(window.location.search);
    return urlParams.get("edit") === "true";
  });

  // โหลดและ sync ข้อมูลจาก branch_map_positions (เชื่อมกับหลังบ้าน)
  const BRANCH_MAP_ID = "00000000-0000-0000-0000-000000000000";
  
  useEffect(() => {
    const loadData = async () => {
      try {
        const { data, error } = await supabase
          .from("branch_map_positions")
          .select("edit_mode_enabled, card_layout, card_size, text_scale, anchor_pos, card_links")
          .eq("id", BRANCH_MAP_ID)
          .single();

        if (error) {
            console.warn("Error loading branch map data:", error);
            // Fallback to localStorage if DB load fails
            loadFromLocalStorage();
            return;
        }

        // 1. Edit Mode
        const dbEditMode = data?.edit_mode_enabled ?? false;
        const urlEdit = new URLSearchParams(window.location.search).get("edit") === "true";
        const access = urlEdit || dbEditMode;
        setHasEditAccess((prev) => (prev !== access ? access : prev));
        setIsEditMode((prev) => (prev !== dbEditMode ? dbEditMode : prev));

        // 2. Load Layout Data (Priority: DB > LocalStorage)
        if (data.card_layout && Object.keys(data.card_layout).length > 0) {
            setCardLayout(data.card_layout);
        } else {
            loadFromLocalStorage(STORAGE_LAYOUT, setCardLayout);
        }

        if (data.card_size) {
            setCardSize(data.card_size);
        } else {
            loadFromLocalStorage(STORAGE_CARD_SIZE, setCardSize);
        }

        if (data.text_scale) {
            setTextScale(data.text_scale);
        } else {
            loadFromLocalStorage(STORAGE_TEXT_SCALE, (val) => setTextScale(parseFloat(val) || 1));
        }

        if (data.anchor_pos) {
            setAnchorPos(data.anchor_pos);
        } else {
            loadFromLocalStorage(STORAGE_ANCHOR, setAnchorPos);
        }

        if (data.card_links && Object.keys(data.card_links).length > 0) {
            setLinks(data.card_links);
        } else {
            loadFromLocalStorage(STORAGE_LINKS, (val) => {
                if (val && typeof val === "object") {
                    const normalized = {};
                    Object.keys(val).forEach((id) => {
                      const L = normalizeLink(val[id]);
                      if (L) normalized[id] = L;
                    });
                    setLinks(normalized);
                }
            });
        }

      } catch (err) {
        console.warn("Failed to load map data:", err);
        loadFromLocalStorage();
      }
    };

    const loadFromLocalStorage = (key, setter) => {
        if (!key) {
            // Load all if no key specified
            try {
                const savedLayout = localStorage.getItem(STORAGE_LAYOUT);
                if (savedLayout) setCardLayout(JSON.parse(savedLayout));
                
                const savedSize = localStorage.getItem(STORAGE_CARD_SIZE);
                if (savedSize) setCardSize(JSON.parse(savedSize));
                
                const savedScale = localStorage.getItem(STORAGE_TEXT_SCALE);
                if (savedScale) setTextScale(parseFloat(savedScale) || 1);
                
                const savedAnchor = localStorage.getItem(STORAGE_ANCHOR);
                if (savedAnchor) setAnchorPos(JSON.parse(savedAnchor));
                
                const savedLinks = localStorage.getItem(STORAGE_LINKS);
                if (savedLinks) {
                    const parsed = JSON.parse(savedLinks);
                    const normalized = {};
                    Object.keys(parsed).forEach((id) => {
                        const L = normalizeLink(parsed[id]);
                        if (L) normalized[id] = L;
                    });
                    setLinks(normalized);
                }
            } catch (e) { console.error(e); }
            return;
        }
        
        try {
            const saved = localStorage.getItem(key);
            if (saved) {
                const parsed = JSON.parse(saved);
                if (setter) setter(parsed);
            }
        } catch (e) { console.error(e); }
    };

    loadData();
    
    // Poll only for edit mode status (lighter query)
    const poll = setInterval(async () => {
        const { data } = await supabase
          .from("branch_map_positions")
          .select("edit_mode_enabled")
          .eq("id", BRANCH_MAP_ID)
          .single();
        if (data) {
            const dbValue = data.edit_mode_enabled;
            const urlEdit = new URLSearchParams(window.location.search).get("edit") === "true";
            setHasEditAccess(urlEdit || dbValue);
            setIsEditMode(dbValue);
        }
    }, 5000);
    
    return () => clearInterval(poll);
  }, []);

  // Save to Supabase (Debounced)
  const saveTimeoutRef = useRef(null);

  const saveToSupabase = useCallback(async (data) => {
    if (!hasEditAccess && !isEditMode) return; // Only save if in edit mode
    try {
      await supabase
        .from("branch_map_positions")
        .update(data)
        .eq("id", BRANCH_MAP_ID);
    } catch (err) {
      console.warn("Failed to save branch map positions:", err);
    }
  }, [hasEditAccess, isEditMode]);

  // Trigger save when state changes
  useEffect(() => {
    if (!isEditMode) return;
    
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    
    saveTimeoutRef.current = setTimeout(() => {
      saveToSupabase({
        card_layout: cardLayout,
        card_size: cardSize,
        text_scale: textScale,
        anchor_pos: anchorPos,
        card_links: links,
      });
    }, 2000); // Save after 2 seconds of inactivity

    return () => clearTimeout(saveTimeoutRef.current);
  }, [cardLayout, cardSize, textScale, anchorPos, links, isEditMode, saveToSupabase]);

  const handleManualSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      await saveToSupabase({
        card_layout: cardLayout,
        card_size: cardSize,
        text_scale: textScale,
        anchor_pos: anchorPos,
        card_links: links,
      });
      alert(bp.saveSuccess || "บันทึกเรียบร้อยแล้ว");
    } catch (error) {
      console.error("Save error:", error);
      alert("เกิดข้อผิดพลาดในการบันทึก");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleEditMode = useCallback(async () => {
    const newValue = !isEditMode;
    try {
      const { error } = await supabase
        .from("branch_map_positions")
        .update({ edit_mode_enabled: newValue })
        .eq("id", BRANCH_MAP_ID);

      if (error) throw error;
      setIsEditMode(newValue);
    } catch (err) {
      console.warn("Failed to save edit mode:", err);
      // Fallback local state if DB fails
      setIsEditMode(newValue);
    }
  }, [isEditMode]);

  // Keyboard shortcut Ctrl+Shift+E = เปิด/ปิดโหมดแก้ไข (sync กับ DB)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === "E") {
        e.preventDefault();
        setHasEditAccess(true);
        handleToggleEditMode();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handleToggleEditMode]);

  const updateMapWrapRect = useCallback(() => {
    if (!mapWrapRef.current || !mainRef.current) return;
    const rect = mapWrapRef.current.getBoundingClientRect();
    const mainRect = mainRef.current.getBoundingClientRect();
    setMapWrapRect({
      left: rect.left - mainRect.left,
      top: rect.top - mainRect.top,
      width: rect.width,
      height: rect.height,
    });
  }, []);

  useEffect(() => {
    const t = setTimeout(updateMapWrapRect, 150);
    const ro = new ResizeObserver(updateMapWrapRect);
    const wrap = mapWrapRef.current;
    const main = mainRef.current;
    if (wrap) ro.observe(wrap);
    if (main) ro.observe(main);
    return () => {
      clearTimeout(t);
      ro.disconnect();
    };
  }, [updateMapWrapRect, provincesWithBranches.length]);

  const handleProvinceClick = useCallback((province) => {
    setSelectedProvince(province);
    // Mobile: Open detail modal directly when clicking a province on map
    if (window.innerWidth <= 768) {
      const item = provincesWithBranchesRef.current.find(p => p.provinceId === province.id);
      if (item) {
        setDetailProvinceItem(item);
      }
    }
  }, []);

  const handleProvincesWithBranches = useCallback((list) => {
    setProvincesWithBranches(list || []);
    provincesWithBranchesRef.current = list || [];
  }, []);

  // โหลดรายละเอียดสาขาเต็มเมื่อเปิด modal
  useEffect(() => {
    if (!detailProvinceItem) {
      setDetailBranches([]);
      return;
    }
    const provinceId = detailProvinceItem.provinceId;
    const dbProvinceId = provinceId === "KH-12" ? "KH-PP" : provinceId;
    let cancelled = false;
    (async () => {
      try {
        const { data, error } = await supabase
          .from("branches")
          .select("*")
          .eq("province_id", dbProvinceId)
          .eq("is_active", true)
          .eq("is_open", true)
          .order("city");
        if (!cancelled && !error) setDetailBranches(data || []);
      } catch (_) {}
    })();
    return () => { cancelled = true; };
  }, [detailProvinceItem]);

  const getLayout = (provinceId, index) => {
    const layout = cardLayout[provinceId];
    const baseWidth = cardSize?.width ?? DEFAULT_WIDTH;
    const baseHeight = cardSize?.height ?? DEFAULT_HEIGHT;
    const anchorX = anchorPos?.x ?? 20;
    const anchorY = anchorPos?.y ?? 140;
    const col = Math.floor(index / MAX_ROWS_PER_COLUMN);
    const row = index % MAX_ROWS_PER_COLUMN;
    const defaultX = anchorX + col * (baseWidth + 40);
    const defaultY = anchorY + row * (baseHeight + 24);
    return {
      left: layout?.x ?? defaultX,
      top: layout?.y ?? defaultY,
      width: baseWidth,
      height: baseHeight,
    };
  };

  const handleCardMouseDown = (e, provinceId) => {
    if (!isEditMode) return;
    if (e.target.closest(".branches-new-resize-handle")) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    const mainRect = mainRef.current?.getBoundingClientRect();
    if (!mainRect) return;
    setDraggingId(provinceId);
    dragRef.current = {
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
    };
  };

  useEffect(() => {
    if (!draggingId) return;
    const onMove = (e) => {
      const mainRect = mainRef.current?.getBoundingClientRect();
      if (!mainRect) return;
      setCardLayout((prev) => {
        const cur = prev[draggingId] || {};
        const baseWidth = cardSize?.width ?? DEFAULT_WIDTH;
        const baseHeight = cardSize?.height ?? DEFAULT_HEIGHT;
        const rawX = e.clientX - mainRect.left - dragRef.current.offsetX;
        const rawY = e.clientY - mainRect.top - dragRef.current.offsetY;
        const margin = 8;
        const maxX = Math.max(margin, mainRect.width - baseWidth - margin);
        const maxY = Math.max(margin, mainRect.height - baseHeight - margin);
        const clampedX = Math.min(maxX, Math.max(margin, rawX));
        const clampedY = Math.min(maxY, Math.max(margin, rawY));
        const next = {
          ...prev,
          [draggingId]: {
            ...cur,
            x: Math.round(clampedX),
            y: Math.round(clampedY),
          },
        };
        try {
          localStorage.setItem(STORAGE_LAYOUT, JSON.stringify(next));
        } catch (_) {}
        return next;
      });
    };
    const onUp = () => setDraggingId(null);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, [draggingId]);

  const centroidToPin = useCallback((centroid) => {
    if (!centroid || !mapWrapRect) return null;
    const { width, height } = mapWrapRect;
    const x = ((centroid.longitude - MAP_BOUNDS.minLng) / (MAP_BOUNDS.maxLng - MAP_BOUNDS.minLng)) * width;
    const y = (1 - (centroid.latitude - MAP_BOUNDS.minLat) / (MAP_BOUNDS.maxLat - MAP_BOUNDS.minLat)) * height;
    return { x, y };
  }, [mapWrapRect]);

  const getPinPx = useCallback((provinceId, centroid) => {
    if (!mapWrapRect) return null;
    return centroidToPin(centroid);
  }, [mapWrapRect, centroidToPin]);

  const handleResizeMouseDown = (e) => {
    if (!isEditMode) return;
    e.stopPropagation();
    const sampleId = provincesWithBranches[0]?.provinceId;
    const sampleLayout = sampleId ? getLayout(sampleId, 0) : { width: DEFAULT_WIDTH, height: DEFAULT_HEIGHT };
    resizeRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      startW: sampleLayout.width,
      startH: sampleLayout.height,
    };
    setResizing(true);
  };

  useEffect(() => {
    if (!resizing) return;
    const onMove = (e) => {
      const { startX, startY, startW, startH } = resizeRef.current;
      const deltaX = e.clientX - startX;
      const deltaY = e.clientY - startY;
      const newW = Math.max(MIN_WIDTH, startW + deltaX);
      const newH = Math.max(MIN_HEIGHT, startH + deltaY);
      const size = { width: newW, height: newH };
      setCardSize(size);
      try {
        localStorage.setItem(STORAGE_CARD_SIZE, JSON.stringify(size));
      } catch (_) {}
    };
    const onUp = () => setResizing(false);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, [resizing, provincesWithBranches.length]);

  const adjustTextScale = (delta) => {
    setTextScale((prev) => {
      const next = Math.min(1.6, Math.max(0.6, +(prev + delta).toFixed(2)));
      try {
        localStorage.setItem(STORAGE_TEXT_SCALE, String(next));
      } catch (_) {}
      return next;
    });
  };

  const handleStartCreateLink = (provinceId, event) => {
    if (!isEditMode) return;
    event.stopPropagation();
    event.preventDefault();
    setCreatingLinkFor(provinceId);
    setLinkPreview(null);
  };

  const handleAnchorMouseDown = (e) => {
    if (!isEditMode) return;
    e.preventDefault();
    setDraggingAnchor(true);
  };

  useEffect(() => {
    if (!creatingLinkFor) return;
    const onMove = (e) => {
      if (!mapWrapRect || !mainRef.current) return;
      const mainRect = mainRef.current.getBoundingClientRect();
      const xInMain = e.clientX - mainRect.left;
      const yInMain = e.clientY - mainRect.top;
      const x = xInMain - mapWrapRect.left;
      const y = yInMain - mapWrapRect.top;
      if (x < 0 || y < 0 || x > mapWrapRect.width || y > mapWrapRect.height) {
        setLinkPreview(null);
        return;
      }
      setLinkPreview({ x, y });
    };
    const onUp = (e) => {
      if (mapWrapRect && mainRef.current) {
        const mainRect = mainRef.current.getBoundingClientRect();
        const xInMain = e.clientX - mainRect.left;
        const yInMain = e.clientY - mainRect.top;
        const x = xInMain - mapWrapRect.left;
        const y = yInMain - mapWrapRect.top;
        if (x >= 0 && y >= 0 && x <= mapWrapRect.width && y <= mapWrapRect.height) {
          const rel = { x: x / mapWrapRect.width, y: y / mapWrapRect.height };
          setLinks((prev) => {
            const next = { ...prev, [creatingLinkFor]: { end: rel, connectedToPin: false } };
            try {
              localStorage.setItem(STORAGE_LINKS, JSON.stringify(next));
            } catch (_) {}
            return next;
          });
        }
      }
      setCreatingLinkFor(null);
      setLinkPreview(null);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, [creatingLinkFor, mapWrapRect]);

  const handlePathClick = (e, provinceId) => {
    if (!isEditMode) return;
    e.stopPropagation();
    setEditingLinkFor(provinceId);
  };

  const handleLinkHandleMouseDown = (provinceId, type, rel, e) => {
    if (!isEditMode) return;
    e.stopPropagation();
    e.preventDefault();
    setDraggingLinkHandle({ provinceId, type });
    linkHandleRef.current = { startX: e.clientX, startY: e.clientY, startRel: { ...rel } };
  };

  useEffect(() => {
    if (!draggingLinkHandle || !mapWrapRect || !mainRef.current) return;
    const { provinceId, type } = draggingLinkHandle;
    const onMove = (e) => {
      const mainRect = mainRef.current.getBoundingClientRect();
      const xInMain = e.clientX - mainRect.left;
      const yInMain = e.clientY - mainRect.top;
      const x = (xInMain - mapWrapRect.left) / mapWrapRect.width;
      const y = (yInMain - mapWrapRect.top) / mapWrapRect.height;
      const rel = { x: Math.max(0, Math.min(1, x)), y: Math.max(0, Math.min(1, y)) };
      setLinks((prev) => {
        const cur = prev[provinceId] ? normalizeLink(prev[provinceId]) : null;
        if (!cur) return prev;
        const updated = { ...cur, [type]: rel };
        if (type === "end") updated.connectedToPin = false;
        const next = { ...prev, [provinceId]: updated };
        try {
          localStorage.setItem(STORAGE_LINKS, JSON.stringify(next));
        } catch (_) {}
        return next;
      });
    };
    const onUp = (e) => {
      if (type === "end") {
        const mainRect = mainRef.current.getBoundingClientRect();
        const xInMain = e.clientX - mainRect.left;
        const yInMain = e.clientY - mainRect.top;
        const px = xInMain - mapWrapRect.left;
        const py = yInMain - mapWrapRect.top;
        const item = provincesWithBranches.find((p) => p.provinceId === provinceId);
        const pin = item?.centroid ? getPinPx(provinceId, item.centroid) : null;
        if (pin) {
          const dist = Math.hypot(px - pin.x, py - pin.y);
          if (dist <= SNAP_TO_PIN_DISTANCE) {
            setLinks((prev) => {
              const cur = prev[provinceId] ? normalizeLink(prev[provinceId]) : null;
              if (!cur) return prev;
              const next = {
                ...prev,
                [provinceId]: { ...cur, connectedToPin: true, end: { x: pin.x / mapWrapRect.width, y: pin.y / mapWrapRect.height } },
              };
              try {
                localStorage.setItem(STORAGE_LINKS, JSON.stringify(next));
              } catch (_) {}
              return next;
            });
          }
        }
      }
      setDraggingLinkHandle(null);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, [draggingLinkHandle, mapWrapRect, provincesWithBranches, getPinPx]);

  useEffect(() => {
    if (!draggingAnchor) return;
    const onMove = (e) => {
      const mainRect = mainRef.current?.getBoundingClientRect();
      if (!mainRect) return;
      const margin = 8;
      const x = Math.min(
        Math.max(margin, e.clientX - mainRect.left),
        Math.max(margin, mainRect.width - margin)
      );
      const y = Math.min(
        Math.max(margin + 80, e.clientY - mainRect.top),
        Math.max(margin + 80, mainRect.height - margin)
      );
      const next = { x, y };
      setAnchorPos(next);
      try {
        localStorage.setItem(STORAGE_ANCHOR, JSON.stringify(next));
      } catch (_) {}
    };
    const onUp = () => setDraggingAnchor(false);
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
    return () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
  }, [draggingAnchor]);

  return (
    <div ref={mainRef} className={`branches-new ${isEditMode ? "is-edit-mode" : ""}`}>
      {selectedProvince && (
        <div className="branches-new-header">
          <p className="branches-new-selected">
            {COUNTRY_FLAGS[selectedProvince.country]} {bp.province || "จังหวัด"}: <strong>{selectedProvince.name}</strong>
            <span className="branches-new-selected-country">({selectedProvince.countryName})</span>
          </p>
        </div>
      )}

      {hasEditAccess && (
        <button
          type="button"
          className={`branches-new-edit-toggle ${isEditMode ? "active" : ""}`}
          onClick={handleToggleEditMode}
        >
          <span className="branches-new-edit-icon" aria-hidden>✏️</span>
          {isEditMode ? (bp.editModeOn || "ปิดโหมดแก้ไข") : (bp.editModeOff || "เปิดโหมดแก้ไข")}
        </button>
      )}

      {isEditMode && (
        <>
          <div className="branches-new-font-controls">
            <button
              type="button"
              className="branches-new-font-btn branches-new-font-btn--small"
              onClick={() => adjustTextScale(-0.1)}
            >
              A-
            </button>
            <button
              type="button"
              className="branches-new-font-btn branches-new-font-btn--large"
              onClick={() => adjustTextScale(0.1)}
            >
              A+
            </button>
          </div>
          <button
            type="button"
            className="branches-new-save-layout"
            onClick={handleManualSave}
            disabled={isSaving}
          >
            💾 {isSaving ? (bp.saving || "กำลังบันทึก...") : (bp.saveLayout || "บันทึกตำแหน่ง")}
          </button>
          <button
            type="button"
            className="branches-new-reset-layout"
            onClick={() => {
              setCardLayout({});
              try {
                localStorage.removeItem(STORAGE_LAYOUT);
              } catch (_) {}
            }}
          >
            {bp.resetCards || "รีเซ็ตตำแหน่งการ์ด"}
          </button>
          <button
            type="button"
            className="branches-new-anchor-handle"
            style={{ left: anchorPos.x, top: anchorPos.y }}
            onMouseDown={handleAnchorMouseDown}
          >
            ↘ {bp.cardAnchor || "จุดเริ่มการ์ด"}
          </button>
        </>
      )}

      {provincesWithBranches.map((item, index) => {
        const layout = getLayout(item.provinceId, index);
        const baseWidth = cardSize?.width ?? DEFAULT_WIDTH;
        const baseHeight = cardSize?.height ?? DEFAULT_HEIGHT;
        const sizeRatio = Math.min(baseWidth / DEFAULT_WIDTH, baseHeight / DEFAULT_HEIGHT);
        // ยกเลิกการย่อ/ขยายตัวอักษรตามขนาดการ์ด ให้ควบคุมด้วยปุ่ม A-/A+ เท่านั้น
        const scale = Math.max(0.6, Math.min(1.6, textScale));
        return (
          <div
            key={item.provinceId}
            className={`branches-new-province-card branches-new-card-${(item.countryCode || "th").toLowerCase()} ${isEditMode ? "branches-new-card-draggable" : ""} ${hoveredCardProvinceId === item.provinceId ? "branches-new-province-card--link-hovered" : ""} ${hoveredCardProvinceId && hoveredCardProvinceId !== item.provinceId ? "branches-new-province-card--dim" : ""}`}
            style={{
              left: layout.left,
              top: layout.top,
              width: layout.width,
              height: layout.height,
              "--card-scale": scale,
              zIndex: draggingId === item.provinceId ? 1000 : 100 + index,
            }}
            onMouseDown={(e) => handleCardMouseDown(e, item.provinceId)}
            onClick={() => {
              if (!isEditMode) setDetailProvinceItem(item);
            }}
            onMouseEnter={() => setHoveredCardProvinceId(item.provinceId)}
            onMouseLeave={() => setHoveredCardProvinceId(null)}
          >
            {isEditMode && (
              <>
                <div
                  className="branches-new-resize-handle branches-new-resize-handle--br"
                  onMouseDown={handleResizeMouseDown}
                  aria-label="ปรับขนาดการ์ด"
                />
                <div
                  className="branches-new-resize-handle branches-new-resize-handle--tr"
                  onMouseDown={handleResizeMouseDown}
                  aria-label="ปรับขนาดการ์ด"
                />
                <div
                  className="branches-new-resize-handle branches-new-resize-handle--bl"
                  onMouseDown={handleResizeMouseDown}
                  aria-label="ปรับขนาดการ์ด"
                />
                <div
                  className="branches-new-resize-handle branches-new-resize-handle--tl"
                  onMouseDown={handleResizeMouseDown}
                  aria-label="ปรับขนาดการ์ด"
                />
                <button
                  type="button"
                  className="branches-new-link-add"
                  onMouseDown={(e) => handleStartCreateLink(item.provinceId, e)}
                  title={bp.dragToConnect || "ลากเพื่อเชื่อมการ์ดกับจุดบนแผนที่"}
                >
                  +
                </button>
              </>
            )}
            <div className="branches-new-province-card-inner">
              <h3 className="branches-new-province-card-title">
                {item.provinceName}
              </h3>
              <ul className="branches-new-province-card-list">
                {(item.branches || []).map((b, i) => (
                  <li key={i} className="branches-new-province-card-branch">
                    <span className="branches-new-province-card-branch-name">{b.name}</span>
                    <span className="branches-new-province-card-meta">
                      {item.provinceName} · {countryNames[item.countryCode] || item.countryCode}
                    </span>
                    {b.phone && (
                      <span className="branches-new-province-card-phone">
                        <a href={`tel:${b.phone}`}>{b.phone}</a>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        );
      })}

      <div ref={mapWrapRef} className="branches-new-map-wrap">
        <RegionMap
          onProvinceClick={handleProvinceClick}
          onProvincesWithBranches={handleProvincesWithBranches}
          useExternalPins
          className="branches-new-map"
          language={language}
          provinceNames={bp.provinceNames || {}}
        />
        {mapWrapRect && (
          <div
            className="branches-new-lines-overlay"
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              width: mapWrapRect.width,
              height: mapWrapRect.height,
              pointerEvents: isEditMode ? "auto" : "none",
              zIndex: 15,
            }}
            aria-hidden
          >
            <svg
              width="100%"
              height="100%"
              viewBox={`0 0 ${mapWrapRect.width} ${mapWrapRect.height}`}
              preserveAspectRatio="none"
              onClick={(e) => { if (e.target.tagName === "svg") setEditingLinkFor(null); }}
            >
              <defs>
                <marker
                  id="branches-new-arrow"
                  markerWidth="10"
                  markerHeight="8"
                  refX="9"
                  refY="4"
                  orient="auto"
                >
                  <path d="M0,0 L10,4 L0,8 Z" fill="#ffffff" />
                </marker>
              </defs>
              {provincesWithBranches.map((item, index) => {
                if (!isEditMode && hoveredCardProvinceId && hoveredCardProvinceId !== item.provinceId) {
                  return null;
                }
                const raw = links[item.provinceId];
                const link = normalizeLink(raw);
                if (!link) return null;
                const layout = getLayout(item.provinceId, index);
                const cardX = layout.left + layout.width / 2 - mapWrapRect.left;
                const cardY = layout.top + layout.height / 2 - mapWrapRect.top;
                const w = mapWrapRect.width;
                const h = mapWrapRect.height;
                const endPx = link.connectedToPin && item.centroid
                  ? getPinPx(item.provinceId, item.centroid)
                  : { x: link.end.x * w, y: link.end.y * h };
                const targetX = endPx.x;
                const targetY = endPx.y;
                const defaultCpx = (cardX + targetX) / 2;
                const defaultCpy = Math.min(cardY, targetY) - 40;
                const cpx = link.control ? link.control.x * w : defaultCpx;
                const cpy = link.control ? link.control.y * h : defaultCpy;
                const d = `M ${cardX} ${cardY} Q ${cpx} ${cpy} ${targetX} ${targetY}`;
                const isEditing = editingLinkFor === item.provinceId;
                const controlRel = link.control || { x: defaultCpx / w, y: defaultCpy / h };
                const endRel = link.connectedToPin && item.centroid
                  ? (() => { const p = getPinPx(item.provinceId, item.centroid); return p ? { x: p.x / w, y: p.y / h } : link.end; })()
                  : link.end;
                return (
                  <g key={item.provinceId}>
                    <path
                      className={`branches-new-link-path ${isEditing ? "branches-new-link-path--editing" : ""} ${!isEditMode ? "branches-new-link-path--draw" : ""} ${hoveredCardProvinceId === item.provinceId ? "branches-new-link-path--hovered" : ""}`}
                      d={d}
                      fill="none"
                      markerEnd="url(#branches-new-arrow)"
                      pathLength={!isEditMode ? 1 : undefined}
                      style={!isEditMode ? { animationDelay: `${index * 0.2}s` } : undefined}
                    />
                    {isEditMode && (
                      <path
                        className="branches-new-link-hit"
                        d={d}
                        fill="none"
                        onClick={(e) => handlePathClick(e, item.provinceId)}
                      />
                    )}
                    {isEditMode && isEditing && (
                      <>
                        <circle
                          className="branches-new-link-handle branches-new-link-handle--control"
                          cx={cpx}
                          cy={cpy}
                          r={6}
                          onMouseDown={(e) => handleLinkHandleMouseDown(item.provinceId, "control", controlRel, e)}
                        />
                        <circle
                          className="branches-new-link-handle branches-new-link-handle--end"
                          cx={targetX}
                          cy={targetY}
                          r={6}
                          onMouseDown={(e) => handleLinkHandleMouseDown(item.provinceId, "end", endRel, e)}
                          title={link.connectedToPin ? "เชื่อมกับมุดจังหวัดแล้ว - ลากเพื่อเลิก" : "ลากไปวางที่มุดจังหวัดเพื่อเชื่อม"}
                        />
                      </>
                    )}
                  </g>
                );
              })}
              {creatingLinkFor && linkPreview && (() => {
                const creatingItemIndex = provincesWithBranches.findIndex(
                  (p) => p.provinceId === creatingLinkFor
                );
                if (creatingItemIndex === -1) return null;
                const layout = getLayout(creatingLinkFor, creatingItemIndex);
                const cardX = layout.left + layout.width / 2 - mapWrapRect.left;
                const cardY = layout.top + layout.height / 2 - mapWrapRect.top;
                const targetX = linkPreview.x;
                const targetY = linkPreview.y;
                const midX = (cardX + targetX) / 2;
                const midY = Math.min(cardY, targetY) - 40;
                const d = `M ${cardX} ${cardY} Q ${midX} ${midY} ${targetX} ${targetY}`;
                return (
                  <path
                    className="branches-new-link-path branches-new-link-path--preview"
                    d={d}
                    fill="none"
                    markerEnd="url(#branches-new-arrow)"
                  />
                );
              })()}
            </svg>
          </div>
        )}
      </div>

      {detailProvinceItem && (
        <div
          className="branches-new-detail-overlay"
          onClick={() => setDetailProvinceItem(null)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === "Escape" && setDetailProvinceItem(null)}
          aria-label={bp.closeDetail || "ปิดรายละเอียด"}
        >
          <div
            className="branches-new-detail-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="branches-new-detail-header">
              <h2>
                {COUNTRY_FLAGS[detailProvinceItem.countryCode] || ""}{" "}
                {detailProvinceItem.provinceName}
              </h2>
              <button
                type="button"
                className="branches-new-detail-close"
                onClick={() => setDetailProvinceItem(null)}
                aria-label="ปิด"
              >
                ×
              </button>
            </div>
            <div className="branches-new-detail-body">
              {(detailBranches.length ? detailBranches : detailProvinceItem.branches || []).map((b, i) => (
                <div key={i} className="branches-new-detail-branch">
                  <h3>{getLocalizedBranch(b, "name", language)}</h3>
                  <p className="branches-new-detail-meta">{getLocalizedBranch(b, "city", language)} · {countryNames[detailProvinceItem.countryCode] || detailProvinceItem.countryCode}</p>
                  {(getLocalizedBranch(b, "address", language)) && <p className="branches-new-detail-address">{getLocalizedBranch(b, "address", language)}</p>}
                  {b.phone && (
                    <p className="branches-new-detail-phone">
                      <a href={`tel:${b.phone}`}>{b.phone}</a>
                    </p>
                  )}
                  {b.email && (
                    <p className="branches-new-detail-email">
                      <a href={`mailto:${b.email}`}>{b.email}</a>
                    </p>
                  )}
                  {b.line && (
                    <p className="branches-new-detail-line">
                      <a href={b.line.startsWith("http") ? b.line : `https://${b.line}`} target="_blank" rel="noopener noreferrer">
                        LINE
                      </a>
                    </p>
                  )}
                  {b.google_map_url && (
                    <p className="branches-new-detail-map">
                      <a href={b.google_map_url.startsWith("http") ? b.google_map_url : `https://${b.google_map_url}`} target="_blank" rel="noopener noreferrer">
                        {bp.openGoogleMaps || "เปิดใน Google Maps"}
                      </a>
                    </p>
                  )}
                  {b.hours && <p className="branches-new-detail-hours">{(bp.businessHours || "เวลาทำการ")}: {b.hours}</p>}
                  {b.closed && <p className="branches-new-detail-closed">{b.closed}</p>}
                  {(b.qr_code_url || BRANCH_QR_MAP[b.name] || BRANCH_QR_MAP[getLocalizedBranch(b, "name", "th")]) && (
                    <div className="branches-new-detail-qr">
                      <img src={b.qr_code_url || BRANCH_QR_MAP[b.name] || BRANCH_QR_MAP[getLocalizedBranch(b, "name", "th")]} alt={`QR ${getLocalizedBranch(b, "name", language)}`} width={120} height={120} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BranchesNew;
