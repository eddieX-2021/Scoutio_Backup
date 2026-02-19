package ex.scouti.geoapify.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record GeoapifyGeocodeResponse(List<Feature> features) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Feature(Geometry geometry, Properties properties) {}

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Geometry(List<Double> coordinates) {
        // [lon, lat]
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Properties(List<Double> bbox) {
        // bbox: [minLon, minLat, maxLon, maxLat] (optional!)
    }
}
