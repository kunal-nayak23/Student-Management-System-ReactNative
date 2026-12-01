package com.rcoem.fullstack.services;

import com.rcoem.fullstack.exception.BadRequestException;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;

/**
 * Builds validated, deterministic PageRequests for the student leaderboard / student list.
 *
 * <ul>
 *   <li>page &gt;= 0, 1 &lt;= size &lt;= maxPageSize</li>
 *   <li>sort = "field,direction" with field in {totalPoints, name}</li>
 *   <li>a unique tie-breaker (name, then id) is always appended, so paging never repeats or skips rows</li>
 * </ul>
 */
public final class PageRequestFactory {

    private static final Map<String, String> SORTABLE = Map.of(
            "totalpoints", "totalPoints",
            "points", "totalPoints",
            "name", "user.name");

    private PageRequestFactory() {
    }

    public static PageRequest studentPage(int page, int size, String sortParam, int maxPageSize) {
        validatePaging(page, size, maxPageSize);

        String field = "totalPoints";
        Sort.Direction direction = Sort.Direction.DESC;
        if (sortParam != null && !sortParam.isBlank()) {
            String[] parts = sortParam.split(",");
            String requested = parts[0].trim().toLowerCase(Locale.ROOT);
            field = SORTABLE.get(requested);
            if (field == null) {
                throw new BadRequestException("INVALID_SORT", "Unsupported sort field. Use totalPoints or name.");
            }
            direction = "name".equals(requested) ? Sort.Direction.ASC : Sort.Direction.DESC;
            if (parts.length > 1) {
                String dir = parts[1].trim().toLowerCase(Locale.ROOT);
                if (dir.equals("asc")) {
                    direction = Sort.Direction.ASC;
                } else if (dir.equals("desc")) {
                    direction = Sort.Direction.DESC;
                } else {
                    throw new BadRequestException("INVALID_SORT", "Sort direction must be asc or desc.");
                }
            }
        }

        List<Sort.Order> orders = new ArrayList<>();
        orders.add(new Sort.Order(direction, field));
        if (field.equals("totalPoints")) {
            orders.add(Sort.Order.asc("user.name"));
        }
        orders.add(Sort.Order.asc("id"));
        return PageRequest.of(page, size, Sort.by(orders));
    }

    public static void validatePaging(int page, int size, int maxPageSize) {
        if (page < 0) {
            throw new BadRequestException("INVALID_PAGE", "page must be 0 or greater");
        }
        if (size < 1 || size > maxPageSize) {
            throw new BadRequestException("INVALID_PAGE_SIZE", "size must be between 1 and " + maxPageSize);
        }
    }
}
