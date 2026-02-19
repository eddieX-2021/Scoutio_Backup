package ex.scouti.media;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.GetObjectRequest;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;
import software.amazon.awssdk.services.s3.presigner.model.GetObjectPresignRequest;
import software.amazon.awssdk.services.s3.presigner.model.PutObjectPresignRequest;

import java.io.IOException;
import java.time.Duration;
import java.util.Objects;
import java.util.UUID;

@Service
public class S3UploadService {

    private final String bucket;
    private final S3Client s3;
    private final S3Presigner presigner;

    public S3UploadService(
            @Value("${app.aws.s3.bucket}") String bucket,
            S3Client s3,
            S3Presigner presigner
    ) {
        this.bucket = bucket;
        this.s3 = s3;
        this.presigner = presigner;
    }

    /** Server-side upload (optional, keep if you still use Multipart uploads anywhere) */
    public void upload(String key, MultipartFile file) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("Empty file");

        String contentType = file.getContentType();
        PutObjectRequest req = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType(contentType == null ? "application/octet-stream" : contentType)
                .build();

        try {
            s3.putObject(req, RequestBody.fromBytes(file.getBytes()));
        } catch (IOException e) {
            throw new RuntimeException("Failed to upload to S3", e);
        }
    }

    /** Upload review image and return key */
    public String uploadReviewImage(UUID reviewId, MultipartFile file) {
        if (file == null || file.isEmpty()) throw new IllegalArgumentException("Empty file");

        String ext = guessExt(file.getOriginalFilename(), file.getContentType());
        String key = "reviews/" + reviewId + "/" + UUID.randomUUID() + ext;

        upload(key, file);
        return key;
    }

    /** Presigned GET for private bucket (default 15 minutes) */
    public String presignGet(String key) {
        return presignGet(key, Duration.ofMinutes(15));
    }

    /** Presigned GET for private bucket with custom duration */
    public String presignGet(String key, Duration duration) {
        GetObjectRequest getReq = GetObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .build();

        GetObjectPresignRequest presignReq = GetObjectPresignRequest.builder()
                .signatureDuration(duration)
                .getObjectRequest(getReq)
                .build();

        return presigner.presignGetObject(presignReq).url().toString();
    }

    /** Presigned PUT for private bucket (frontend uploads directly) */
    public String presignPut(String key, String contentType) {
        PutObjectRequest putReq = PutObjectRequest.builder()
                .bucket(bucket)
                .key(key)
                .contentType(contentType == null ? "application/octet-stream" : contentType)
                .build();

        PutObjectPresignRequest presignReq = PutObjectPresignRequest.builder()
                .signatureDuration(Duration.ofMinutes(15))
                .putObjectRequest(putReq)
                .build();

        return presigner.presignPutObject(presignReq).url().toString();
    }

    /** Small helper for choosing extension */
    public static String guessExt(String filename, String contentType) {
        if (filename != null && filename.contains(".")) {
            String raw = filename.substring(filename.lastIndexOf("."));
            if (raw.length() <= 10) return raw.toLowerCase();
        }
        if (Objects.equals(contentType, "image/png")) return ".png";
        if (Objects.equals(contentType, "image/jpeg")) return ".jpg";
        if (Objects.equals(contentType, "image/webp")) return ".webp";
        return "";
    }
}