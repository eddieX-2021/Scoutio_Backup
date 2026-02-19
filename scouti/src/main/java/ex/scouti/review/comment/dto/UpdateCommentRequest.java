package ex.scouti.review.comment.dto;

public class UpdateCommentRequest {
    private Long userId;
    private String text;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
}
