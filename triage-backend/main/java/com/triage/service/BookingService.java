package com.triage.service;

import com.triage.model.BookingRequest;
import com.triage.model.BookingResponse;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Manages bookings using in-memory storage.
 * No database required per the assignment spec.
 */
@Service
public class BookingService {

    // In-memory store: confirmationId → BookingResponse
    private final Map<String, BookingResponse> bookings = new ConcurrentHashMap<>();

    public BookingResponse createBooking(BookingRequest request) {
        String confirmationId = UUID.randomUUID().toString().substring(0, 8);

        BookingResponse booking = new BookingResponse(
                confirmationId,
                request.slot(),
                request.recommendation()
        );

        bookings.put(confirmationId, booking);
        return booking;
    }

    public BookingResponse getBooking(String confirmationId) {
        return bookings.get(confirmationId);
    }
}
