package ex.scouti.geoapify;

import ex.scouti.geoapify.dto.GeoapifyAutocompleteResponse;
import ex.scouti.geoapify.dto.GeoapifyGeocodeResponse;
import ex.scouti.geoapify.dto.GeoapifyPlacesResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;

@Component
public class GeoapifyClient {

    private final RestClient restClient;

    @Value("${geoapify.apiKey}")
    private String apiKey;

    @Value("${geoapify.geocodingBaseUrl}")
    private String geocodeBaseUrl;

    @Value("${geoapify.placesBaseUrl}")
    private String placesBaseUrl;

    public GeoapifyClient(RestClient restClient) {
        this.restClient = restClient;
    }

    public GeoapifyGeocodeResponse geocodeCity(String text) {
        return restClient.get()
                .uri(geocodeBaseUrl + "/search?text={text}&format=geojson&apiKey={key}", text, apiKey)
                .retrieve()
                .body(GeoapifyGeocodeResponse.class);
    }

    public GeoapifyPlacesResponse placesInRect(String categoriesCsv,
                                               double minLon, double minLat,
                                               double maxLon, double maxLat,
                                               int limit) {
        String filter = "rect:" + minLon + "," + minLat + "," + maxLon + "," + maxLat;

        return restClient.get()
                .uri(placesBaseUrl +
                                "?categories={cats}&filter={filter}&limit={limit}&apiKey={key}",
                        categoriesCsv, filter, limit, apiKey)
                .retrieve()
                .body(GeoapifyPlacesResponse.class);
    }

    public GeoapifyAutocompleteResponse autocomplete(String text, int limit) {
        return restClient.get()
                .uri(geocodeBaseUrl + "/autocomplete?text={text}&limit={limit}&format=json&apiKey={key}",
                        text, limit, apiKey)
                .retrieve()
                .body(GeoapifyAutocompleteResponse.class);
    }
}