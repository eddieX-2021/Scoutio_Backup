package ex.scouti.api;

import ex.scouti.follow.FollowService;
import ex.scouti.user.UserRepository;
import ex.scouti.user.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class MeController {

    private final UserRepository users;
    private final FollowService followService;

    public MeController(UserRepository users, FollowService followService) {
        this.users = users;
        this.followService = followService;
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication auth) {
        String email = auth.getName();
        User u = users.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));

        long followers = followService.followerCount(u.getId());
        long following = followService.followingCount(u.getId());

        return Map.of(
                "id", u.getId(),
                "username", u.getUsername(),
                "email", u.getEmail(),
                "bio", u.getBio() == null ? "" : u.getBio(),
                "profileImageKey", u.getProfileImageKey(), // can be null
                "followers", followers,
                "following", following
        );
    }

    @PatchMapping("/me")
    public Map<String, Object> updateMe(@RequestBody Map<String, String> body, Authentication auth) {
        String email = auth.getName();
        User u = users.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));

        if (body.containsKey("username")) {
            String username = body.get("username");
            if (username != null) u.setUsername(username.trim());
        }
        if (body.containsKey("bio")) {
            String bio = body.get("bio");
            u.setBio(bio == null ? "" : bio);
        }

        users.save(u);
        return Map.of("ok", true);
    }
}
