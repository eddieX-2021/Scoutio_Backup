package ex.scouti.place;

import ex.scouti.place.entity.Place;

import java.util.UUID;

public record PlaceDto(
        UUID id,
        String name,
        String city,
        String country,
        String categories,
        double lat,
        double lon,
        double avgRating,
        int ratingCount
) {
    public static PlaceDto from(Place p) {
        double lon = p.getLocation() != null ? p.getLocation().getX() : 0;
        double lat = p.getLocation() != null ? p.getLocation().getY() : 0;

        return new PlaceDto(
                p.getId(),
                p.getName(),
                p.getCity(),
                p.getCountry(),
                p.getCategories(),
                lat,
                lon,
                p.getAvgRating() == null ? 0.0 : p.getAvgRating(),
                p.getRatingCount() == null ? 0 : p.getRatingCount()
        );
    }
}
