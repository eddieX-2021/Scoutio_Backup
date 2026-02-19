package ex.scouti.bucketlist;

import ex.scouti.bucketlist.dto.BucketListItemDto;
import ex.scouti.bucketlist.dto.BucketListResponse;
import ex.scouti.bucketlist.dto.BucketToggleResponse;
import ex.scouti.bucketlist.entity.BucketList;
import ex.scouti.place.PlaceRepository;
import ex.scouti.place.entity.Place;
import ex.scouti.user.UserRepository;
import ex.scouti.user.entity.User;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
public class BucketListService {

    private final BucketListRepository repo;
    private final UserRepository users;
    private final PlaceRepository places;

    @Value("${app.bucketlist.max:200}")
    private int maxBucketSize;

    public BucketListService(BucketListRepository repo, UserRepository users, PlaceRepository places) {
        this.repo = repo;
        this.users = users;
        this.places = places;
    }

    @Transactional
    public BucketToggleResponse toggle(Long userId, UUID placeId) {
        var existing = repo.findByUser_IdAndPlace_Id(userId, placeId);
        if (existing.isPresent()) {
            repo.delete(existing.get());
            return new BucketToggleResponse(false, repo.countByUser_Id(userId));
        }

        long total = repo.countByUser_Id(userId);
        if (total >= maxBucketSize) {
            throw new IllegalStateException("Bucketlist limit reached (" + maxBucketSize + ").");
        }

        User u = users.findById(userId).orElseThrow(() -> new IllegalArgumentException("User not found"));
        Place p = places.findById(placeId).orElseThrow(() -> new IllegalArgumentException("Place not found"));

        repo.save(new BucketList(u, p));
        return new BucketToggleResponse(true, total + 1);
    }

    public boolean isHearted(Long userId, UUID placeId) {
        return repo.existsByUser_IdAndPlace_Id(userId, placeId);
    }

    public BucketListResponse list(Long userId, int page, int size) {
        var pg = repo.findByUser_IdOrderByCreatedAtDesc(userId, PageRequest.of(page, size));

        var items = pg.getContent().stream().map(b -> {
            var pl = b.getPlace();
            return new BucketListItemDto(
                    b.getId(),
                    pl.getId(),
                    pl.getName(),
                    pl.getCity(),
                    pl.getCountry(),
                    b.getCreatedAt()
            );
        }).toList();

        return new BucketListResponse(
                items,
                repo.countByUser_Id(userId),
                page,
                size,
                pg.hasNext()
        );
    }
}
