package com.vistor.backend.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.annotation.PostConstruct;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;

@Service
public class CampusService {

    private final ObjectMapper objectMapper = new ObjectMapper();
    private Map<String, Object> buildingsGeoJson;
    private Map<String, Object> roadsGeoJson;

    // Adjacency list: NodeKey ("lng,lat") -> List of Neighbor Edges
    private final Map<String, List<Edge>> graph = new HashMap<>();
    private final Map<String, double[]> nodeCoords = new HashMap<>(); // key -> [lng, lat]

    private record Edge(String to, double weight) {}
    private record NodeDist(String node, double dist) implements Comparable<NodeDist> {
        @Override
        public int compareTo(NodeDist other) {
            return Double.compare(this.dist, other.dist);
        }
    }

    @PostConstruct
    public void init() throws IOException {
        buildingsGeoJson = loadGeoJsonAsMap("geojson/campus_buildings.geojson");
        roadsGeoJson = loadGeoJsonAsMap("geojson/campus_roads.geojson");

        JsonNode roadsNode = objectMapper.valueToTree(roadsGeoJson);
        buildRoadGraph(roadsNode);
        connectNearbyNodes(20.0); // Bridge road junctions/gaps within 20 meters
    }

    private void connectNearbyNodes(double maxGapMeters) {
        List<String> keys = new ArrayList<>(nodeCoords.keySet());
        for (int i = 0; i < keys.size(); i++) {
            String k1 = keys.get(i);
            double[] c1 = nodeCoords.get(k1);
            for (int j = i + 1; j < keys.size(); j++) {
                String k2 = keys.get(j);
                double[] c2 = nodeCoords.get(k2);
                double dist = haversineMeters(c1[1], c1[0], c2[1], c2[0]);
                if (dist <= maxGapMeters) {
                    graph.get(k1).add(new Edge(k2, dist));
                    graph.get(k2).add(new Edge(k1, dist));
                }
            }
        }
    }

    @SuppressWarnings("unchecked")
    private Map<String, Object> loadGeoJsonAsMap(String path) throws IOException {
        try (InputStream is = new ClassPathResource(path).getInputStream()) {
            return objectMapper.readValue(is, Map.class);
        }
    }

    public Map<String, Object> getBuildingsGeoJson() {
        return buildingsGeoJson;
    }

    public Map<String, Object> getRoadsGeoJson() {
        return roadsGeoJson;
    }

    // Parse LineString / MultiLineString features into an undirected weighted graph
    private void buildRoadGraph(JsonNode roads) {
        JsonNode features = roads.path("features");
        for (JsonNode feature : features) {
            JsonNode geometry = feature.path("geometry");
            String type = geometry.path("type").asText();
            JsonNode coords = geometry.path("coordinates");

            if ("LineString".equals(type)) {
                addLineToGraph(coords);
            } else if ("MultiLineString".equals(type)) {
                for (JsonNode line : coords) {
                    addLineToGraph(line);
                }
            }
        }
    }

    private void addLineToGraph(JsonNode lineCoords) {
        String prevKey = null;
        double[] prevPoint = null;

        for (JsonNode point : lineCoords) {
            double lng = point.get(0).asDouble();
            double lat = point.get(1).asDouble();
            // Round to 6 decimal places (~0.1m precision) so shared intersections match cleanly
            String key = String.format(Locale.US, "%.6f,%.6f", lng, lat);
            double[] currPoint = new double[]{lng, lat};

            nodeCoords.putIfAbsent(key, currPoint);
            graph.putIfAbsent(key, new ArrayList<>());

            if (prevKey != null && !prevKey.equals(key)) {
                double dist = haversineMeters(prevPoint[1], prevPoint[0], lat, lng);
                graph.get(prevKey).add(new Edge(key, dist));
                graph.get(key).add(new Edge(prevKey, dist));
            }
            prevKey = key;
            prevPoint = currPoint;
        }
    }

    // Dijkstra's Shortest Path Algorithm
    public Map<String, Object> findShortestRoute(double startLat, double startLng, double endLat, double endLng) {
        String startNode = findNearestNode(startLat, startLng);
        String endNode = findNearestNode(endLat, endLng);

        if (startNode == null || endNode == null) {
            throw new RuntimeException("Campus road graph is empty.");
        }

        Map<String, Double> dist = new HashMap<>();
        Map<String, String> prev = new HashMap<>();
        PriorityQueue<NodeDist> pq = new PriorityQueue<>();

        for (String node : graph.keySet()) {
            dist.put(node, Double.POSITIVE_INFINITY);
        }
        dist.put(startNode, 0.0);
        pq.add(new NodeDist(startNode, 0.0));

        while (!pq.isEmpty()) {
            NodeDist current = pq.poll();
            if (current.dist > dist.get(current.node)) continue;
            if (current.node.equals(endNode)) break;

            for (Edge edge : graph.getOrDefault(current.node, Collections.emptyList())) {
                double newDist = dist.get(current.node) + edge.weight;
                if (newDist < dist.get(edge.to)) {
                    dist.put(edge.to, newDist);
                    prev.put(edge.to, current.node);
                    pq.add(new NodeDist(edge.to, newDist));
                }
            }
        }

        // Reconstruct path as [lng, lat] coordinates for GeoJSON
        List<double[]> pathCoords = new ArrayList<>();
        String step = endNode;
        while (step != null) {
            pathCoords.add(nodeCoords.get(step));
            step = prev.get(step);
        }
        Collections.reverse(pathCoords);

        double totalMeters = dist.get(endNode);
        if (Double.isInfinite(totalMeters)) {
            throw new RuntimeException("No connected road path found between selected points.");
        }

        // Return GeoJSON Feature format ready for Leaflet/Mapbox
        Map<String, Object> geometry = Map.of(
                "type", "LineString",
                "coordinates", pathCoords
        );
        return Map.of(
                "type", "Feature",
                "properties", Map.of(
                        "distanceMeters", Math.round(totalMeters),
                        "estimatedWalkMinutes", Math.max(1, Math.round(totalMeters / 80.0))
                ),
                "geometry", geometry
        );
    }

    private String findNearestNode(double lat, double lng) {
        String nearest = null;
        double minDist = Double.POSITIVE_INFINITY;
        for (Map.Entry<String, double[]> entry : nodeCoords.entrySet()) {
            double[] c = entry.getValue();
            double d = haversineMeters(lat, lng, c[1], c[0]);
            if (d < minDist) {
                minDist = d;
                nearest = entry.getKey();
            }
        }
        return nearest;
    }

    private double haversineMeters(double lat1, double lon1, double lat2, double lon2) {
        final double R = 6371000.0;
        double dLat = Math.toRadians(lat2 - lat1);
        double dLon = Math.toRadians(lon2 - lon1);
        double a = Math.sin(dLat / 2) * Math.sin(dLat / 2)
                + Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2))
                * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    }
}