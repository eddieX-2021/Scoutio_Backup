package ex.scouti.follow.dto;

public class FollowCountsDto {
    // Changed from followersCount/followingCount to match frontend expectations
    public long followers;
    public long following;

    public FollowCountsDto(long followers, long following) {
        this.followers = followers;
        this.following = following;
    }
}