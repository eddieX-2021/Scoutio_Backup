package ex.scouti.review.comment;

import ex.scouti.review.ReviewRepository;
import ex.scouti.review.comment.dto.*;
import ex.scouti.review.comment.entity.ReviewComment;
import ex.scouti.review.entity.Review;
import ex.scouti.user.UserRepository;
import ex.scouti.user.entity.User;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

@Service
public class ReviewCommentService {

    private final ReviewCommentRepository commentRepository;
    private final ReviewRepository reviewRepository;
    private final UserRepository userRepository;

    public ReviewCommentService(ReviewCommentRepository commentRepository,
                                ReviewRepository reviewRepository,
                                UserRepository userRepository) {
        this.commentRepository = commentRepository;
        this.reviewRepository = reviewRepository;
        this.userRepository = userRepository;
    }

    @Transactional
    public CommentDto addComment(UUID reviewId, CreateCommentRequest req) {
        if (req.getUserId() == null) throw new IllegalArgumentException("userId is required");
        if (req.getText() == null || req.getText().trim().isEmpty()) throw new IllegalArgumentException("text is required");

        Review review = reviewRepository.findById(reviewId)
            .orElseThrow(() -> new IllegalArgumentException("Review not found: " + reviewId));

        User user = userRepository.findById(req.getUserId())
            .orElseThrow(() -> new IllegalArgumentException("User not found: " + req.getUserId()));

        ReviewComment parent = null;
        if (req.getParentCommentId() != null) {
            parent = commentRepository.findById(req.getParentCommentId())
                .orElseThrow(() -> new IllegalArgumentException("Parent comment not found: " + req.getParentCommentId()));
            if (!parent.getReview().getId().equals(reviewId)) {
                throw new IllegalArgumentException("parentCommentId must belong to the same review");
            }
        }

        ReviewComment c = new ReviewComment();
        c.setReview(review);
        c.setUser(user);
        c.setParent(parent);
        c.setText(req.getText().trim());

        ReviewComment saved = commentRepository.save(c);

        return CommentDto.of(
            saved.getId(),
            reviewId,
            user.getId(),
            parent == null ? null : parent.getId(),
            saved.getText(),
            saved.getCreatedAt(),
            saved.getUpdatedAt()
        );
    }

    @Transactional(readOnly = true)
    public CommentsResponse getComments(UUID reviewId, int limit, int offset) {
        if (limit < 1) limit = 50;
        if (limit > 200) limit = 200;
        if (offset < 0) offset = 0;

        var pageable = PageRequest.of(offset / limit, limit);
        List<ReviewComment> list = commentRepository.findByReview(reviewId, pageable);

        List<CommentDto> dtos = list.stream()
            .map(c -> CommentDto.of(
                c.getId(),
                c.getReview().getId(),
                c.getUser().getId(),
                c.getParent() == null ? null : c.getParent().getId(),
                c.getText(),
                c.getCreatedAt(),
                c.getUpdatedAt()
            ))
            .toList();

        return new CommentsResponse(dtos, limit, offset, list.size() == limit);
    }

    @Transactional
    public CommentDto editComment(UUID commentId, UpdateCommentRequest req) {
        if (req.getUserId() == null) throw new IllegalArgumentException("userId is required");
        if (req.getText() == null || req.getText().trim().isEmpty()) throw new IllegalArgumentException("text is required");

        ReviewComment c = commentRepository.findById(commentId)
            .orElseThrow(() -> new IllegalArgumentException("Comment not found: " + commentId));

        if (!c.getUser().getId().equals(req.getUserId())) {
            throw new IllegalStateException("Not allowed: you can only edit your own comment");
        }

        c.setText(req.getText().trim());
        c.setUpdatedAt(Instant.now());

        ReviewComment saved = commentRepository.save(c);

        return CommentDto.of(
            saved.getId(),
            saved.getReview().getId(),
            saved.getUser().getId(),
            saved.getParent() == null ? null : saved.getParent().getId(),
            saved.getText(),
            saved.getCreatedAt(),
            saved.getUpdatedAt()
        );
    }

    @Transactional
    public void deleteComment(UUID commentId, Long userId) {
        if (userId == null) throw new IllegalArgumentException("userId is required");

        ReviewComment c = commentRepository.findById(commentId)
            .orElseThrow(() -> new IllegalArgumentException("Comment not found: " + commentId));

        if (!c.getUser().getId().equals(userId)) {
            throw new IllegalStateException("Not allowed: you can only delete your own comment");
        }

        commentRepository.delete(c);
    }
}
