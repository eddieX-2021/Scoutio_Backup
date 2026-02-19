package ex.scouti.review.dto;

import java.util.List;

public class ReviewsResponse {
    public double groupAvgRating;
    public List<ReviewDto> reviews;
    public int limit;
    public int offset;
    public boolean hasMore;

    public ReviewsResponse(double groupAvgRating, List<ReviewDto> reviews, int limit, int offset, boolean hasMore) {
        this.groupAvgRating = groupAvgRating;
        this.reviews = reviews;
        this.limit = limit;
        this.offset = offset;
        this.hasMore = hasMore;
    }
}
