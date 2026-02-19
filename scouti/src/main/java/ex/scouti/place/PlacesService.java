package ex.scouti.place;

import ex.scouti.geoapify.GeoapifyClient;
import ex.scouti.geoapify.dto.GeoapifyGeocodeResponse;
import ex.scouti.geoapify.dto.GeoapifyPlacesResponse;
import ex.scouti.place.entity.Place;
import org.locationtech.jts.geom.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class PlacesService {

    private static final Logger log = LoggerFactory.getLogger(PlacesService.class);

    private static final GeometryFactory GF =
            new GeometryFactory(new PrecisionModel(), 4326);

    // Default “natural beauty” categories (broad)
    public static final List<String> DEFAULT_NATURE_CATEGORIES = List.of(
            "tourism.attraction",
            "leisure.park",
            "beach"
    );

    private final GeoapifyClient geo;
    private final PlaceRepository repo;

    public PlacesService(GeoapifyClient geo, PlaceRepository repo) {
        this.geo = geo;
        this.repo = repo;
    }

    public PlacesResponse getByCity(String city, List<String> categories, int limit, int offset) {
        boolean userSpecifiedCategories = categories != null && !categories.isEmpty();
        List<String> cats = userSpecifiedCategories ? categories : DEFAULT_NATURE_CATEGORIES;

        log.info("GET /places city='{}' limit={} offset={} cats={}", city, limit, offset, cats);

        GeoapifyGeocodeResponse geoResp = geo.geocodeCity(city);
        if (geoResp == null || geoResp.features() == null || geoResp.features().isEmpty()) {
            log.warn("Geocode returned 0 features for city='{}'", city);
            return new PlacesResponse(0.0, List.of());
        }

        var feature = geoResp.features().get(0);
        var props = feature.properties();

        double minLon, minLat, maxLon, maxLat;

        if (props != null && props.bbox() != null && props.bbox().size() == 4) {
            minLon = props.bbox().get(0);
            minLat = props.bbox().get(1);
            maxLon = props.bbox().get(2);
            maxLat = props.bbox().get(3);
            log.info("Using geocode bbox {}", props.bbox());
        } else if (feature.geometry() != null && feature.geometry().coordinates() != null
                && feature.geometry().coordinates().size() >= 2) {

            double lon = feature.geometry().coordinates().get(0);
            double lat = feature.geometry().coordinates().get(1);

            double delta = 0.25;
            minLon = lon - delta;
            maxLon = lon + delta;
            minLat = lat - delta;
            maxLat = lat + delta;

            log.info("Geocode bbox missing -> fallback center lon={}, lat={}, delta={}", lon, lat, delta);
        } else {
            log.warn("Geocode had no bbox and no coordinates for city='{}'", city);
            return new PlacesResponse(0.0, List.of());
        }

        return getByBbox(minLon, minLat, maxLon, maxLat, categories, limit, offset);
    }

    public PlacesResponse getByBbox(double minLon, double minLat, double maxLon, double maxLat,
                                   List<String> categories, int limit, int offset) {

        boolean userSpecifiedCategories = categories != null && !categories.isEmpty();
        List<String> cats = userSpecifiedCategories ? categories : DEFAULT_NATURE_CATEGORIES;

        // DB hint: just use first category to reduce search space
        String hint = cats.isEmpty() ? null : cats.get(0);

        // Check cache quickly (no spam)
        List<Place> cachedPreview = repo.findInBboxWithCategory(minLon, minLat, maxLon, maxLat, hint, 10, 0);
        log.info("Cache preview size={} hint='{}'", cachedPreview.size(), hint);

        // If cache looks empty, fetch from Geoapify and upsert
        if (cachedPreview.isEmpty()) {
            log.info("Cache empty -> fetching from Geoapify...");
            fetchAndUpsertFromGeoapify(minLon, minLat, maxLon, maxLat, cats);

            cachedPreview = repo.findInBboxWithCategory(minLon, minLat, maxLon, maxLat, hint, 10, 0);
            log.info("Cache preview after fetch size={}", cachedPreview.size());
            if (!cachedPreview.isEmpty()) {
                log.info("Example cached place: name='{}' categories='{}'",
                        cachedPreview.get(0).getName(), cachedPreview.get(0).getCategories());
            }
        }

        // Page results for infinite scroll panel
        List<Place> page = repo.findInBboxWithCategory(minLon, minLat, maxLon, maxLat, hint, limit, offset);

        // IMPORTANT:
        // - If user did NOT specify categories: do NOT apply extra filtering (return what the API/db has)
        // - If user DID specify categories: apply OR (match any selected category)
        List<Place> filtered = userSpecifiedCategories
                ? page.stream().filter(p -> matchesAnySelectedCategory(p, cats)).collect(Collectors.toList())
                : page;

        Double avg = repo.avgRatingInBboxWithCategory(minLon, minLat, maxLon, maxLat, hint);
        double groupAvg = (avg == null) ? 0.0 : avg;

        log.info("Returned page={} filtered={} groupAvg={}", page.size(), filtered.size(), groupAvg);

        return new PlacesResponse(groupAvg, filtered.stream().map(PlaceDto::from).toList());
    }

    private boolean matchesAnySelectedCategory(Place p, List<String> selected) {
        if (selected == null || selected.isEmpty()) return true;
        String cats = (p.getCategories() == null) ? "" : p.getCategories().toLowerCase();

        for (String s : selected) {
            if (s == null || s.isBlank()) continue;
            if (cats.contains(s.toLowerCase())) return true; // OR logic
        }
        return false;
    }

    @Transactional
    public void fetchAndUpsertFromGeoapify(double minLon, double minLat, double maxLon, double maxLat, List<String> cats) {
        String categoriesCsv = String.join(",", cats);

        GeoapifyPlacesResponse resp = geo.placesInRect(categoriesCsv, minLon, minLat, maxLon, maxLat, 200);
        if (resp == null || resp.features() == null) {
            log.warn("Geoapify places response null");
            return;
        }

        log.info("Geoapify returned {} features", resp.features().size());
        if (resp.features().isEmpty()) return;

        int saved = 0;

        for (var f : resp.features()) {
            if (f == null || f.geometry() == null || f.geometry().coordinates() == null) continue;
            if (f.properties() == null || f.properties().place_id() == null) continue;
            if (f.geometry().coordinates().size() < 2) continue;

            String externalId = f.properties().place_id();

            String name = (f.properties().name() != null && !f.properties().name().isBlank())
                    ? f.properties().name()
                    : "Unnamed place";

            double lon = f.geometry().coordinates().get(0);
            double lat = f.geometry().coordinates().get(1);

            Point pt = GF.createPoint(new Coordinate(lon, lat));
            pt.setSRID(4326);

            String categories = (f.properties().categories() == null)
                    ? ""
                    : String.join(",", f.properties().categories());

            Place place = repo.findByExternalId(externalId).orElseGet(Place::new);
            place.setExternalId(externalId);
            place.setName(name);
            place.setCity(f.properties().city());
            place.setCountry(f.properties().country());
            place.setCategories(categories);
            place.setLocation(pt);

            repo.save(place);
            saved++;

            if (saved == 1) {
                log.info("Saved example: '{}' categories='{}'", name, categories);
            }
        }

        log.info("Saved/updated {} places", saved);
    }

    public record PlacesResponse(double groupAvgRating, List<PlaceDto> places) {}
}
