import { geoIdentity, geoPath } from 'd3-geo';
import type { FeatureCollection, Polygon } from 'geojson';
import { NIGERIA_STATE_LABELS, type NigeriaState } from '@constructtrack/types';
import nigeria from '../../assets/nigeria-states.json';

// Local boundaries from so-dipe/GeoJSON (MIT). The last feature is a country
// marker, not an administrative area. A planar fit keeps polygon winding from
// turning each state into its spherical complement in D3.
const states = {
  type: 'FeatureCollection',
  features: nigeria.features.filter(({ geometry, properties }) =>
    geometry.type === 'Polygon' && properties.state && Object.hasOwn(NIGERIA_STATE_LABELS, properties.state)),
} as FeatureCollection<Polygon, { state: NigeriaState }>;

export const mapWidth = 520;
export const mapHeight = 440;
const projection = geoIdentity().reflectY(true).fitExtent([[5, 5], [mapWidth - 5, mapHeight - 5]], states);
const path = geoPath(projection);

// The SVG viewBox scales these paths without measuring the parent on resize.
export const stateShapes = states.features.map((feature) => ({
  state: feature.properties.state,
  name: NIGERIA_STATE_LABELS[feature.properties.state],
  d: path(feature) ?? '',
  center: path.centroid(feature),
}));
