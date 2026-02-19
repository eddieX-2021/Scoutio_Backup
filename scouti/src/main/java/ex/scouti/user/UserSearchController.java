package ex.scouti.user;

import ex.scouti.follow.FollowService;
import ex.scouti.media.S3UploadService;
import ex.scouti.user.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
public class UserSearchController {

    private final UserRepository users;
    private final FollowService followService;
    private final S3UploadService s3;

    public UserSearchController(UserRepository users, FollowService followService, S3UploadService s3) {
        this.users = users;
        this.followService = followService;
        this.s3 = s3;
    }

    // GET /api/users/search?q=ed
    @GetMapping("/search")
    public List<UserResult> search(@RequestParam("q") String q) {
        String query = q == null ? "" : q.trim();
        if (query.length() < 1) throw new IllegalArgumentException("q is required");

        return users.findTop10ByUsernameStartingWithIgnoreCase(query)
                .stream()
                .map(u -> new UserResult(u.getId(), u.getUsername()))
                .toList();
    }

    /**
     * Get public profile for any user by username
     * GET /api/users/:username
     */
    @GetMapping("/{username}")
    public Map<String, Object> getUserProfile(
            @PathVariable String username,
            Authentication auth
    ) {
        User user = users.findByUsername(username.toLowerCase().trim())
                .orElseThrow(() -> new IllegalArgumentException("User not found"));

        boolean isOwnProfile = false;
        boolean isFollowing = false;
        boolean canViewBucketLists = !user.getIsPrivate();

        if (auth != null) {
            String currentUserEmail = auth.getName();
            User currentUser = users.findByEmail(currentUserEmail).orElse(null);
            
            if (currentUser != null) {
                isOwnProfile = currentUser.getId().equals(user.getId());
                isFollowing = followService.isFollowing(currentUserEmail, username);
                
                // Can view if: own profile, account is public, or following private account
                canViewBucketLists = isOwnProfile || !user.getIsPrivate() || isFollowing;
            }
        }

        String imageUrl = null;
        if (user.getProfileImageKey() != null && !user.getProfileImageKey().isBlank()) {
            imageUrl = s3.presignGet(user.getProfileImageKey());
        }

        long followersCount = followService.followerCount(user.getId());
        long followingCount = followService.followingCount(user.getId());

        Map<String, Object> result = new HashMap<>();
        result.put("id", user.getId());
        result.put("username", user.getUsername());
        result.put("bio", user.getBio() != null ? user.getBio() : "");
        result.put("isPrivate", user.getIsPrivate());
        result.put("profileImageUrl", imageUrl != null ? imageUrl : "");
        result.put("followersCount", followersCount);
        result.put("followingCount", followingCount);
        result.put("isOwnProfile", isOwnProfile);
        result.put("isFollowing", isFollowing);
        result.put("canViewBucketLists", canViewBucketLists);

        return result;
    }

    public record UserResult(Long id, String username) {}
}