package ex.scouti.follow.entity;

import ex.scouti.user.entity.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(
    name = "follows",
    uniqueConstraints = @UniqueConstraint(columnNames = {"follower_id", "following_id"})
)
@IdClass(FollowId.class)
public class Follow {

    @Id
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "follower_id", nullable = false)
    private User follower;

    @Id
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "following_id", nullable = false)
    private User following;

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public Follow() {}

    public Follow(User follower, User following) {
        this.follower = follower;
        this.following = following;
        this.createdAt = Instant.now();
    }

    public User getFollower() { return follower; }
    public User getFollowing() { return following; }
    public Instant getCreatedAt() { return createdAt; }

    public void setFollower(User follower) { this.follower = follower; }
    public void setFollowing(User following) { this.following = following; }
}
