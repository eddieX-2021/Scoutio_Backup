package ex.scouti.review.dto;

public class CreateReviewRequest {
    private Long userId;   
    private int rating;    // 1..5
    private String text;

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public int getRating() { return rating; }
    public void setRating(int rating) { this.rating = rating; }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
}
