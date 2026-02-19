package ex.scouti.review.comment;

import ex.scouti.review.comment.entity.ReviewComment;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.UUID;

public interface ReviewCommentRepository extends JpaRepository<ReviewComment, UUID> {

    @Query("""
        select c
        from ReviewComment c
        where c.review.id = :reviewId
        order by c.createdAt asc
    """)
    List<ReviewComment> findByReview(UUID reviewId, Pageable pageable);
}
