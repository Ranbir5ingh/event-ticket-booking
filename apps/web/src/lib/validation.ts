/**
 * Client-side mirror of the API's ticket-count rule so users get instant feedback.
 * The server remains the source of truth and re-validates every request.
 *
 * @returns an error message, or null when the count is acceptable.
 */
export function validateTickets(tickets: number, seatsAvailable: number): string | null {
  if (!Number.isInteger(tickets)) return "Enter a whole number of tickets.";
  if (tickets < 1) return "You must book at least 1 ticket.";
  if (tickets > seatsAvailable) return `Only ${seatsAvailable} seat(s) are available.`;
  return null;
}
