package ex.scouti.bucketlist;

import ex.scouti.bucketlist.entity.BucketList;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;
import java.util.UUID;

public interface BucketListRepository extends JpaRepository<BucketList, UUID> {

    boolean existsByUser_IdAndPlace_Id(Long userId, UUID placeId);

    Optional<BucketList> findByUser_IdAndPlace_Id(Long userId, UUID placeId);

    long countByUser_Id(Long userId);

    Page<BucketList> findByUser_IdOrderByCreatedAtDesc(Long userId, Pageable pageable);

    void deleteByUser_IdAndPlace_Id(Long userId, UUID placeId);
}
