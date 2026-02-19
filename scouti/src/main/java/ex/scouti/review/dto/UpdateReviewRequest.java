package ex.scouti.review.dto;

public class UpdateReviewRequest {
    private Long userId;    
    private Integer rating;   
    private String text;      
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Integer getRating() { return rating; }
    public void setRating(Integer rating) { this.rating = rating; }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }
}
