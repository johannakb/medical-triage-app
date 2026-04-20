package com.triage.service;

import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.List;

/**
 * Calculates available 15-minute appointment slots based on clinician schedules.
 *
 * Assumptions:
 * - 4 clinicians with staggered start times: 08:00, 08:00, 09:00, 10:00
 *   Staggering ensures break periods are spread out, maximising slot availability.
 * - Clinic operating window: 08:00–18:00 local time
 * - Each clinician works max 8 hours/day (so latest end: 18:00 for 08:00 start, etc.)
 * - Each clinician takes a mandatory 1-hour break exactly 4 hours after their start
 * - A slot is available if at least one clinician is neither on break nor past their 8h limit
 * - Returned slots span from now (exclusive, no past slots) to end of today+3 days
 */
@Service
public class SchedulingService {

    private static final LocalTime CLINIC_OPEN = LocalTime.of(8, 0);
    private static final LocalTime CLINIC_CLOSE = LocalTime.of(18, 0);
    private static final int SLOT_DURATION_MINUTES = 15;
    private static final int CLINICIAN_WORK_HOURS = 8;
    private static final int BREAK_AFTER_HOURS = 4;
    private static final int BREAK_DURATION_HOURS = 1;
    private static final int DAYS_AHEAD = 3;
    private static final DateTimeFormatter FORMATTER = DateTimeFormatter.ofPattern("yyyy-MM-dd'T'HH:mm:ss");

    // Staggered clinician start times to spread out break coverage
    private static final List<LocalTime> CLINICIAN_START_TIMES = List.of(
            LocalTime.of(8, 0),
            LocalTime.of(8, 0),
            LocalTime.of(9, 0),
            LocalTime.of(10, 0)
    );

    /**
     * Returns all available slot datetime strings from now through the end of today+3 days.
     */
    public List<String> getAvailableSlots() {
        LocalDateTime now = LocalDateTime.now();
        LocalDate today = now.toLocalDate();
        LocalDate lastDay = today.plusDays(DAYS_AHEAD);

        List<String> availableSlots = new ArrayList<>();

        for (LocalDate date = today; !date.isAfter(lastDay); date = date.plusDays(1)) {
            List<String> slotsForDay = getSlotsForDay(date, now);
            availableSlots.addAll(slotsForDay);
        }

        return availableSlots;
    }

    /**
     * Returns available slots for a given day, filtered to exclude past slots.
     */
    List<String> getSlotsForDay(LocalDate date, LocalDateTime now) {
        List<String> slots = new ArrayList<>();

        LocalDateTime slotTime = date.atTime(CLINIC_OPEN);
        LocalDateTime clinicEnd = date.atTime(CLINIC_CLOSE);

        while (slotTime.isBefore(clinicEnd)) {
            // Skip slots in the past
            if (!slotTime.isAfter(now)) {
                slotTime = slotTime.plusMinutes(SLOT_DURATION_MINUTES);
                continue;
            }

            if (isSlotAvailable(slotTime)) {
                slots.add(slotTime.format(FORMATTER));
            }

            slotTime = slotTime.plusMinutes(SLOT_DURATION_MINUTES);
        }

        return slots;
    }

    /**
     * A slot is available if at least one clinician is working at that time
     * (not on break and within their 8-hour work limit).
     */
    boolean isSlotAvailable(LocalDateTime slotTime) {
        LocalTime time = slotTime.toLocalTime();

        for (LocalTime startTime : CLINICIAN_START_TIMES) {
            if (isClinicianAvailable(startTime, time)) {
                return true;
            }
        }
        return false;
    }

    /**
     * Determines if a clinician (identified by their start time) is available at the given time.
     *
     * Rules:
     * - Clinician must have started (time >= startTime)
     * - Clinician must not have exceeded 8 hours (time < startTime + 8h)
     * - Clinician must not be on their 1-hour break (which starts 4h after startTime)
     * - Time must fall within clinic operating hours
     */
    boolean isClinicianAvailable(LocalTime startTime, LocalTime time) {
        LocalTime workEnd = startTime.plusHours(CLINICIAN_WORK_HOURS);
        LocalTime breakStart = startTime.plusHours(BREAK_AFTER_HOURS);
        LocalTime breakEnd = breakStart.plusHours(BREAK_DURATION_HOURS);

        // Clamp work end to clinic closing time
        if (workEnd.isAfter(CLINIC_CLOSE)) {
            workEnd = CLINIC_CLOSE;
        }

        // Must be within clinician's working hours
        if (time.isBefore(startTime) || !time.isBefore(workEnd)) {
            return false;
        }

        // Must not be during the break window
        if (!time.isBefore(breakStart) && time.isBefore(breakEnd)) {
            return false;
        }

        return true;
    }
}
