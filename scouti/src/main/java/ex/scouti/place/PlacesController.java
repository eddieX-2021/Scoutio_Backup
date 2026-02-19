package ex.scouti.place;

import ex.scouti.geoapify.GeoapifyClient;
import ex.scouti.place.entity.Place;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

import java.util.Arrays;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/places")
public class PlacesController {

    private final PlacesService service;
    private final PlaceRepository placeRepository;
    private final GeoapifyClient geoapifyClient; 

    public PlacesController(PlacesService service, 
                           PlaceRepository placeRepository,
                           GeoapifyClient geoapifyClient) {  
        this.service = service;
        this.placeRepository = placeRepository;
        this.geoapifyClient = geoapifyClient;  
    }

    @GetMapping("/autocomplete")
    public List<String> autocomplete(
            @RequestParam String q,
            @RequestParam(defaultValue = "5") int limit
    ) {
        // Minimum 2 characters to search
        if (q == null || q.trim().length() < 2) {
            return List.of();
        }

        var response = geoapifyClient.autocomplete(q.trim(), limit);
        
        if (response == null || response.results() == null) {
            return List.of();
        }

        return response.results().stream()
                .map(result -> {
                    // Format: "City, State, Country" or "City, Country"
                    if (result.formatted() != null && !result.formatted().isBlank()) {
                        return result.formatted();
                    }
                    // Fallback formatting
                    StringBuilder sb = new StringBuilder();
                    if (result.city() != null) sb.append(result.city());
                    if (result.state() != null) {
                        if (sb.length() > 0) sb.append(", ");
                        sb.append(result.state());
                    }
                    if (result.country() != null) {
                        if (sb.length() > 0) sb.append(", ");
                        sb.append(result.country());
                    }
                    return sb.toString();
                })
                .filter(s -> !s.isBlank())
                .distinct()
                .toList();
    }

    @GetMapping
    public PlacesService.PlacesResponse getPlaces(
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String bbox,
            @RequestParam(required = false) String categories,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(defaultValue = "0") int offset
    ) {
        List<String> categoryList = parseCategories(categories);

        if (city != null && !city.isBlank()) {
            return service.getByCity(city, categoryList, limit, offset);
        }

        if (bbox != null && !bbox.isBlank()) {
            double[] b = parseBbox(bbox);
            return service.getByBbox(b[0], b[1], b[2], b[3], categoryList, limit, offset);
        }

        throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide city or bbox");
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlaceDto> getPlaceById(@PathVariable UUID id) {
        return placeRepository.findById(id)
                .map(PlaceDto::from)
                .map(ResponseEntity::ok)
                .orElseGet(() -> ResponseEntity.notFound().build());
    }

    private double[] parseBbox(String bbox) {
        // bbox=minLon,minLat,maxLon,maxLat
        String[] parts = bbox.split(",");
        if (parts.length != 4) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "bbox must be minLon,minLat,maxLon,maxLat");
        }
        try {
            return new double[]{
                    Double.parseDouble(parts[0].trim()),
                    Double.parseDouble(parts[1].trim()),
                    Double.parseDouble(parts[2].trim()),
                    Double.parseDouble(parts[3].trim())
            };
        } catch (NumberFormatException e) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "bbox contains invalid numbers");
        }
    }

    private List<String> parseCategories(String categories) {
        if (categories == null || categories.isBlank()) return List.of();
        return Arrays.stream(categories.split(","))
                .map(String::trim)
                .filter(s -> !s.isBlank())
                .toList();
    }
}