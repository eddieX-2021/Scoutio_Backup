package ex.scouti.review.comment.dto;

import java.util.List;

public class CommentsResponse {
    public List<CommentDto> comments;
    public int limit;
    public int offset;
    public boolean hasMore;

    public CommentsResponse(List<CommentDto> comments, int limit, int offset, boolean hasMore) {
        this.comments = comments;
        this.limit = limit;
        this.offset = offset;
        this.hasMore = hasMore;
    }
}
