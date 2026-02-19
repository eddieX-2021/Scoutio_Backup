package ex.scouti.review.comment;

import ex.scouti.review.comment.dto.*;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping
public class ReviewCommentController {

    private final ReviewCommentService commentService;

    public ReviewCommentController(ReviewCommentService commentService) {
        this.commentService = commentService;
    }

    @PostMapping("/reviews/{reviewId}/comments")
    @ResponseStatus(HttpStatus.CREATED)
    public CommentDto addComment(@PathVariable UUID reviewId, @RequestBody CreateCommentRequest req) {
        return commentService.addComment(reviewId, req);
    }

    @GetMapping("/reviews/{reviewId}/comments")
    public CommentsResponse getComments(@PathVariable UUID reviewId,
                                        @RequestParam(defaultValue = "50") int limit,
                                        @RequestParam(defaultValue = "0") int offset) {
        return commentService.getComments(reviewId, limit, offset);
    }

    @PutMapping("/comments/{commentId}")
    public CommentDto editComment(@PathVariable UUID commentId, @RequestBody UpdateCommentRequest req) {
        return commentService.editComment(commentId, req);
    }

    @DeleteMapping("/comments/{commentId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteComment(@PathVariable UUID commentId, @RequestParam Long userId) {
        commentService.deleteComment(commentId, userId);
    }

    @ExceptionHandler(IllegalStateException.class)
    @ResponseStatus(HttpStatus.CONFLICT)
    public String conflict(IllegalStateException e) {
        return e.getMessage();
    }

    @ExceptionHandler(IllegalArgumentException.class)
    @ResponseStatus(HttpStatus.BAD_REQUEST)
    public String badRequest(IllegalArgumentException e) {
        return e.getMessage();
    }
}
