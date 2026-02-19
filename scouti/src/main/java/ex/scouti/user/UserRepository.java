package ex.scouti.user;

import ex.scouti.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByUsername(String username);

    Optional<User> findByGoogleSub(String googleSub);

    boolean existsByEmail(String email);

    boolean existsByUsername(String username);

    // For user search in community
    List<User> findTop10ByUsernameStartingWithIgnoreCase(String username);
}