package ex.scouti.follow;

import ex.scouti.follow.entity.FollowRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.util.List;
import java.util.Optional;

public interface FollowRequestRepository extends JpaRepository<FollowRequest, Long> {

    boolean existsByRequester_IdAndTarget_Id(Long requesterId, Long targetId);

    Optional<FollowRequest> findByRequester_IdAndTarget_Id(Long requesterId, Long targetId);

    @Query("select fr from FollowRequest fr where fr.target.id = :userId order by fr.createdAt desc")
    List<FollowRequest> findPendingRequestsForUser(Long userId);

    @Query("select count(fr) from FollowRequest fr where fr.target.id = :userId")
    long countPendingRequestsForUser(Long userId);

    void deleteByRequester_IdAndTarget_Id(Long requesterId, Long targetId);
}