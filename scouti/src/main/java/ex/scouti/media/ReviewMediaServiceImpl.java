package ex.scouti.media;

import jakarta.transaction.Transactional;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.time.Duration;
import java.util.List;
import java.util.UUID;

@Service
public class ReviewMediaServiceImpl implements ReviewMediaService {

    private final S3UploadService s3UploadService;
    private final ReviewMediaRepository reviewMediaRepository;

    public ReviewMediaServiceImpl(
            S3UploadService s3UploadService,
            ReviewMediaRepository reviewMediaRepository
    ) {
        this.s3UploadService = s3UploadService;
        this.reviewMediaRepository = reviewMediaRepository;
    }

    @Override
    @Transactional
    public void uploadForReview(Long userId, UUID reviewId, List<MultipartFile> files) {
        // You can later enforce ownership here using ReviewRepository if you want.
        if (files == null || files.isEmpty()) return;

        for (MultipartFile file : files) {
            if (file == null || file.isEmpty()) continue;


            String key = s3UploadService.uploadReviewImage(reviewId, file);


            reviewMediaRepository.save(new ReviewMedia(reviewId, key));
        }
    }

    @Override
    public List<String> listUrlsForReview(UUID reviewId) {
        return reviewMediaRepository.findByReviewIdOrderByCreatedAtAsc(reviewId)
                .stream()
                .map(m -> s3UploadService.presignGet(m.getS3Key(), Duration.ofMinutes(15)))
                .toList();
    }

    @Override
    @Transactional
    public void deleteAllForReview(UUID reviewId) {
        // add this method to repo (below)
        reviewMediaRepository.deleteByReviewId(reviewId);
    }
}
