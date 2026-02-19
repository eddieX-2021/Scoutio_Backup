package ex.scouti.follow.entity;

import ex.scouti.user.entity.User;
import jakarta.persistence.*;

import java.time.Instant;

@Entity
@Table(
    name = "follow_requests",
    uniqueConstraints = @UniqueConstraint(columnNames = {"requester_id", "target_id"})
)
public class FollowRequest {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "requester_id", nullable = false)
    private User requester; // Person who wants to follow

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "target_id", nullable = false)
    private User target; // Person being requested to follow

    @Column(nullable = false, updatable = false)
    private Instant createdAt = Instant.now();

    public FollowRequest() {}

    public FollowRequest(User requester, User target) {
        this.requester = requester;
        this.target = target;
        this.createdAt = Instant.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public User getRequester() { return requester; }
    public User getTarget() { return target; }
    public Instant getCreatedAt() { return createdAt; }

    public void setRequester(User requester) { this.requester = requester; }
    public void setTarget(User target) { this.target = target; }
}