package ex.scouti.review.comment.dto;

import java.time.Instant;
import java.util.UUID;

public class CommentDto {
    public UUID id;
    public UUID reviewId;
    public Long userId;
    public UUID parentId;
    public String text;
    public Instant createdAt;
    public Instant updatedAt;

    public static CommentDto of(UUID id, UUID reviewId, Long userId, UUID parentId,
                                String text, Instant createdAt, Instant updatedAt) {
        CommentDto dto = new CommentDto();
        dto.id = id;
        dto.reviewId = reviewId;
        dto.userId = userId;
        dto.parentId = parentId;
        dto.text = text;
        dto.createdAt = createdAt;
        dto.updatedAt = updatedAt;
        return dto;
    }
}
