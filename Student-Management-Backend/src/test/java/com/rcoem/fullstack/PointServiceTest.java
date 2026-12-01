package com.rcoem.fullstack;

import com.rcoem.fullstack.domain.*;
import com.rcoem.fullstack.dto.AwardPointsRequest;
import com.rcoem.fullstack.dto.AwardPointsResponse;
import com.rcoem.fullstack.exception.BadRequestException;
import com.rcoem.fullstack.exception.ResourceNotFoundException;
import com.rcoem.fullstack.services.PointService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.test.util.ReflectionTestUtils;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class PointServiceTest {

    @Mock StudentProfileRepository profileRepository;
    @Mock PointTransactionRepository transactionRepository;
    @Mock UserRepository userRepository;

    PointService service;
    User teacher;
    StudentProfile profile;

    @BeforeEach
    void setUp() {
        service = new PointService(profileRepository, transactionRepository, userRepository, 50, 100000);
        teacher = new User("Prof", "prof@example.com", "hash", Role.TEACHER);
        ReflectionTestUtils.setField(teacher, "id", 1L);
        User studentUser = new User("Kunal", "kunal@example.com", "hash", Role.STUDENT);
        ReflectionTestUtils.setField(studentUser, "id", 2L);
        profile = new StudentProfile(studentUser);
        ReflectionTestUtils.setField(profile, "id", 10L);
        profile.setTotalPoints(80);
    }

    private void stubHappyPath() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(teacher));
        when(profileRepository.findByIdForUpdate(10L)).thenReturn(Optional.of(profile));
    }

    @Test
    void awardIncreasesTotalAndRecordsTransaction() {
        stubHappyPath();
        when(profileRepository.saveAndFlush(any(StudentProfile.class))).thenAnswer(i -> i.getArgument(0));
        when(transactionRepository.saveAndFlush(any(PointTransaction.class))).thenAnswer(i -> i.getArgument(0));
        when(profileRepository.findRank(10L)).thenReturn(1L);

        AwardPointsResponse res = service.award(1L, new AwardPointsRequest(10L, 30L, "  Great project  "));

        assertEquals(80, res.previousTotal());
        assertEquals(110, res.newTotal());
        assertEquals(1, res.newRank());
        assertEquals("Great project", res.reason());
        assertEquals(110, profile.getTotalPoints());
        verify(transactionRepository).saveAndFlush(argThat(t ->
                t.getPoints() == 30 && t.getBalanceAfter() == 110 && t.getTeacher() == teacher));
    }

    @Test
    void deductionBelowZeroIsRejectedAndNothingIsSaved() {
        stubHappyPath();
        BadRequestException ex = assertThrows(BadRequestException.class,
                () -> service.award(1L, new AwardPointsRequest(10L, -81L, "Penalty")));
        assertEquals("INVALID_POINT_ADJUSTMENT", ex.getCode());
        assertEquals(80, profile.getTotalPoints());
        verify(transactionRepository, never()).saveAndFlush(any());
    }

    @Test
    void deductionToExactlyZeroIsAllowed() {
        stubHappyPath();
        when(profileRepository.saveAndFlush(any(StudentProfile.class))).thenAnswer(i -> i.getArgument(0));
        when(transactionRepository.saveAndFlush(any(PointTransaction.class))).thenAnswer(i -> i.getArgument(0));
        when(profileRepository.findRank(10L)).thenReturn(3L);
        assertEquals(0, service.award(1L, new AwardPointsRequest(10L, -80L, "Reset")).newTotal());
    }

    @Test
    void zeroAndOversizedPointsAreRejected() {
        assertThrows(BadRequestException.class, () -> service.award(1L, new AwardPointsRequest(10L, 0L, "Nothing")));
        assertThrows(BadRequestException.class, () -> service.award(1L, new AwardPointsRequest(10L, 100001L, "Too much")));
        verifyNoInteractions(profileRepository, transactionRepository);
    }

    @Test
    void unknownStudentIs404() {
        when(userRepository.findById(1L)).thenReturn(Optional.of(teacher));
        when(profileRepository.findByIdForUpdate(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.award(1L, new AwardPointsRequest(99L, 5L, "Good job")));
    }

    @Test
    void nonTeacherCannotAward() {
        User notTeacher = new User("Sam", "sam@example.com", "hash", Role.STUDENT);
        when(userRepository.findById(5L)).thenReturn(Optional.of(notTeacher));
        assertThrows(ResourceNotFoundException.class, () -> service.award(5L, new AwardPointsRequest(10L, 5L, "Good job")));
        verify(profileRepository, never()).findByIdForUpdate(any());
    }
}
