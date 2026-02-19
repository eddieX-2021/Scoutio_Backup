package ex.scouti.media;

import org.springframework.web.multipart.MultipartFile;

import java.util.List;
import java.util.UUID;

public interface ReviewMediaService {

    void uploadForReview(Long userId, UUID reviewId, List<MultipartFile> files);

    List<String> listUrlsForReview(UUID reviewId);

    void deleteAllForReview(UUID reviewId);
}
