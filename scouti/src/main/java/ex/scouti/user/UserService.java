package ex.scouti.user;

import ex.scouti.user.entity.User;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UserService {

    private final UserRepository users;

    public UserService(UserRepository users) {
        this.users = users;
    }

    public User requireByEmail(String email) {
        return users.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found for email: " + email));
    }

    @Transactional
    public User updateUsername(String email, String newUsernameRaw) {
        if (newUsernameRaw == null) throw new IllegalArgumentException("username required");

        String newUsername = newUsernameRaw.trim().toLowerCase();

        if (newUsername.length() < 3 || newUsername.length() > 30) {
            throw new IllegalArgumentException("username must be 3-30 characters");
        }
        if (!newUsername.matches("^[a-z0-9_.]+$")) {
            throw new IllegalArgumentException("username can only use: a-z 0-9 _ .");
        }

        User me = requireByEmail(email);

        if (newUsername.equals(me.getUsername())) return me;

        if (users.existsByUsername(newUsername)) {
            throw new IllegalArgumentException("username already taken");
        }

        me.setUsername(newUsername);
        return users.save(me);
    }
}
