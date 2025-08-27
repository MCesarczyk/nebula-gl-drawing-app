"use client";

import { useState, useCallback } from "react";
import Map from "react-map-gl/maplibre";
import { DeckGL } from "@deck.gl/react";
import {
  EditableGeoJsonLayer,
  DrawPolygonMode,
  DrawLineStringMode,
  ViewMode,
} from "nebula.gl";
import { Button } from "@/components/ui/button";
import { Download, Square, Minus, MousePointer } from "lucide-react";

interface ViewState {
  longitude: number;
  latitude: number;
  zoom: number;
}

const INITIAL_VIEW_STATE: ViewState = {
  longitude: -122.4,
  latitude: 37.8,
  zoom: 11,
};

type DrawingMode = "view" | "drawPolygon" | "drawLineString";

export default function Home() {
  const [viewState, setViewState] = useState(INITIAL_VIEW_STATE);
  const [features, setFeatures] = useState<any[]>([]);
  const [mode, setMode] = useState<DrawingMode>("view");

  const getModeHandler = useCallback(() => {
    switch (mode) {
      case "drawPolygon":
        return DrawPolygonMode;
      case "drawLineString":
        return DrawLineStringMode;
      default:
        return ViewMode;
    }
  }, [mode]);

  const handleEdit = useCallback(({ updatedData }: any) => {
    setFeatures(updatedData.features);
  }, []);

  const saveGeoJSON = useCallback(() => {
    const geoJson = {
      type: "FeatureCollection",
      features: features,
    };

    const dataStr = JSON.stringify(geoJson, null, 2);
    const dataUri =
      "data:application/json;charset=utf-8," + encodeURIComponent(dataStr);

    const exportFileDefaultName = `drawing-${Date.now()}.geojson`;

    const linkElement = document.createElement("a");
    linkElement.setAttribute("href", dataUri);
    linkElement.setAttribute("download", exportFileDefaultName);
    linkElement.click();
  }, [features]);

  const clearAll = useCallback(() => {
    setFeatures([]);
  }, []);

  // @ts-expect-error nebula.gl improperly typed constructor
  const layer = new EditableGeoJsonLayer({
    id: "geojson-layer",
    data: {
      type: "FeatureCollection",
      features: features,
    },
    mode: getModeHandler(),
    selectedFeatureIndexes: [],
    onEdit: handleEdit,
    getLineColor: [60, 180, 75, 255],
    getFillColor: [60, 180, 75, 100],
    getRadius: 8,
    lineWidthMinPixels: 2,
  });

  return (
    <div className="relative w-full h-screen">
      <DeckGL
        viewState={viewState}
        onViewStateChange={({ viewState }: { viewState: ViewState }): void =>
          setViewState(viewState)
        }
        controller={{ dragRotate: false }}
        layers={[layer]}
        style={{ position: "relative" }}
      >
        <Map
          mapStyle="https://basemaps.cartocdn.com/gl/positron-gl-style/style.json"
          style={{ width: "100%", height: "100%" }}
        />
      </DeckGL>

      {/* Toolbar */}
      <div className="absolute top-4 left-4 bg-white rounded-lg shadow-lg p-2 flex flex-col gap-2">
        <Button
          variant={mode === "view" ? "default" : "outline"}
          size="sm"
          onClick={() => setMode("view")}
          className="flex items-center gap-2"
        >
          <MousePointer size={16} />
          Select
        </Button>

        <Button
          variant={mode === "drawLineString" ? "default" : "outline"}
          size="sm"
          onClick={() => setMode("drawLineString")}
          className="flex items-center gap-2"
        >
          <Minus size={16} />
          Line
        </Button>

        <Button
          variant={mode === "drawPolygon" ? "default" : "outline"}
          size="sm"
          onClick={() => setMode("drawPolygon")}
          className="flex items-center gap-2"
        >
          <Square size={16} />
          Polygon
        </Button>

        <div className="border-t pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={saveGeoJSON}
            disabled={features.length === 0}
            className="flex items-center gap-2 w-full"
          >
            <Download size={16} />
            Save GeoJSON
          </Button>

          <Button
            variant="destructive"
            size="sm"
            onClick={clearAll}
            disabled={features.length === 0}
            className="w-full mt-1"
          >
            Clear All
          </Button>
        </div>
      </div>

      {/* Instructions */}
      <div className="absolute bottom-4 left-4 bg-black/80 text-white p-3 rounded-lg text-sm max-w-xs">
        <p className="font-semibold mb-1">Instructions:</p>
        <p>• Select a drawing tool from the toolbar</p>
        <p>• Click on the map to start drawing</p>
        <p>• For polygons: click to add points, double-click to finish</p>
        <p>• For lines: click to add points, double-click to finish</p>
        <p>• Use Save GeoJSON to download your drawings</p>
      </div>
    </div>
  );
}
