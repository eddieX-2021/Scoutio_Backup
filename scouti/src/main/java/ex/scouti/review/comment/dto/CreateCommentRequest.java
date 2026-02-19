package ex.scouti.review.comment.dto;

import java.util.UUID;

public class CreateCommentRequest {
    private Long userId;
    private String text;
    private UUID parentCommentId;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }

    public UUID getParentCommentId() { return parentCommentId; }
    public void setParentCommentId(UUID parentCommentId) { this.parentCommentId = parentCommentId; }
}
