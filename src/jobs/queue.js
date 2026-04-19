import prisma from "../lib/prisma.js";

// Main dispatcher
export const dispatchJob = (type, data) => {
  setTimeout(async () => {
    try {
      // ─── Booking Confirmation ─────────────────────────────
      if (type === "booking:confirmed") {
        console.log("\n📧 Booking Confirmation Sent");
        console.log(`→ To: ${data.customerEmail}`);
        console.log(`→ Event: ${data.eventTitle}`);
        console.log(`→ Tickets: ${data.tickets}`);
        console.log(`→ Booking ID: #${data.bookingId}\n`);
      }

      // ─── Event Update Notification ────────────────────────
      if (type === "event:updated") {
        const bookings = await prisma.booking.findMany({
          where: { eventId: data.eventId },
          include: { customer: true },
        });

        if (!bookings.length) {
          console.log(`\n🔔 No users to notify for "${data.eventTitle}"\n`);
          return;
        }

        console.log(`\n🔔 Notifying ${bookings.length} users for "${data.eventTitle}"`);

        for (const b of bookings) {
          console.log(`→ Notified: ${b.customer.email}`);
        }

        console.log();
      }

    } catch (err) {
      console.error("Job failed:", err.message);
    }
  }, 0); // non-blocking
};