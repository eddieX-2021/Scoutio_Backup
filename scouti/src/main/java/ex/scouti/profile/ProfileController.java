package ex.scouti.profile;

import ex.scouti.media.S3UploadService;
import ex.scouti.user.UserRepository;
import ex.scouti.user.entity.User;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/profile")
public class ProfileController {

    private final UserRepository users;
    private final S3UploadService s3;

    public ProfileController(UserRepository users, S3UploadService s3) {
        this.users = users;
        this.s3 = s3;
    }

    @GetMapping("/me")
    public Map<String, Object> me(Authentication auth) {
        User u = currentUser(auth);

        String imageUrl = null;
        if (u.getProfileImageKey() != null && !u.getProfileImageKey().isBlank()) {
            imageUrl = s3.presignGet(u.getProfileImageKey());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", u.getId());
        result.put("name", u.getName());
        result.put("email", u.getEmail());
        result.put("username", u.getUsername() != null ? u.getUsername() : "");
        result.put("bio", u.getBio() != null ? u.getBio() : "");
        result.put("isPrivate", u.getIsPrivate());
        result.put("profileImageKey", u.getProfileImageKey() != null ? u.getProfileImageKey() : "");
        result.put("profileImageUrl", imageUrl != null ? imageUrl : "");
        
        return result;
    }

    /**
     * Update profile (username, bio, privacy, and/or profile image)
     * PUT /api/profile
     */
    @PutMapping
    public Map<String, Object> updateProfile(
            Authentication auth,
            @RequestBody UpdateProfileRequest req
    ) {
        User u = currentUser(auth);

        // Update username if provided
        if (req.username != null && !req.username.trim().isEmpty()) {
            String newUsername = req.username.trim().toLowerCase();
            // Check if username is taken by another user
            users.findByUsername(newUsername).ifPresent(existing -> {
                if (!existing.getId().equals(u.getId())) {
                    throw new RuntimeException("Username already taken");
                }
            });
            u.setUsername(newUsername);
        }

        // Update bio if provided (can be empty string to clear)
        if (req.bio != null) {
            u.setBio(req.bio);
        }

        // Update privacy if provided
        if (req.isPrivate != null) {
            u.setIsPrivate(req.isPrivate);
        }

        users.save(u);

        // Return updated profile
        String imageUrl = null;
        if (u.getProfileImageKey() != null && !u.getProfileImageKey().isBlank()) {
            imageUrl = s3.presignGet(u.getProfileImageKey());
        }

        Map<String, Object> result = new HashMap<>();
        result.put("id", u.getId());
        result.put("name", u.getName());
        result.put("email", u.getEmail());
        result.put("username", u.getUsername() != null ? u.getUsername() : "");
        result.put("bio", u.getBio() != null ? u.getBio() : "");
        result.put("isPrivate", u.getIsPrivate());
        result.put("profileImageKey", u.getProfileImageKey() != null ? u.getProfileImageKey() : "");
        result.put("profileImageUrl", imageUrl != null ? imageUrl : "");
        
        return result;
    }

    /**
     * Toggle account privacy
     * POST /api/profile/privacy
     */
    @PostMapping("/privacy")
    public Map<String, Boolean> togglePrivacy(Authentication auth) {
        User u = currentUser(auth);
        u.setIsPrivate(!u.getIsPrivate());
        users.save(u);
        return Map.of("isPrivate", u.getIsPrivate());
    }

    /**
     * Frontend flow:
     * 1) POST /api/profile/image/presign  { contentType, filename }
     * 2) PUT uploadUrl (raw bytes) with header Content-Type = contentType
     * 3) Profile image will be available immediately via /api/profile/me
     */
    @PostMapping("/image/presign")
    public Map<String, String> presignProfileUpload(
            Authentication auth,
            @RequestBody PresignProfileRequest req
    ) {
        User u = currentUser(auth);

        String ext = S3UploadService.guessExt(req.filename, req.contentType);

        // single stable key per user (overwrite on every upload)
        String key = "profiles/" + u.getId() + "/avatar" + ext;

        // store key in DB (safe even if overwriting)
        u.setProfileImageKey(key);
        users.save(u);

        String uploadUrl = s3.presignPut(key, req.contentType);

        return Map.of(
                "key", key,
                "uploadUrl", uploadUrl
        );
    }

    @GetMapping("/image/url")
    public Map<String, String> getProfileImageUrl(Authentication auth) {
        User u = currentUser(auth);

        if (u.getProfileImageKey() == null || u.getProfileImageKey().isBlank()) {
            return Map.of("url", "");
        }

        return Map.of("url", s3.presignGet(u.getProfileImageKey()));
    }

    private User currentUser(Authentication auth) {
        String email = auth.getName();
        return users.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
    }

    public static class PresignProfileRequest {
        public String contentType;
        public String filename;
    }

    public static class UpdateProfileRequest {
        public String username;
        public String bio;
        public Boolean isPrivate;
    }
}