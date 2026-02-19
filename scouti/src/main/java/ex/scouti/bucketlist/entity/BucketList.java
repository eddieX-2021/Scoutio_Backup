package ex.scouti.bucketlist.entity;

import ex.scouti.place.entity.Place;
import ex.scouti.user.entity.User;
import jakarta.persistence.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
        name = "bucket_list",
        uniqueConstraints = @UniqueConstraint(columnNames = {"user_id", "place_id"})
)
public class BucketList {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "place_id", nullable = false)
    private Place place;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt = Instant.now();

    protected BucketList() {}

    public BucketList(User user, Place place) {
        this.user = user;
        this.place = place;
        this.createdAt = Instant.now();
    }

    public UUID getId() { return id; }
    public User getUser() { return user; }
    public Place getPlace() { return place; }
    public Instant getCreatedAt() { return createdAt; }
}
