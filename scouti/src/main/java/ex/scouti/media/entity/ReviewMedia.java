package ex.scouti.media;

import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "review_media")
public class ReviewMedia {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(name = "review_id", nullable = false)
    private UUID reviewId;

    @Column(name = "s3_key", nullable = false, length = 1024)
    private String s3Key;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected ReviewMedia() {}

    public ReviewMedia(UUID reviewId, String s3Key) {
        this.reviewId = reviewId;
        this.s3Key = s3Key;
    }

    public UUID getId() { return id; }
    public UUID getReviewId() { return reviewId; }
    public String getS3Key() { return s3Key; }
    public Instant getCreatedAt() { return createdAt; }
}
