package ex.scouti.review.dto;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public class ReviewDto {
    public UUID id;
    public Long userId;
    public String username;
    public UUID placeId;
    public int rating;
    public String text;
    public Instant createdAt;


    public List<String> mediaUrls;

    public ReviewDto(
            UUID id,
            Long userId,
            String username,
            UUID placeId,
            int rating,
            String text,
            Instant createdAt,
            List<String> mediaUrls
    ) {
        this.id = id;
        this.userId = userId;
        this.username = username;
        this.placeId = placeId;
        this.rating = rating;
        this.text = text;
        this.createdAt = createdAt;
        this.mediaUrls = mediaUrls;
    }

    public static ReviewDto of(
            UUID id,
            Long userId,
            String username,
            UUID placeId,
            int rating,
            String text,
            Instant createdAt
    ) {
        return new ReviewDto(id, userId, username, placeId, rating, text, createdAt, List.of());
    }


    public static ReviewDto of(
            UUID id,
            Long userId,
            String username,
            UUID placeId,
            int rating,
            String text,
            Instant createdAt,
            List<String> mediaUrls
    ) {
        return new ReviewDto(id, userId, username, placeId, rating, text, createdAt, mediaUrls);
    }
}
