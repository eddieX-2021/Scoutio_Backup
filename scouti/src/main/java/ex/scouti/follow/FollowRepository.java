package ex.scouti.follow;

import ex.scouti.follow.entity.Follow;
import ex.scouti.follow.entity.FollowId;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;

public interface FollowRepository extends JpaRepository<Follow, FollowId> {

    boolean existsByFollower_IdAndFollowing_Id(Long followerId, Long followingId);

    // Count followers: people who follow this user
    @Query("select count(f) from Follow f where f.following.id = :userId")
    long countByFollowing_Id(Long userId);

    // Count following: people this user follows
    @Query("select count(f) from Follow f where f.follower.id = :userId")
    long countByFollower_Id(Long userId);

    // Get followers: people who follow this user
    @Query("select f from Follow f where f.following.id = :userId order by f.createdAt desc")
    List<Follow> findFollowers(Long userId, Pageable pageable);

    // Get following: people this user follows
    @Query("select f from Follow f where f.follower.id = :userId order by f.createdAt desc")
    List<Follow> findFollowing(Long userId, Pageable pageable);

    // NEW: Get list of user IDs that the current user follows (for feed)
    @Query("select f.following.id from Follow f where f.follower.id = :userId")
    List<Long> findFollowingIds(Long userId);

    void deleteByFollower_IdAndFollowing_Id(Long followerId, Long followingId);
}