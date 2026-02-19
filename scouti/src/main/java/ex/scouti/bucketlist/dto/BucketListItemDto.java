package ex.scouti.bucketlist.dto;

import java.time.Instant;
import java.util.UUID;

public record BucketListItemDto(
        UUID id,
        UUID placeId,
        String placeName,
        String city,
        String country,
        Instant heartedAt
) {}
