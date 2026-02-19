package ex.scouti.geoapify.dto;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import java.util.List;

@JsonIgnoreProperties(ignoreUnknown = true)
public record GeoapifyAutocompleteResponse(List<Result> results) {

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record Result(
            String formatted,      // "Tianjin, China"
            String city,
            String state,
            String country,
            Double lon,
            Double lat
    ) {}
}