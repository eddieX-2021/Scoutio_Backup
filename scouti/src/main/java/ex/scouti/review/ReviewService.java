package ex.scouti.review;

import ex.scouti.place.PlaceRepository;
import ex.scouti.place.entity.Place;
import ex.scouti.review.dto.CreateReviewRequest;
import ex.scouti.review.dto.ReviewDto;
import ex.scouti.review.dto.ReviewsResponse;
import ex.scouti.review.dto.UpdateReviewRequest;
import ex.scouti.review.entity.Review;
import ex.scouti.user.UserRepository;
import ex.scouti.user.entity.User;
import ex.scouti.media.ReviewMediaService;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final PlaceRepository placeRepository;
    private final UserRepository userRepository;


    private final ReviewMediaService reviewMediaService;

    public ReviewService(
            ReviewRepository reviewRepository,
            PlaceRepository placeRepository,
            UserRepository userRepository,
            ReviewMediaService reviewMediaService
    ) {
        this.reviewRepository = reviewRepository;
        this.placeRepository = placeRepository;
        this.userRepository = userRepository;
        this.reviewMediaService = reviewMediaService;
    }

    private ReviewDto toDto(Review r) {
        List<String> urls = reviewMediaService.listUrlsForReview(r.getId());
        return ReviewDto.of(
                r.getId(),
                r.getUser().getId(),
                r.getUser().getUsername(),
                r.getPlace().getId(),
                r.getRating(),
                r.getText(),
                r.getCreatedAt(),
                urls
        );
    }

    @Transactional
    public ReviewDto addReview(UUID placeId, CreateReviewRequest req) {
        if (req.getUserId() == null) throw new IllegalArgumentException("userId is required");
        if (req.getRating() < 1 || req.getRating() > 5) throw new IllegalArgumentException("rating must be 1..5");

        Place place = placeRepository.findById(placeId)
                .orElseThrow(() -> new IllegalArgumentException("Place not found: " + placeId));

        User user = userRepository.findById(req.getUserId())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + req.getUserId()));

        if (reviewRepository.existsByUser_IdAndPlace_Id(user.getId(), placeId)) {
            throw new IllegalStateException("Duplicate review: user already reviewed this place");
        }

        Review review = new Review();
        review.setPlace(place);
        review.setUser(user);
        review.setRating(req.getRating());
        review.setText(req.getText());

        Review saved = reviewRepository.save(review);

        placeRepository.applyNewRating(placeId, saved.getRating());


        return toDto(saved);
    }

    @Transactional
    public ReviewDto editReview(UUID reviewId, UpdateReviewRequest req) {
        if (req.getUserId() == null) throw new IllegalArgumentException("userId is required");

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found: " + reviewId));

        Long ownerId = review.getUser().getId();
        if (!ownerId.equals(req.getUserId())) {
            throw new IllegalStateException("Not allowed: you can only edit your own review");
        }

        int oldRating = review.getRating();
        boolean ratingChanged = false;

        if (req.getRating() != null) {
            int newRating = req.getRating();
            if (newRating < 1 || newRating > 5) throw new IllegalArgumentException("rating must be 1..5");
            if (newRating != oldRating) {
                review.setRating(newRating);
                ratingChanged = true;
            }
        }

        if (req.getText() != null) review.setText(req.getText());

        Review saved = reviewRepository.save(review);

        if (ratingChanged) {
            placeRepository.applyRatingEdit(saved.getPlace().getId(), oldRating, saved.getRating());
        }

        return toDto(saved);
    }

    @Transactional
    public void deleteReview(UUID reviewId, Long userId) {
        if (userId == null) throw new IllegalArgumentException("userId is required");

        Review review = reviewRepository.findById(reviewId)
                .orElseThrow(() -> new IllegalArgumentException("Review not found: " + reviewId));

        if (!review.getUser().getId().equals(userId)) {
            throw new IllegalStateException("Not allowed: you can only delete your own review");
        }

        UUID placeId = review.getPlace().getId();
        int oldRating = review.getRating();


        reviewMediaService.deleteAllForReview(reviewId);

        reviewRepository.delete(review);

        placeRepository.applyRatingDelete(placeId, oldRating);
    }

    @Transactional(readOnly = true)
    public ReviewsResponse getReviews(UUID placeId, String sort, int limit, int offset) {
        if (limit < 1) limit = 20;
        if (limit > 100) limit = 100;
        if (offset < 0) offset = 0;

        var pageable = PageRequest.of(offset / limit, limit);

        List<Review> list = "rating".equalsIgnoreCase(sort)
                ? reviewRepository.findByPlaceTopRated(placeId, pageable)
                : reviewRepository.findByPlaceRecent(placeId, pageable);

        List<ReviewDto> dtos = list.stream().map(this::toDto).toList();

        double avg = placeRepository.findById(placeId).map(Place::getAvgRating).orElse(0.0);

        return new ReviewsResponse(avg, dtos, limit, offset, list.size() == limit);
    }
}
