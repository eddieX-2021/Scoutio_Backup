package ex.scouti.review;

import ex.scouti.review.dto.CreateReviewRequest;
import ex.scouti.review.dto.ReviewDto;
import ex.scouti.review.dto.ReviewsResponse;
import ex.scouti.review.dto.UpdateReviewRequest;
import ex.scouti.media.ReviewMediaService; 
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api")
public class ReviewController {

    private final ReviewService reviewService;
    private final ReviewMediaService reviewMediaService;

    public ReviewController(ReviewService reviewService, ReviewMediaService reviewMediaService) {
        this.reviewService = reviewService;
        this.reviewMediaService = reviewMediaService;
    }

    @PostMapping("/places/{placeId}/reviews")
    public ReviewDto create(@PathVariable UUID placeId, @RequestBody CreateReviewRequest req) {
        return reviewService.addReview(placeId, req);
    }

    @PutMapping("/reviews/{reviewId}")
    public ReviewDto update(@PathVariable UUID reviewId, @RequestBody UpdateReviewRequest req) {
        return reviewService.editReview(reviewId, req);
    }

    @DeleteMapping("/reviews/{reviewId}")
    public void delete(@PathVariable UUID reviewId, @RequestParam Long userId) {
        reviewService.deleteReview(reviewId, userId);
    }

    @GetMapping("/places/{placeId}/reviews")
    public ReviewsResponse list(
            @PathVariable UUID placeId,
            @RequestParam(defaultValue = "recent") String sort,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(defaultValue = "0") int offset
    ) {
        return reviewService.getReviews(placeId, sort, limit, offset);
    }


    @PostMapping(
            value = "/reviews/{reviewId}/media",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    @ResponseStatus(HttpStatus.OK)
    public void uploadReviewMedia(
            @PathVariable UUID reviewId,
            @RequestParam Long userId,
            @RequestPart("files") List<MultipartFile> files
    ) {
        if (files == null || files.isEmpty()) {
            throw new IllegalArgumentException("files is required");
        }
        if (files.size() > 6) {
            throw new IllegalArgumentException("max 6 images allowed");
        }

        reviewMediaService.uploadForReview(userId, reviewId, files);
    }
}
