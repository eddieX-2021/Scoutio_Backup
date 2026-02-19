package ex.scouti.review;

import ex.scouti.review.entity.Review;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ReviewRepository extends JpaRepository<Review, UUID> {

    // Note: Your Review entity has relationships, so queries use r.user.id and r.place.id

    @Query("select r from Review r where r.id = :id and r.user.id = :userId")
    Optional<Review> findByIdAndUserId(UUID id, Long userId);

    @Query("select r from Review r where r.place.id = :placeId order by r.createdAt desc")
    List<Review> findByPlaceIdOrderByCreatedAtDesc(UUID placeId, Pageable pageable);

    @Query("select avg(r.rating) from Review r where r.place.id = :placeId")
    Double findAvgRatingByPlaceId(UUID placeId);

    @Query("select count(r) from Review r where r.place.id = :placeId")
    long countByPlaceId(UUID placeId);

    // New method for feed - get reviews from users the current user follows
    @Query("select r from Review r where r.user.id in :userIds order by r.createdAt desc")
    List<Review> findByUserIdIn(List<Long> userIds, Pageable pageable);

    // For user profile - get user's reviews  
    @Query("select r from Review r where r.user.id = :userId order by r.createdAt desc")
    List<Review> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    
    // Your existing methods that ReviewService uses
    @Query("select r from Review r where r.place.id = :placeId order by r.rating desc, r.createdAt desc")
    List<Review> findByPlaceTopRated(UUID placeId, Pageable pageable);
    
    @Query("select r from Review r where r.place.id = :placeId order by r.createdAt desc")
    List<Review> findByPlaceRecent(UUID placeId, Pageable pageable);
    
    boolean existsByUser_IdAndPlace_Id(Long userId, UUID placeId);
}