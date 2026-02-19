package ex.scouti.bucketlist.dto;

public record BucketToggleResponse(
        boolean hearted,
        long total
) {}
