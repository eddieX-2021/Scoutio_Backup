package ex.scouti.place;

import ex.scouti.place.entity.Place;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface PlaceRepository extends JpaRepository<Place, UUID> {
    Optional<Place> findByExternalId(String externalId);
    @Modifying
    @Transactional
    @Query("""
        update Place p
        set p.avgRating = ((p.avgRating * p.ratingCount) + :rating) / (p.ratingCount + 1),
            p.ratingCount = p.ratingCount + 1
        where p.id = :placeId
    """)
    int applyNewRating(UUID placeId, int rating);

    @Modifying
    @Transactional
    @Query("""
        update Place p
        set p.avgRating =
            case when p.ratingCount = 0 then 0
                 else ((p.avgRating * p.ratingCount) - :oldRating + :newRating) / p.ratingCount
            end
        where p.id = :placeId
    """)
    int applyRatingEdit(UUID placeId, int oldRating, int newRating);
y
    @Modifying
    @Transactional
    @Query("""
        update Place p
        set p.ratingCount = p.ratingCount - 1,
            p.avgRating =
              case
                when (p.ratingCount - 1) <= 0 then 0
                else ((p.avgRating * p.ratingCount) - :oldRating) / (p.ratingCount - 1)
              end
        where p.id = :placeId and p.ratingCount > 0
    """)
    int applyRatingDelete(UUID placeId, int oldRating);

    // BBOX + optional category filter
    // We cast geography->geometry to use ST_MakeEnvelope cleanly
    @Query(value = """
        SELECT *
        FROM places
        WHERE ST_Intersects(location::geometry, ST_MakeEnvelope(?1, ?2, ?3, ?4, 4326))
          AND (?5 IS NULL OR categories ILIKE CONCAT('%', ?5, '%'))
        ORDER BY avg_rating DESC, rating_count DESC, name ASC
        LIMIT ?6 OFFSET ?7
        """, nativeQuery = true)
    List<Place> findInBboxWithCategory(
            double minLon, double minLat, double maxLon, double maxLat,
            String categoryContains,
            int limit, int offset
    );

    @Query(value = """
        SELECT AVG(avg_rating)
        FROM places
        WHERE ST_Intersects(location::geometry, ST_MakeEnvelope(?1, ?2, ?3, ?4, 4326))
          AND (?5 IS NULL OR categories ILIKE CONCAT('%', ?5, '%'))
        """, nativeQuery = true)
    Double avgRatingInBboxWithCategory(
            double minLon, double minLat, double maxLon, double maxLat,
            String categoryContains
    );
}
