package ex.scouti.follow;

import ex.scouti.follow.dto.FollowCountsDto;
import ex.scouti.follow.dto.FollowUserDto;
import ex.scouti.follow.entity.Follow;
import ex.scouti.follow.entity.FollowRequest;
import ex.scouti.user.UserRepository;
import ex.scouti.user.entity.User;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class FollowService {

    private final FollowRepository follows;
    private final FollowRequestRepository followRequests;
    private final UserRepository users;

    public FollowService(FollowRepository follows, FollowRequestRepository followRequests, UserRepository users) {
        this.follows = follows;
        this.followRequests = followRequests;
        this.users = users;
    }

    private User requireByEmail(String email) {
        return users.findByEmail(email)
                .orElseThrow(() -> new IllegalStateException("User not found for email: " + email));
    }

    private User requireByUsername(String username) {
        return users.findByUsername(username.toLowerCase().trim())
                .orElseThrow(() -> new IllegalArgumentException("User not found: " + username));
    }

    @Transactional
    public void follow(String currentUserEmail, String targetUsername) {
        User me = requireByEmail(currentUserEmail);
        User target = requireByUsername(targetUsername);

        if (me.getId().equals(target.getId())) {
            throw new IllegalArgumentException("You cannot follow yourself");
        }

        // Already following
        if (follows.existsByFollower_IdAndFollowing_Id(me.getId(), target.getId())) {
            return;
        }

        // If target account is private, create follow request instead
        if (target.getIsPrivate()) {
            if (!followRequests.existsByRequester_IdAndTarget_Id(me.getId(), target.getId())) {
                followRequests.save(new FollowRequest(me, target));
            }
            return;
        }

        // Public account - follow immediately
        follows.save(new Follow(me, target));
    }

    @Transactional
    public void unfollow(String currentUserEmail, String targetUsername) {
        User me = requireByEmail(currentUserEmail);
        User target = requireByUsername(targetUsername);

        follows.deleteByFollower_IdAndFollowing_Id(me.getId(), target.getId());
        
        // Also delete any pending follow request
        followRequests.deleteByRequester_IdAndTarget_Id(me.getId(), target.getId());
    }

    @Transactional
    public void acceptFollowRequest(String currentUserEmail, Long requesterId) {
        User me = requireByEmail(currentUserEmail);
        User requester = users.findById(requesterId)
                .orElseThrow(() -> new IllegalArgumentException("Requester not found"));

        FollowRequest request = followRequests.findByRequester_IdAndTarget_Id(requesterId, me.getId())
                .orElseThrow(() -> new IllegalArgumentException("Follow request not found"));

        // Create follow relationship
        follows.save(new Follow(requester, me));

        // Delete request
        followRequests.delete(request);
    }

    @Transactional
    public void rejectFollowRequest(String currentUserEmail, Long requesterId) {
        User me = requireByEmail(currentUserEmail);
        followRequests.deleteByRequester_IdAndTarget_Id(requesterId, me.getId());
    }

    @Transactional(readOnly = true)
    public List<FollowUserDto> getPendingRequests(String email) {
        User me = requireByEmail(email);
        return followRequests.findPendingRequestsForUser(me.getId()).stream()
                .map(fr -> new FollowUserDto(
                        fr.getRequester().getId(),
                        fr.getRequester().getUsername()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public long getPendingRequestCount(String email) {
        User me = requireByEmail(email);
        return followRequests.countPendingRequestsForUser(me.getId());
    }

    @Transactional(readOnly = true)
    public FollowCountsDto countsForUsername(String username) {
        User u = requireByUsername(username);
        long followersCount = follows.countByFollowing_Id(u.getId());
        long followingCount = follows.countByFollower_Id(u.getId());
        return new FollowCountsDto(followersCount, followingCount);
    }

    @Transactional(readOnly = true)
    public FollowCountsDto countsForMe(String email) {
        User me = requireByEmail(email);
        long followersCount = follows.countByFollowing_Id(me.getId());
        long followingCount = follows.countByFollower_Id(me.getId());
        return new FollowCountsDto(followersCount, followingCount);
    }

    @Transactional(readOnly = true)
    public List<FollowUserDto> followers(String username, int limit, int offset, String sortBy) {
        if (limit < 1) limit = 20;
        if (limit > 100) limit = 100;
        if (offset < 0) offset = 0;

        User u = requireByUsername(username);
        var pageable = PageRequest.of(offset / limit, limit);

        return follows.findFollowers(u.getId(), pageable).stream()
                .map(f -> new FollowUserDto(
                        f.getFollower().getId(),
                        f.getFollower().getUsername()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public List<FollowUserDto> following(String username, int limit, int offset, String sortBy) {
        if (limit < 1) limit = 20;
        if (limit > 100) limit = 100;
        if (offset < 0) offset = 0;

        User u = requireByUsername(username);
        var pageable = PageRequest.of(offset / limit, limit);

        return follows.findFollowing(u.getId(), pageable).stream()
                .map(f -> new FollowUserDto(
                        f.getFollowing().getId(),
                        f.getFollowing().getUsername()
                ))
                .toList();
    }

    @Transactional(readOnly = true)
    public boolean isFollowing(String currentUserEmail, String targetUsername) {
        User me = requireByEmail(currentUserEmail);
        User target = requireByUsername(targetUsername);
        return follows.existsByFollower_IdAndFollowing_Id(me.getId(), target.getId());
    }

    @Transactional(readOnly = true)
    public boolean hasPendingRequest(String currentUserEmail, String targetUsername) {
        User me = requireByEmail(currentUserEmail);
        User target = requireByUsername(targetUsername);
        return followRequests.existsByRequester_IdAndTarget_Id(me.getId(), target.getId());
    }

    public long followerCount(Long userId) {
        return follows.countByFollowing_Id(userId);
    }

    public long followingCount(Long userId) {
        return follows.countByFollower_Id(userId);
    }
}