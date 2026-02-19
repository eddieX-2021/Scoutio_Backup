package ex.scouti.media;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ReviewMediaRepository extends JpaRepository<ReviewMedia, UUID> {

    List<ReviewMedia> findByReviewIdOrderByCreatedAtAsc(UUID reviewId);

    void deleteByReviewId(UUID reviewId);
}
