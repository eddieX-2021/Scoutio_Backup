package ex.scouti.place.entity;

import jakarta.persistence.*;
import org.locationtech.jts.geom.Point;

import java.util.UUID;

@Entity
@Table(name = "places", indexes = {
        @Index(name = "idx_places_external_id", columnList = "external_id", unique = true)
})
public class Place {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    // Geoapify place_id (unique across their system)
    @Column(name = "external_id", nullable = false, unique = true)
    private String externalId;

    @Column(nullable = false)
    private String name;

    @Column(length = 2000)
    private String description;

    private String city;
    private String country;

    // Store a comma-separated categories string for Day 5 (easy filtering)
    @Column(length = 2000)
    private String categories;

    @Column(columnDefinition = "geography(Point,4326)", nullable = false)
    private Point location;

    @Column(nullable = false)
    private Double avgRating = 0.0;

    @Column(nullable = false)
    private Integer ratingCount = 0;

    public Place() {}

    // getters/setters
    public UUID getId() { return id; }

    public String getExternalId() { return externalId; }
    public void setExternalId(String externalId) { this.externalId = externalId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getCountry() { return country; }
    public void setCountry(String country) { this.country = country; }

    public String getCategories() { return categories; }
    public void setCategories(String categories) { this.categories = categories; }

    public Point getLocation() { return location; }
    public void setLocation(Point location) { this.location = location; }

    public Double getAvgRating() { return avgRating; }
    public void setAvgRating(Double avgRating) { this.avgRating = avgRating; }

    public Integer getRatingCount() { return ratingCount; }
    public void setRatingCount(Integer ratingCount) { this.ratingCount = ratingCount; }
}
