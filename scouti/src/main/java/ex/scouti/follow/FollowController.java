package ex.scouti.follow;

import ex.scouti.follow.dto.FollowCountsDto;
import ex.scouti.follow.dto.FollowUserDto;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class FollowController {

    private final FollowService service;

    public FollowController(FollowService service) {
        this.service = service;
    }

    // POST /api/follow/eddiexiao
    @PostMapping("/follow/{username}")
    public Map<String, String> follow(Authentication auth, @PathVariable String username) {
        service.follow(auth.getName(), username);
        return Map.of("message", "Follow request sent");
    }

    // DELETE /api/follow/eddiexiao
    @DeleteMapping("/follow/{username}")
    public void unfollow(Authentication auth, @PathVariable String username) {
        service.unfollow(auth.getName(), username);
    }

    // GET /api/users/eddiexiao/follow-counts
    @GetMapping("/users/{username}/follow-counts")
    public FollowCountsDto counts(@PathVariable String username) {
        return service.countsForUsername(username);
    }

    // GET /api/me/follow-counts
    @GetMapping("/me/follow-counts")
    public FollowCountsDto myCounts(Authentication auth) {
        return service.countsForMe(auth.getName());
    }

    // GET /api/users/eddiexiao/followers?limit=20&offset=0&sort=time
    @GetMapping("/users/{username}/followers")
    public List<FollowUserDto> followers(
            @PathVariable String username,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(defaultValue = "0") int offset,
            @RequestParam(defaultValue = "time") String sort
    ) {
        return service.followers(username, limit, offset, sort);
    }

    // GET /api/users/eddiexiao/following?limit=20&offset=0&sort=time
    @GetMapping("/users/{username}/following")
    public List<FollowUserDto> following(
            @PathVariable String username,
            @RequestParam(defaultValue = "20") int limit,
            @RequestParam(defaultValue = "0") int offset,
            @RequestParam(defaultValue = "time") String sort
    ) {
        return service.following(username, limit, offset, sort);
    }

    // GET /api/follow/status/eddiexiao - Check if following or has pending request
    @GetMapping("/follow/status/{username}")
    public Map<String, Boolean> followStatus(Authentication auth, @PathVariable String username) {
        boolean isFollowing = service.isFollowing(auth.getName(), username);
        boolean hasPendingRequest = service.hasPendingRequest(auth.getName(), username);
        return Map.of(
                "isFollowing", isFollowing,
                "hasPendingRequest", hasPendingRequest
        );
    }

    // GET /api/follow/requests - Get my pending follow requests
    @GetMapping("/follow/requests")
    public Map<String, Object> getFollowRequests(Authentication auth) {
        List<FollowUserDto> requests = service.getPendingRequests(auth.getName());
        long count = service.getPendingRequestCount(auth.getName());
        return Map.of(
                "requests", requests,
                "count", count
        );
    }

    // POST /api/follow/requests/:requesterId/accept
    @PostMapping("/follow/requests/{requesterId}/accept")
    public void acceptRequest(Authentication auth, @PathVariable Long requesterId) {
        service.acceptFollowRequest(auth.getName(), requesterId);
    }

    // POST /api/follow/requests/:requesterId/reject
    @PostMapping("/follow/requests/{requesterId}/reject")
    public void rejectRequest(Authentication auth, @PathVariable Long requesterId) {
        service.rejectFollowRequest(auth.getName(), requesterId);
    }
}