import { DAY_RATE_IDR, DEPOSIT_IDR, LONGBOARD_DAY_RATE_IDR, LONGBOARD_DEPOSIT_IDR, PASSPORT_DEPOSIT_IDR } from "./config";
import { dayRate } from "./pricing";
import { idr, idrShort } from "./format";

export const FAQ: [string, string][] = [
  ["Where do you deliver?", "Anywhere around Kuta Lombok, including Kuta town, Seger, Gerupuk, Mawun, Selong Belanak and Tanjung Aan. Further out (Ekas, Desert Point)? Message us and we'll make it work."],
  ["How does the deposit work?", `We place a ${idr(DEPOSIT_IDR)} hold on the card you booked with the day before drop-off. It's not a charge. It's released as soon as we collect your boards in good shape. Dings beyond normal wear are deducted at repair cost.`],
  ["Is it cheaper to rent for longer?", `Yes. Rent for 3 days or more and you get 10% off every board (${idrShort(dayRate("everyday", 3))} a day instead of ${idrShort(DAY_RATE_IDR)}). From 7 days it's 20% off (${idrShort(dayRate("everyday", 7))} a day). The same discounts apply to longboards. The discount is applied automatically when you book.`],
  ["Is the deposit different for longboards?", `Yes. Longboards are bigger and cost more to repair or replace, so a booking that includes a longboard has a ${idr(LONGBOARD_DEPOSIT_IDR)} hold instead of ${idr(DEPOSIT_IDR)}. It's still one hold per booking, placed and released the same way. Longboards rent at ${idrShort(LONGBOARD_DAY_RATE_IDR)} a day, with the same 3+ and 7+ day discounts.`],
  [`Can't do the ${idrShort(DEPOSIT_IDR)} deposit?`, `No problem. Leave your passport with us at drop-off and we'll lower the card hold to ${idr(PASSPORT_DEPOSIT_IDR)}. We keep it safe and hand it back at pick-up, once the boards are checked. Just message us on WhatsApp before your drop-off so we can set it up. For longboards, ask us and we'll sort something out.`],
  ["What comes with the board?", "Every board arrives waxed, with a leash and your choice of fins. Pick from our FCS II and Futures sets when you book, or leave it to us. Board bags and roof pads are available on request."],
  ["Can't find a board that works for you?", "Message us on WhatsApp or email support@quiverdrop.com with your height, weight, the boards you ride at home and the waves you're after. We'll suggest the best fit from the quiver, or try to source something that works for you."],
  ["Can I swap boards mid-rental?", "Yes. If the swell jumps, message us on WhatsApp and we'll swap in a step-up, subject to availability."],
  ["What if I'm not home at drop-off?", "We send a WhatsApp reminder before each drop-off and pick-up so you can be there. We hand the boards over in person and check them with you, so if your plans change, just reply and we'll move the time."],
  ["Cancellation policy", "Free cancellation up to 48 hours before drop-off. After that the first day is non-refundable."],
];
