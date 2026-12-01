package com.rcoem.fullstack;

import com.rcoem.fullstack.exception.BadRequestException;
import com.rcoem.fullstack.services.PageRequestFactory;
import org.junit.jupiter.api.Test;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;

import static org.junit.jupiter.api.Assertions.*;

class PageRequestFactoryTest {

    @Test
    void defaultOrderIsPointsDescThenNameThenId() {
        PageRequest r = PageRequestFactory.studentPage(0, 10, "totalPoints,desc", 50);
        var orders = r.getSort().toList();
        assertEquals(3, orders.size());
        assertEquals("totalPoints", orders.get(0).getProperty());
        assertEquals(Sort.Direction.DESC, orders.get(0).getDirection());
        assertEquals("user.name", orders.get(1).getProperty());
        assertEquals("id", orders.get(2).getProperty());
    }

    @Test
    void nameSortAddsIdTieBreaker() {
        PageRequest r = PageRequestFactory.studentPage(2, 5, "name,asc", 50);
        var orders = r.getSort().toList();
        assertEquals("user.name", orders.get(0).getProperty());
        assertEquals("id", orders.get(1).getProperty());
        assertEquals(2, r.getPageNumber());
        assertEquals(5, r.getPageSize());
    }

    @Test
    void ascendingPointsIsSupported() {
        PageRequest r = PageRequestFactory.studentPage(0, 10, "totalPoints,asc", 50);
        assertEquals(Sort.Direction.ASC, r.getSort().toList().get(0).getDirection());
    }

    @Test
    void rejectsUnknownSortFieldAndDirection() {
        assertThrows(BadRequestException.class, () -> PageRequestFactory.studentPage(0, 10, "password,asc", 50));
        assertThrows(BadRequestException.class, () -> PageRequestFactory.studentPage(0, 10, "name,sideways", 50));
    }

    @Test
    void rejectsBadPagingValues() {
        assertThrows(BadRequestException.class, () -> PageRequestFactory.studentPage(-1, 10, null, 50));
        assertThrows(BadRequestException.class, () -> PageRequestFactory.studentPage(0, 0, null, 50));
        assertThrows(BadRequestException.class, () -> PageRequestFactory.studentPage(0, 51, null, 50));
    }
}
