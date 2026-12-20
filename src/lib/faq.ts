import { DAY_RATE_IDR, DEPOSIT_IDR, LONGBOARD_DAY_RATE_IDR, LONGBOARD_DEPOSIT_IDR, PASSPORT_DEPOSIT_IDR } from "./config";
import { dayRate } from "./pricing";
import { idr, idrShort } from "./format";

export const FAQ: [string, string][] = [
  ["Where do you deliver?", "Anywhere around Kuta Lombok: Kuta town, Seger, Gerupuk, Mawun, Selong Belanak and Tanjung Aan. Chasing it further out to Ekas or Desert Point? Hit us up on WhatsApp and we'll sort something."],
  ["How does the deposit work?", `The day before drop-off we place a ${idr(DEPOSIT_IDR)} hold on the card you booked with. It's a hold, not a charge. Hand the boards back in good shape and it's released as soon as we collect them. Dings beyond normal wear come off it at the rates in our rental terms.`],
  ["Is it cheaper to rent for longer?", `Yep. Rent for 3+ days and every board is 10% off (${idrShort(dayRate("everyday", 3))} a day instead of ${idrShort(DAY_RATE_IDR)}). Stay 7+ days and it's 20% off (${idrShort(dayRate("everyday", 7))} a day). Same deal on longboards, and it's applied automatically when you book. More waves, less money.`],
  ["Is the deposit different for longboards?", `Yes. Logs are bigger and cost more to fix or replace, so a booking with a longboard in it has a ${idr(LONGBOARD_DEPOSIT_IDR)} hold instead of ${idr(DEPOSIT_IDR)}. Still just one hold per booking, placed and released the same way. Longboards rent at ${idrShort(LONGBOARD_DAY_RATE_IDR)} a day, with the same 3+ and 7+ day discounts.`],
  [`Can't do the ${idrShort(DEPOSIT_IDR)} deposit?`, `No problem. Leave your passport with us at drop-off and we'll lower the card hold to ${idr(PASSPORT_DEPOSIT_IDR)}. We keep it safe and hand it back at pick-up, once the boards are checked. Just message us on WhatsApp before your drop-off so we can set it up. For longboards, ask us and we'll sort something out.`],
  ["What comes with the board?", "Every board turns up waxed, with a leash and your pick of fins. Choose from our FCS II and Futures sets when you book, or let us pick for you. Need a board bag or roof pads? Just ask."],
  ["Can't find a board that works for you?", "Hit us up on WhatsApp or email support@quiverdrop.com with your height, weight, what you ride at home and the waves you're chasing. We'll find your match in the quiver, or try to hunt down something that works."],
  ["Can I swap boards mid-rental?", "Yes. If the swell jumps and you need a step-up, message us on WhatsApp and we'll swap it in, as long as one's free."],
  ["What if I'm not home at drop-off?", "We WhatsApp you before every drop-off and pick-up so you can be there. We hand the boards over in person and check them with you, so if plans change (surf's too good, we get it), just reply and we'll move the time."],
  ["Cancellation policy", "Free cancellation up to 48 hours before drop-off. After that the first day is non-refundable."],
];
