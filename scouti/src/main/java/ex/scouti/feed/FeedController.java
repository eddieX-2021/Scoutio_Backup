package ex.scouti.feed;

import ex.scouti.follow.FollowRepository;
import ex.scouti.review.ReviewRepository;
import ex.scouti.review.entity.Review;
import ex.scouti.user.UserRepository;
import ex.scouti.user.entity.User;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/feed")
public class FeedController {

    private final UserRepository users;
    private final FollowRepository follows;
    private final ReviewRepository reviews;

    public FeedController(UserRepository users, FollowRepository follows, ReviewRepository reviews) {
        this.users = users;
        this.follows = follows;
        this.reviews = reviews;
    }

    /**
     * Get feed of reviews from people the current user follows
     * GET /api/feed?limit=20
     */
    @GetMapping
    public Map<String, Object> getFeed(
            Authentication auth,
            @RequestParam(defaultValue = "20") int limit
    ) {
        User currentUser = users.findByEmail(auth.getName())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (limit < 1) limit = 20;
        if (limit > 50) limit = 50;

        // Get list of user IDs that current user follows
        List<Long> followingIds = follows.findFollowingIds(currentUser.getId());

        if (followingIds.isEmpty()) {
            return Map.of(
                    "reviews", List.of(),
                    "hasMore", false
            );
        }

        // Get recent reviews from followed users
        var pageable = PageRequest.of(0, limit, Sort.by(Sort.Direction.DESC, "createdAt"));
        List<Review> feedReviews = reviews.findByUserIdIn(followingIds, pageable);

        // Convert to DTOs with user info
        List<Map<String, Object>> reviewDtos = feedReviews.stream()
                .map(review -> {
                    Map<String, Object> dto = new HashMap<>();
                    dto.put("id", review.getId().toString());
                    dto.put("placeId", review.getPlace().getId().toString());
                    dto.put("rating", review.getRating());
                    dto.put("text", review.getText());
                    dto.put("createdAt", review.getCreatedAt().toString());
                    dto.put("userId", review.getUser().getId());
                    dto.put("username", review.getUser().getUsername());
                    return dto;
                })
                .collect(Collectors.toList());

        return Map.of(
                "reviews", reviewDtos,
                "hasMore", feedReviews.size() >= limit
        );
    }
}