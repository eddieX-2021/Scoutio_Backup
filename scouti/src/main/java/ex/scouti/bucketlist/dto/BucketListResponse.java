package ex.scouti.bucketlist.dto;

import java.util.List;

public record BucketListResponse(
        List<BucketListItemDto> items,
        long total,
        int page,
        int size,
        boolean hasMore
) {}
