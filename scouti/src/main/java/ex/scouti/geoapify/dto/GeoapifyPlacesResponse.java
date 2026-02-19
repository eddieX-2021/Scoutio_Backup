package ex.scouti.geoapify.dto;

import java.util.List;

public record GeoapifyPlacesResponse(List<Feature> features) {

    public record Feature(Geometry geometry, Properties properties) {}

    public record Geometry(List<Double> coordinates) {
        // [lon, lat]
    }

    public record Properties(
            String place_id,
            String name,
            String city,
            String country,
            List<String> categories
    ) {}
}
