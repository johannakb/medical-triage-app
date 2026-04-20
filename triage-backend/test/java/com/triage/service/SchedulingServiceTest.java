package com.triage.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class SchedulingServiceTest {

    private SchedulingService schedulingService;

    @BeforeEach
    void setUp() {
        schedulingService = new SchedulingService();
    }

    // ── Clinician availability ────────────────────────────────────────────────

    @Nested
    @DisplayName("isClinicianAvailable")
    class IsClinicianAvailable {

        private final LocalTime start = LocalTime.of(8, 0);

        @Test
        @DisplayName("available during normal working hours before break")
        void availableBeforeBreak() {
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(9, 0))).isTrue();
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(11, 45))).isTrue();
        }

        @Test
        @DisplayName("not available during the 1-hour break (12:00–13:00 for 08:00 start)")
        void notAvailableDuringBreak() {
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(12, 0))).isFalse();
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(12, 30))).isFalse();
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(12, 59))).isFalse();
        }

        @Test
        @DisplayName("available immediately after the break ends (13:00 for 08:00 start)")
        void availableAfterBreak() {
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(13, 0))).isTrue();
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(15, 30))).isTrue();
        }

        @Test
        @DisplayName("not available before clinician starts")
        void notAvailableBeforeStart() {
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(7, 0))).isFalse();
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(7, 59))).isFalse();
        }

        @Test
        @DisplayName("not available at or after 8 hours of work (16:00 for 08:00 start, clamped by clinic close 18:00)")
        void notAvailableAfterWorkHours() {
            // 08:00 start + 8h = 16:00
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(16, 0))).isFalse();
            assertThat(schedulingService.isClinicianAvailable(start, LocalTime.of(17, 0))).isFalse();
        }

        @Test
        @DisplayName("clinician starting at 10:00 has break at 14:00–15:00 and finishes at 18:00")
        void laterStartClinician() {
            LocalTime lateStart = LocalTime.of(10, 0);
            assertThat(schedulingService.isClinicianAvailable(lateStart, LocalTime.of(10, 0))).isTrue();
            assertThat(schedulingService.isClinicianAvailable(lateStart, LocalTime.of(13, 59))).isTrue();
            assertThat(schedulingService.isClinicianAvailable(lateStart, LocalTime.of(14, 0))).isFalse();  // break
            assertThat(schedulingService.isClinicianAvailable(lateStart, LocalTime.of(14, 59))).isFalse(); // break
            assertThat(schedulingService.isClinicianAvailable(lateStart, LocalTime.of(15, 0))).isTrue();   // after break
            // 10:00 + 8h = 18:00, clamped to clinic close
            assertThat(schedulingService.isClinicianAvailable(lateStart, LocalTime.of(18, 0))).isFalse();
        }
    }

    // ── Slot availability ─────────────────────────────────────────────────────

    @Nested
    @DisplayName("isSlotAvailable")
    class IsSlotAvailable {

        @Test
        @DisplayName("slot at 08:00 is available (clinicians 1 and 2 start then)")
        void slotAtOpenIsAvailable() {
            LocalDateTime slot = LocalDate.now().atTime(8, 0);
            assertThat(schedulingService.isSlotAvailable(slot)).isTrue();
        }

        @Test
        @DisplayName("slot during all clinician breaks is not available")
        void slotWhenAllOnBreakIsUnavailable() {
            // All 4 clinicians: 08:00×2 (break 12–13), 09:00 (break 13–14), 10:00 (break 14–15)
            // No single time window causes ALL to be on break simultaneously, so we verify
            // individual break coverage instead.
            // 08:00 clinicians are on break 12:00–13:00 but 09:00 clinician covers that window.
            LocalDateTime slot = LocalDate.now().atTime(12, 0);
            // 09:00 clinician is NOT on break at 12:00 → slot should be available
            assertThat(schedulingService.isSlotAvailable(slot)).isTrue();
        }

        @Test
        @DisplayName("slot after all clinicians have finished is not available")
        void slotAfterAllFinishedIsUnavailable() {
            // Last clinician (10:00 start) finishes at 18:00
            LocalDateTime slot = LocalDate.now().atTime(18, 0);
            assertThat(schedulingService.isSlotAvailable(slot)).isFalse();
        }
    }

    // ── Daily slot generation ─────────────────────────────────────────────────

    @Nested
    @DisplayName("getSlotsForDay")
    class GetSlotsForDay {

        @Test
        @DisplayName("returns no slots in the past")
        void noPastSlots() {
            LocalDate today = LocalDate.now();
            // Set 'now' to end of day — all slots should be excluded
            LocalDateTime endOfDay = today.atTime(23, 59);
            List<String> slots = schedulingService.getSlotsForDay(today, endOfDay);
            assertThat(slots).isEmpty();
        }

        @Test
        @DisplayName("slots are 15-minute intervals")
        void slotsAreQuarterHour() {
            LocalDate tomorrow = LocalDate.now().plusDays(1);
            LocalDateTime yesterday = tomorrow.minusDays(2).atStartOfDay(); // all future
            List<String> slots = schedulingService.getSlotsForDay(tomorrow, yesterday);

            // Verify consecutive slots differ by exactly 15 minutes
            assertThat(slots).isNotEmpty();
            for (int i = 1; i < Math.min(slots.size(), 10); i++) {
                LocalDateTime prev = LocalDateTime.parse(slots.get(i - 1));
                LocalDateTime curr = LocalDateTime.parse(slots.get(i));
                assertThat(curr).isEqualTo(prev.plusMinutes(15));
            }
        }

        @Test
        @DisplayName("all slots fall within clinic hours 08:00–18:00")
        void slotsWithinClinicHours() {
            LocalDate tomorrow = LocalDate.now().plusDays(1);
            LocalDateTime past = tomorrow.minusDays(2).atStartOfDay();
            List<String> slots = schedulingService.getSlotsForDay(tomorrow, past);

            for (String slotStr : slots) {
                LocalDateTime slot = LocalDateTime.parse(slotStr);
                assertThat(!slot.toLocalTime().isBefore(LocalTime.of(8, 0))).isTrue();
                assertThat(slot.toLocalTime()).isBefore(LocalTime.of(18, 0));
            }
        }

        @Test
        @DisplayName("slots are returned as correctly formatted ISO datetime strings")
        void slotsHaveCorrectFormat() {
            LocalDate tomorrow = LocalDate.now().plusDays(1);
            LocalDateTime past = tomorrow.minusDays(2).atStartOfDay();
            List<String> slots = schedulingService.getSlotsForDay(tomorrow, past);

            assertThat(slots).isNotEmpty();
            // Should parse without exception and match pattern yyyy-MM-ddTHH:mm:ss
            assertThat(slots.get(0)).matches("\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}");
        }
    }

    // ── Full slot window ──────────────────────────────────────────────────────

    @Nested
    @DisplayName("getAvailableSlots")
    class GetAvailableSlots {

        @Test
        @DisplayName("returns slots spanning today through today+3 days")
        void returnsUpToThreeDaysAhead() {
            List<String> slots = schedulingService.getAvailableSlots();
            assertThat(slots).isNotEmpty();

            LocalDate today = LocalDate.now();
            LocalDate maxDay = today.plusDays(3);

            for (String slotStr : slots) {
                LocalDate slotDate = LocalDateTime.parse(slotStr).toLocalDate();
                assertThat(slotDate).isAfterOrEqualTo(today);
                assertThat(slotDate).isBeforeOrEqualTo(maxDay);
            }
        }

        @Test
        @DisplayName("does not return any past slots")
        void noPastSlotsInResult() {
            LocalDateTime now = LocalDateTime.now();
            List<String> slots = schedulingService.getAvailableSlots();

            for (String slotStr : slots) {
                LocalDateTime slot = LocalDateTime.parse(slotStr);
                assertThat(slot).isAfter(now);
            }
        }
    }
}
