import "mapbox-gl/dist/mapbox-gl.css";
import Map, { Layer, Marker, Source } from "react-map-gl/mapbox";
import type { Feature, LineString } from "geojson";
import type { City } from "~/lib/cities";

type Props = { from: City; to: City; token: string };

export default function MapboxRouteMap({ from, to, token }: Props) {
  const line: Feature<LineString> = {
    type: "Feature",
    properties: {},
    geometry: {
      type: "LineString",
      coordinates: [
        [from.lng, from.lat],
        [to.lng, to.lat],
      ],
    },
  };

  return (
    <Map
      key={`${from.slug}-${to.slug}`}
      mapboxAccessToken={token}
      mapStyle="mapbox://styles/mapbox/light-v11"
      initialViewState={{
        bounds: [
          [Math.min(from.lng, to.lng), Math.min(from.lat, to.lat)],
          [Math.max(from.lng, to.lng), Math.max(from.lat, to.lat)],
        ],
        fitBoundsOptions: { padding: 60 },
      }}
      style={{ width: "100%", height: "100%" }}
      cooperativeGestures
    >
      <Source id="route" type="geojson" data={line}>
        <Layer
          id="route-line"
          type="line"
          paint={{ "line-color": "#047857", "line-width": 3, "line-dasharray": [2, 1] }}
        />
      </Source>
      {[from, to].map((c) => (
        <Marker key={c.slug} longitude={c.lng} latitude={c.lat} color="#047857" />
      ))}
    </Map>
  );
}
