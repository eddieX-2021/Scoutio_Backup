package ex.scouti.bucketlist;

import ex.scouti.bucketlist.dto.BucketListResponse;
import ex.scouti.bucketlist.dto.BucketToggleResponse;
import ex.scouti.user.UserRepository;
import ex.scouti.user.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/bucketlist")
public class BucketListController {

    private final BucketListService bucketListService;
    private final UserRepository users;

    public BucketListController(BucketListService bucketListService, UserRepository users) {
        this.bucketListService = bucketListService;
        this.users = users;
    }

    private Long currentUserId(Authentication auth) {
        String email = auth.getName();
        User u = users.findByEmail(email).orElseThrow(() -> new RuntimeException("User not found"));
        return u.getId();
    }

    // ❤️ toggle
    @PostMapping("/places/{placeId}/toggle")
    public BucketToggleResponse toggle(@PathVariable UUID placeId, Authentication auth) {
        return bucketListService.toggle(currentUserId(auth), placeId);
    }

    // check heart status
    @GetMapping("/places/{placeId}")
    public boolean isHearted(@PathVariable UUID placeId, Authentication auth) {
        return bucketListService.isHearted(currentUserId(auth), placeId);
    }

    // list newest first (hearted time desc)
    @GetMapping
    public BucketListResponse list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            Authentication auth
    ) {
        return bucketListService.list(currentUserId(auth), page, size);
    }
}
